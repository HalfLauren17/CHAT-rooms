import { WebSocket } from "ws";
import { Optional } from "sequelize";
import { JwtPayload } from "jsonwebtoken";
import { WebSocket } from "ws";

//Interface websocket
export interface CustomWebSocket extends WebSocket {
	roomId?: string;
	username?: string;
	userSignature?: string;
	permission?: string;
	isAlive?: boolean;
}

//Interfaces Room
export interface RoomAttributes {
	id: string;
	name: string;
	isActive: boolean;
	password?: string | null;
	description?: string | null;
	capacity: number;
	createdAt?: Date;
	updatedAt?: Date;
	currentUserCount?: number;
}

export interface RoomCreationAttributes
	extends Optional<
		RoomAttributes,
		"id" | "isActive" | "createdAt" | "updatedAt" | "currentUserCount"
	> {}

//Interfaces Message e MessageType
export type MessageType = "text" | "image" | "gif";

export interface MessageAttributes {
	id: string;
	roomId: string;
	username: string;
	userSignature: string;
	content?: string | null;
	fileUrl?: string | null;
	type: MessageType;
	createdAt?: Date;
}

export interface MessageCreationAttributes
	extends Optional<MessageAttributes, "id" | "createdAt"> {}

//Token interface
export interface UserInfo {
	roomId: string;
	username: string;
	permission: string;
}

//Configuração das propriedades request
declare global {
	namespace Express {
		interface Request {
			userConfig?: UserInfo;
		}
	}
}

//Payloads de mensagem
export interface ChatPayload {
	content: string | null | undefined;
	fileUrl: string | null | undefined;
	type: "text" | "image" | "gif";
}

export interface TypingPayload {
	isTyping: boolean;
}

export type userSignature = string;
export type username = string;
export interface UpdatePayload {
	roomId: string;
	currentUserCount: number;
	roomUsers?: Record<userSignature, username>;
}

export type IncomingMessage =
	| { type: "joinRoom"; token: string }
	| {
			type: "chatMessage";
			payload: ChatPayload;
	  }
	| { type: "userTyping"; payload: TypingPayload }
	| { type: "ping"; payload?: never };

//Respostas
export interface MessageResponse {
	type: "newMessage";
	message: MessageAttributes;
}

export interface TypingResponse {
	type: "userTypingResponse";
	payload: {
		username: string;
		isTyping: boolean;
	};
}

export type UpdateRoomResponse =
	| { type: "updateLobby"; payload: UpdatePayload[] }
	| { type: "updateRoom"; payload: UpdatePayload };
