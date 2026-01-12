import Room from "../models/Room";
import Message from "../models/Message";
import { WebSocketServer } from "ws";
import { CustomWebSocket } from "../@types/types";

class WebSocketController{
    private ws: CustomWebSocket;
    private wss: WebSocketServer;

    constructor(ws: CustomWebSocket, wss: WebSocketServer){
        this.ws = ws;
        this.wss = wss;
    }

    public handleConnection(){
        const roomId = this.ws.roomId;
        console.log(`Cliente conectado na sala de id: ${roomId}`);
    }
}

export default WebSocketController;