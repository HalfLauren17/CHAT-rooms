import WebSocketController from "../controllers/WebSocketController";
import { WebSocketServer } from "ws";
import { CustomWebSocket } from "../@types/types";
import { Server } from "http";
import { logger } from "../config/logger";

export function startSocketServer(server: Server) {
	const wss = new WebSocketServer({ noServer: true });

	//Upgrade http
	server.on("upgrade", async (req, socket, head) => {
		wss.handleUpgrade(req, socket, head, (ws: CustomWebSocket) => {
			ws.isAlive = true;

			wss.emit("connection", ws, req);
		});
	});

	//Socket connection
	wss.on("connection", (ws: CustomWebSocket) => {
		const controller = new WebSocketController(ws, wss);

		controller.joinLobby();

		//Eventos WebSocket
		ws.on("message", (data) => {
			let bufferData: Buffer;

			if (Array.isArray(data)) {
				bufferData = Buffer.concat(data);
			} else if (data instanceof ArrayBuffer) {
				bufferData = Buffer.from(data);
			} else {
				bufferData = data;
			}

			controller.handleMessage(bufferData);
		});
		ws.on("close", () => controller.handleDisconnect());

		ws.on("error", (err) => logger.error(`Erro no socket: ${err}`));
	});

	return wss;
}
