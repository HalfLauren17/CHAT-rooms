import jwt from "jsonwebtoken";
import env from "../schemas/envSchema";
import Room from "../models/Room";
import WebSocketController from "../controllers/WebSocketController";
import { UserInfo } from "../@types/types";
import { WebSocketServer } from "ws";
import { CustomWebSocket } from "../@types/types";
import { Server } from "http";
import { parse } from "url";
import { roomManager } from "./RoomManager";
import { logger } from "../config/logger";

export function startSocketServer(server: Server) {
	const wss = new WebSocketServer({ noServer: true });

	//Upgrade http
	server.on("upgrade", async (req, socket, head) => {
		const url = req.url;

		const queryParams = parse(url || "", true).query;
		const token = queryParams.token as string;

		//token validation
		if (!token) {
			socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
			socket.destroy();
			return;
		}

		try {
			const decoded = jwt.verify(token, env.JWT_SECRET) as UserInfo;

			const room = await Room.findOne({
				where: { id: decoded.roomId },
				attributes: ["capacity", "isActive"],
			});

			//room validation
			if (!room) {
				socket.write("HTTP/1.1 404 Not Found\r\n\r\n");
				socket.destroy();
				return;
			}

			if (!room.isActive) {
				socket.write("HTTP/1.1 410 Gone\r\n\r\n");
				socket.destroy();
				return;
			}

			//Cliente validations
			const clientsNumber = roomManager.getRoomSize(decoded.roomId);

			if (clientsNumber >= room.capacity) {
				socket.write("HTTP/1.1 503 Service Unavailable\r\n\r\n");
				socket.destroy();
				return;
			}

			const isNameUnique = roomManager.isUsernameUnique(decoded.username, decoded.roomId);

			if (!isNameUnique) {
				socket.write("HTTP/1.1 409 Conflict\r\n\r\n");
				socket.destroy();
				return;
			}

			wss.handleUpgrade(req, socket, head, (ws: CustomWebSocket) => {
				ws.roomId = decoded.roomId;
				ws.username = decoded.username;
				ws.permission = decoded.permission;
				ws.isAlive = true;

				wss.emit("connection", ws, req);
			});
		} catch (err) {
			logger.error(`Erro ao fazer upgrade: ${err}`);
			socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
			socket.destroy();
			return;
		}
	});

	//Socket connection
	wss.on("connection", (ws: CustomWebSocket) => {
		const controller = new WebSocketController(ws);

		controller.handleConnection();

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
