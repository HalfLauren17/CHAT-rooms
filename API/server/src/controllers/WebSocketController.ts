import Room from "../models/Room";
import Message from "../models/Message";
import incomingMessageSchema from "../schemas/incomingMessageSchema";
import userInfoSchema from "../schemas/userInfoSchema";
import jwt, { JsonWebTokenError, TokenExpiredError } from "jsonwebtoken";
import env from "../schemas/envSchema";
import { WebSocket, WebSocketServer } from "ws";
import { CustomWebSocket } from "../@types/types";
import { roomManager } from "../websocket/RoomManager";
import {
	IncomingMessage,
	UpdateRoomResponse,
	TypingPayload,
	TypingResponse,
	ChatPayload,
	MessageResponse,
	UserInfo,
} from "../@types/types";
import { logger } from "../config/logger";

const roomDestructionTimers = new Map<string, NodeJS.Timeout>();
const disconnectionTimers = new Map<string, { timer: NodeJS.Timeout; username: string }>();

class WebSocketController {
	private ws: CustomWebSocket;
	private wss: WebSocketServer;
	private heartbeatInterval?: NodeJS.Timeout;
	private sessionTimer?: NodeJS.Timeout;

	constructor(ws: CustomWebSocket, wss: WebSocketServer) {
		this.ws = ws;
		this.wss = wss;
		this.setupHeartbeat();
	}

	private setupHeartbeat() {
		this.ws.on("pong", () => {
			this.ws.isAlive = true;
		});

		this.heartbeatInterval = setInterval(() => {
			if (!this.ws.isAlive) {
				return this.ws.terminate();
			}

			this.ws.isAlive = false;
			this.ws.ping();
		}, 30000);
	}

	public joinLobby() {
		this.sendInitialLobbyState();
	}

	private async joinRoom(token: string) {
		try {
			//token validations
			const decoded = jwt.verify(token, env.JWT_SECRET) as UserInfo & { exp?: number };

			const result = userInfoSchema.safeParse(decoded);

			if (!result.success) {
				this.sendStatus(`Informações inválidas: ${result.error.issues[0]!.message}`, 422);
				return;
			}

			const roomId = decoded.roomId;
			const username = decoded.username;
			const userSignature = token.slice(-20);
			const permission = decoded.permission;

			const room = await Room.findOne({
				where: { id: roomId },
				attributes: ["capacity", "isActive"],
			});

			//room validation
			if (!room) {
				this.sendStatus("Sala não encontrada.", 404);
				return;
			}

			if (!room.isActive) {
				this.sendStatus("Sala indisponível.", 410);
				return;
			}

			//Cliente validations
			const clientsNumber = roomManager.getRoomSize(roomId);

			if (clientsNumber >= room.capacity) {
				this.sendStatus("Sala cheia.", 503);
				return;
			}

			const userKey = `${roomId}:${userSignature}`;
			const isNameUnique = roomManager.isUsernameUnique(username, roomId);
			let isNameOwnerReconnecting = false;

			for (const [key, ghostData] of disconnectionTimers.entries()) {
				if (ghostData.username === username && key !== userKey) {
					isNameOwnerReconnecting = true;
					break;
				}
			}

			if (!isNameUnique || isNameOwnerReconnecting) {
				this.sendStatus("Nome de usuário já existe na sala.", 409);
				return;
			}

			this.ws.roomId = roomId;
			this.ws.username = username;
			this.ws.userSignature = userSignature;
			this.ws.permission = permission;

			//Inserir na sala
			roomManager.joinRoom(roomId, this.ws);

			if (disconnectionTimers.has(userKey)) {
				clearTimeout(disconnectionTimers.get(userKey)!.timer);
				disconnectionTimers.delete(userKey);
				logger.info(`Cliente ${username} se reconectou na sala de id: ${roomId}`);
			} else {
				logger.info(
					`Cliente: ${username} conectado na sala ${
						permission === "privateAccess" ? "privada" : "pública"
					} de id: ${roomId}`
				);

				this.sendLobbyUpdate();
				this.sendRoomUpdate();
			}

			this.sendStatus("Cliente conectado com êxito.", 200);

			//Definir tempo da sessão
			if (decoded.exp) {
				const currentTime = Math.floor(Date.now() / 1000);
				const timeUntilExpiration = decoded.exp - currentTime;

				if (timeUntilExpiration > 0) {
					this.sessionTimer = setTimeout(() => {
<<<<<<< HEAD
						this.sendStatus("Sessão expirada.", 401);
=======
						this.sendStatus("Sessão expirada.", 401);	
>>>>>>> eb36c0d9ec5cb4e775ead7d33378305df533b98f
						this.ws.close(4001);
					}, timeUntilExpiration * 1000);
				} else {
					throw new TokenExpiredError("Token expirado.", new Date());
				}
			}

			//Cancelar desligamento da sala
			if (roomDestructionTimers.has(roomId)) {
				clearTimeout(roomDestructionTimers.get(roomId));
				roomDestructionTimers.delete(roomId);
			}
		} catch (err) {
			if (err instanceof TokenExpiredError || err instanceof JsonWebTokenError) {
				this.sendStatus("Token inválido.", 401);
			} else {
				logger.error(`Erro ao fazer upgrade: ${err}`);
				this.sendStatus("Erro ao fazer upgrade", 500);
			}
			return;
		}
	}

