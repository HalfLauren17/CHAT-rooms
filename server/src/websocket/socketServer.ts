import { WebSocketServer } from "ws";
import { CustomWebSocket } from "../@types/types";
import { Server } from "http";

export function startSocketServer(server: Server) {
  const wss = new WebSocketServer({ server });

  wss.on("connection", (ws: CustomWebSocket) => {
    console.log("Novo cliente conectado.");
    
    //Rotas WebSocket
    ws.on("message", (data) => {
      try {
        ws.send(data.toString());
      } catch (err) {
        console.error("Mensagem inválida.");
      }
    });

    ws.on('close', () => {
        console.log('cliente desconectado');
    });

    ws.on('error', console.error);
  });

  return wss;
}
