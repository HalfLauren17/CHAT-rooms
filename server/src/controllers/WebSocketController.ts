import Room from "../models/Room";
import Message from "../models/Message";
import { WebSocketServer, WebSocket } from "ws";
import { CustomWebSocket } from "../@types/types";
import { roomManager } from "../websocket/RoomManager";

const roomDestructionTimers = new Map<string, NodeJS.Timeout>();

class WebSocketController{
    private ws: CustomWebSocket;
    private wss: WebSocketServer;

    constructor(ws: CustomWebSocket, wss: WebSocketServer){
        this.ws = ws;
        this.wss = wss;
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
}

export default WebSocketController;