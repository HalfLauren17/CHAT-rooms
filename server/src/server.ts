import express from "express";
import { WebSocketServer, WebSocket } from "ws";
import { createServer } from "http";

const port: number = 3000;

const app = express();
const server = createServer(app);

//Rotas HTTP
app.get("/", (req, res) => {
    res.send("Oi");
});

const wss = new WebSocketServer({ server });
//Rotas WebSocket 
wss.on("connection", (ws: WebSocket) => {
    console.log("Novo cliente conectado.");

    ws.on("message", (data) => {
        try{
            ws.send(data.toString());
        }catch(err){
            console.error("Mensagem inválida.");
        }
    });
});

server.listen(port, () => {
    console.log(`Servidor rodando na porta: ${port}.`);
});