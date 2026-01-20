import Room from "../models/Room";
import Message from "../models/Message";
import incomingMessageSchema from "../schemas/incomingMessageSchema";
import { WebSocket } from "ws";
import { CustomWebSocket, TypingPayload, TypingResponse } from "../@types/types";
import { roomManager } from "../websocket/RoomManager";
import { IncomingMessage, ChatPayload, SuccessResponse } from "../@types/types";

const roomDestructionTimers = new Map<string, NodeJS.Timeout>();

class WebSocketController{
    private ws: CustomWebSocket;
    private heartbeatInterval!  : NodeJS.Timeout;

    constructor(ws: CustomWebSocket){
        this.ws = ws;
        this.setupHeartbeat();
    }

    private setupHeartbeat(){
        this.ws.on("pong", () => {
            this.ws.isAlive = true;
        });

        this.heartbeatInterval = setInterval(() => {
            if(!this.ws.isAlive){
                return this.ws.terminate();
            }

            this.ws.isAlive = false;
            this.ws.ping();
        }, 30000);

        this.ws.on("close", () => clearInterval(this.heartbeatInterval));
    }

    public handleConnection(){
        const roomId = this.ws.roomId!;
        const username = this.ws.username!;
        const permission = this.ws.permission!;
        console.log(`Cliente: ${username} conectado na sala ${permission === "privateAccess"? "privada" : "pública"} de id: ${roomId}`);

        //Inserir na sala
        roomManager.joinRoom(roomId, this.ws);

        //Cancelar desligamento da sala
        if(roomDestructionTimers.has(roomId)){
            clearTimeout(roomDestructionTimers.get(roomId));
            roomDestructionTimers.delete(roomId);
        }
    }

    public handleDisconnect(){
        const roomId = this.ws.roomId!;

        roomManager.leaveRoom(roomId, this.ws);

        //Iniciar desligamento da sala
        const usersCount = roomManager.getClientsbyRoom(roomId)?.size || 0;

        if(usersCount === 0){
            console.log(`Sala '${roomId}' vazia!`);
            const timer = setTimeout(async () => {
                await Room.update({isActive: false}, {where: {id: roomId}});
                roomDestructionTimers.delete(roomId);
                console.log(`Sala '${roomId}' desativada.`);
            }, 1000 * 60 * 1); // 1 min

            roomDestructionTimers.set(roomId, timer);
        }
    }

    public async handleMessage(rawMessage: Buffer | string){
        try{
            //Validations
            const result = incomingMessageSchema.safeParse(JSON.parse(rawMessage.toString()));

            if(!result.success){
                this.sendError(`Formato inválido: ${result.error.issues[0]!.message}`);
                return;
            }

            const message = result.data as IncomingMessage;
            
            switch(message.type){
                case "chatMessage":
                    await this.processChatMessage(message.payload);
                    break;
                case "userTyping":
                    this.processUserTyping(message.payload);
                    break;
                case "ping":
                    this.ws.send(JSON.stringify({type: "pong"}));
                    break;
                default:
                    this.sendError("O tipo da mensagem é desconhecido.");
            }
        }catch(err){
            console.error("Erro ao processar mensagem:", err);
            this.sendError("Formato de mensagem inválido!");
        }
    }

    private async processChatMessage(payload: ChatPayload){
        const roomId = this.ws.roomId!;
        const username = this.ws.username!;

        const type = payload.type!;

        if(!(payload.content || payload.fileUrl)){
            this.sendError("Mensagem vazia!");
            return
        }

        const newMessage = await Message.create({
            roomId,
            username,
            content: payload.content || null,
            fileUrl: payload.fileUrl || null,
            type,
        });

        const response: SuccessResponse = {
            type: "newMessage",
            message: newMessage
        };

        this.sendToRoom(roomId, response);
    }

    private processUserTyping(payload: TypingPayload){
        const roomId = this.ws.roomId!;
        const username = this.ws.username!;

        const response: TypingResponse = {
            type: "userTyping",
            payload: {
                username,
                isTyping: payload.isTyping,
            }
        }

        this.sendToRoom(roomId, response, this.ws);
    }

    private sendToRoom(roomId: string, response: SuccessResponse | TypingResponse, excludedClient?: CustomWebSocket){
        const stringMsg = JSON.stringify(response);
        
        const roomClients = roomManager.getClientsbyRoom(roomId);

        if(!roomClients)
            return;

        roomClients.forEach((client: CustomWebSocket) => {
            
            const isExcluded = excludedClient && client === excludedClient;

            if(client.readyState === WebSocket.OPEN && !isExcluded){
                client.send(stringMsg);
            }
        });
    }
    
    private sendError(message: string){
        this.ws.send(JSON.stringify({type: "error", message}));
    }
}

export default WebSocketController;