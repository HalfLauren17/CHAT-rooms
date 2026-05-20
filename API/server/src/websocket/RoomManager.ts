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

	public getAllRoomClients(): UpdatePayload[] {
		return Array.from(this.rooms.entries()).map(([roomId, clients]) => ({
			roomId,
			currentUserCount: clients.size
		}));
	}

	public getRoomClients(roomId: string) {
		const roomClients: UpdatePayload = {
			roomId,
			currentUserCount: this.getRoomSize(roomId),
			roomUsernames: this.getRoomUsernames(roomId),
		};
		return roomClients;
	}

	private getRoomUsernames(roomId: string) {
		const clients = this.rooms.get(roomId);
		if(!clients) return [];
		return Array.from(clients).map(client => client.username || "");
	}

	public isUsernameUnique(username: string, roomId: string): boolean {
		const clients = this.rooms.get(roomId);
		if(!clients) return true;

		return !Array.from(clients).some(client => client.username === username);
	}
}

//'Singleton'
export const roomManager = new RoomManager();