	public handleDisconnect() {
		const roomId = this.ws.roomId;
		const username = this.ws.username;
		const userSignature = this.ws.userSignature;

		if (this.heartbeatInterval) clearInterval(this.heartbeatInterval);
		if (this.sessionTimer) clearTimeout(this.sessionTimer);

		if (roomId && username && userSignature) {
			roomManager.leaveRoom(roomId, this.ws);

			const userKey = `${roomId}:${userSignature}`;

<<<<<<< HEAD
			const disconnectTimer = setTimeout(() => {
				logger.info(`Cliente: ${username} saiu da sala de id: ${roomId}`);
=======
			if (usersCount === 0) {
				logger.info(`Sala '${roomId}' vazia!`);
				const timer = setTimeout(async () => {
					await Room.update({ isActive: false }, { where: { id: roomId } });
					roomDestructionTimers.delete(roomId);
					logger.info(`Sala '${roomId}' desativada.`);
				}, 1000 * 60 * 5); // 5 min
>>>>>>> eb36c0d9ec5cb4e775ead7d33378305df533b98f

				this.sendLobbyUpdate();
				this.sendRoomUpdate();

				disconnectionTimers.delete(userKey);

				//Iniciar desligamento da sala
				const usersCount = roomManager.getClientsbyRoom(roomId)?.size || 0;

				if (usersCount === 0) {
					logger.info(`Sala '${roomId}' vazia.`);
					const destructionTimer = setTimeout(async () => {
						await Room.update({ isActive: false }, { where: { id: roomId } });
						roomDestructionTimers.delete(roomId);
						logger.info(`Sala '${roomId}' desativada.`);
					}, 1000 * 60 * 30); // 30 min

					roomDestructionTimers.set(roomId, destructionTimer);
				}
			}, 8000);

			disconnectionTimers.set(userKey, { timer: disconnectTimer, username });
		}
	}

	public async handleMessage(rawMessage: Buffer | string) {
		try {
			//Validations
			const result = incomingMessageSchema.safeParse(JSON.parse(rawMessage.toString()));

			if (!result.success) {
				this.sendStatus(`Formato inválido: ${result.error.issues[0]!.message}`, 400);
				return;
			}

			const message = result.data as IncomingMessage;

			switch (message.type) {
				case "joinRoom":
					this.joinRoom(message.token);
					break;
				case "chatMessage":
					await this.processChatMessage(message.payload);
					break;
				case "userTyping":
					this.processUserTyping(message.payload);
					break;
				case "ping":
					this.ws.send(JSON.stringify({ type: "pong" }));
					break;
				default:
					this.sendStatus("O tipo da mensagem é desconhecido.", 422);
			}
		} catch (err) {
			logger.error(`Erro ao processar mensagem: ${err}`);
			this.sendStatus("Erro ao processar mensagem", 500);
		}
	}

	private async processChatMessage(payload: ChatPayload) {
		const roomId = this.ws.roomId;
		const username = this.ws.username;

		if (!(roomId && username)) {
			this.sendStatus("Cliente não autenticado.", 401);
			return;
		}

		try {
			const type = payload.type;

			if (!(payload.content || payload.fileUrl)) {
				this.sendStatus("Mensagem vazia!", 400);
				return;
			}

			const newMessage = await Message.create({
				roomId,
				username,
				content: payload.content || null,
				fileUrl: payload.fileUrl || null,
				type,
			});

			const response: MessageResponse = {
				type: "newMessage",
				message: newMessage,
			};

			this.sendToRoom(roomId, response);
		} catch (err) {
			logger.error(`Erro ao enviar mensagem: ${err}`);
			this.sendStatus("Erro ao enviar mensagem", 500);
		}
	}

	private processUserTyping(payload: TypingPayload) {
		const roomId = this.ws.roomId;
		const username = this.ws.username;

		if (!(roomId && username)) {
			this.sendStatus("Usuário não autenticado.", 401);
			return;
		}

		const response: TypingResponse = {
			type: "userTypingResponse",
			payload: {
				username,
				isTyping: payload.isTyping,
			},
		};

		this.sendToRoom(roomId, response, this.ws);
	}

	private sendToRoom(
		roomId: string,
		response: MessageResponse | TypingResponse | UpdateRoomResponse,
		excludedClient?: CustomWebSocket
	) {
		const stringMsg = JSON.stringify(response);

		const roomClients = roomManager.getClientsbyRoom(roomId);

		if (!roomClients) return;

		roomClients.forEach((client: CustomWebSocket) => {
			const isExcluded = excludedClient && client === excludedClient;

			if (client.readyState === WebSocket.OPEN && !isExcluded) {
				client.send(stringMsg);
			}
		});
	}

	private getLobbyUpdate() {
		const payload = roomManager.getAllRoomClients();

		const lobbyUpdate: UpdateRoomResponse = {
			type: "updateLobby",
			payload,
		};

		return lobbyUpdate as UpdateRoomResponse;
	}

	private getRoomUpdate() {
		const payload = roomManager.getRoomClients(this.ws.roomId || "");

		const roomUpdate: UpdateRoomResponse = {
			type: "updateRoom",
			payload,
		};

		return roomUpdate as UpdateRoomResponse;
	}

	private sendLobbyUpdate() {
		const lobbyUpdate = this.getLobbyUpdate();

		this.wss.clients.forEach((client: CustomWebSocket) => {
			//So envia pra quem nao esta em nenhuma sala
			if (client.readyState === WebSocket.OPEN && !client.roomId)
				client.send(JSON.stringify(lobbyUpdate));
		});
	}

	private sendInitialLobbyState() {
		const lobbyUpdate = this.getLobbyUpdate();
		this.ws.send(JSON.stringify(lobbyUpdate));
	}

	private sendRoomUpdate() {
		const roomUpdate = this.ws.roomId ? this.getRoomUpdate() : false;

		if (roomUpdate) this.sendToRoom(this.ws.roomId!, roomUpdate);
	}

	private sendStatus(message: string, code: number) {
		this.ws.send(
			JSON.stringify({ type: code >= 400 ? "error" : "success", code, message })
		);
	}
}

export default WebSocketController;
