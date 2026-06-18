import type { FormEvent } from "react";

//Interfaces Room
export interface RoomAttributes {
	id: string;
	name: string;
	description?: string;
	capacity: number;
	createdAt?: Date;
	updatedAt?: Date;
	hasPassword: boolean;
	currentUserCount: number;
}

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

//Interfaces de paginação
export interface PaginationProps {
	currentPage: number;
	totalPages: number;
	onPageChange: (page: number) => void;
}

//Interface de pesquisa
export interface SearchProps {
	onSubmitSearch: (e: FormEvent) => void;
	onSearchChange: (search: string) => void;
	onSearchClean: () => void;
	searchString: string;
}

//Lobby/Room status
export type userSignature = string;
export type username = string;
export interface RoomStatus {
	roomId: string;
	currentUserCount: number;
	roomUsers: Record<userSignature, username>;
}

//Interface user
export interface UserContextData {
	username: string;
	setUsername: (name: string) => void;
}

//Payloads de mensagem
export interface ChatPayload {
	content: string | null | undefined;
	fileUrl: string | null | undefined;
	type: MessageType;
}

export interface TypingPayload {
	isTyping: boolean;
}

export type IncomingMessage =
	| { type: "joinRoom"; token: string }
	| {
			type: "chatMessage";
			payload: ChatPayload;
	  }
	| { type: "userTyping"; payload: TypingPayload }
	| { type: "ping"; payload?: never };

export type ChatMessage = Extract<IncomingMessage, { type: "chatMessage" }>;
export type IsTypingMessage = Extract<IncomingMessage, { type: "userTyping" }>;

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
	| { type: "updateLobby"; payload: RoomStatus[] }
	| { type: "updateRoom"; payload: RoomStatus };

export interface StatusResponse {
	type: "success" | "error";
	code: number;
	message: string;
}

export type WSMessage =
	| IncomingMessage
	| MessageResponse
	| TypingResponse
	| UpdateRoomResponse
	| StatusResponse;
