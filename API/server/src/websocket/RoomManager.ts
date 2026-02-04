import { CustomWebSocket, UpdatePayload } from "../@types/types";

class RoomManager {
	private rooms = new Map<string, Set<CustomWebSocket>>();

	constructor() {
		this.rooms = new Map();
	}

	public joinRoom(roomId: string, ws: CustomWebSocket) {
		if (!this.rooms.has(roomId)) {
			//cria sala se não existe
			this.rooms.set(roomId, new Set());
		}

		this.rooms.get(roomId)!.add(ws);
	}

	public leaveRoom(roomId: string, ws: CustomWebSocket) {
		const roomClients = this.rooms.get(roomId);

		if (roomClients) {
			roomClients.delete(ws);

			//deleta chave da sala
			if (roomClients.size === 0) {
				this.rooms.delete(roomId);
			}
		}
	}

	public getClientsbyRoom(roomId: string): Set<CustomWebSocket> | undefined {
		return this.rooms.get(roomId);
	}

	public getRoomSize(roomId: string) {
		const clients = this.rooms.get(roomId);
		return clients ? clients.size : 0;
	}

	public getAllRoomClients() {
		const roomClients: UpdatePayload[] = [];

		for (const key of this.rooms.keys())
			roomClients.push({
				roomId: key,
				currentUserCount: this.getRoomSize(key),
			});

		return roomClients;
	}

	public isUsernameUnique(username: string, roomId: string): boolean {
		const clients = this.rooms.get(roomId);

		if (clients) {
			for (const client of clients) {
				if (username === client.username) {
					return false;
				}
			}
		}

		return true;
	}
}

//'Singleton'
export const roomManager = new RoomManager();
