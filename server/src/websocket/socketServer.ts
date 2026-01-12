import jwt from "jsonwebtoken";
import env from "../schemas/envSchema";
import { UserInfo } from "../@types/types";
import { WebSocketServer } from "ws";
import { CustomWebSocket } from "../@types/types";
import { Server } from "http";
import { parse } from "url";
import WebSocketController from "../controllers/WebSocketController";

export function startSocketServer(server: Server) {
	const wss = new WebSocketServer({ noServer: true });

  //Upgrade http
	server.on("upgrade", (req, socket, head) => {
		const url = req.url;

		const queryParams = parse(url || "", true).query;
		const token = queryParams.token as string;

    //token validation
    if(!token){
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
      return;
    }

    try{
      const decoded = jwt.verify(token, env.JWT_SECRET) as UserInfo;

      wss.handleUpgrade(req, socket, head, (ws: CustomWebSocket) => {
        ws.roomId = decoded.roomId;
        ws.permission = decoded.permission;
        ws.isAlive = true;

        wss.emit("connection", ws, req);
      });
    }catch(err){
      console.log(err);
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
      return;
    }
	});

  //Socket connection
	wss.on("connection", (ws: CustomWebSocket) => {
    const controller = new WebSocketController(ws, wss);

    controller.handleConnection();

		//Eventos WebSocket
		//ws.on("message", );
		//ws.on("close", );

		ws.on("error", (err) => console.error("Erro no socket: ", err));
	});

	return wss;
}
