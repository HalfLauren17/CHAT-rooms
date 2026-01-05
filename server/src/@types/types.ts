import { WebSocket } from "ws";
import { Optional } from "sequelize";
//Interface websocket
export interface CustomWebSocket extends WebSocket {
  currentRoom?: string;
  username?: string;
}

//Interfaces Room
export interface RoomAttributes {
  id: string;
  name: string;
  isActive: boolean;
  password?: string | null;
  capacity: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RoomCreationAttributes
  extends Optional<
    RoomAttributes,
    "id" | "isActive" | "createdAt" | "updatedAt"
  > {}

//Interfaces Message e MessageType
export type MessageType = "text" | "image" | "gif";

export interface MessageAttributes {
  id: string;
  roomId: string;
  username: string;
  content: string;
  type: MessageType;
  createdAt?: Date;
}

export interface MessageCreationAttributes
  extends Optional<MessageAttributes, "id" | "createdAt"> {}
