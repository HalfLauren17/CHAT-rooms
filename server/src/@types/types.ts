import { WebSocket } from "ws";
export interface CustomWebSocket extends WebSocket {
    currentRoom?: string,
    username?: string
}