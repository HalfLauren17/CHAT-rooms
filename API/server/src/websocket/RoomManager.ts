import { CustomWebSocket, UpdatePayload, userSignature, username } from "../@types/types";

class RoomManager {
	private rooms = new Map<string, Set<CustomWebSocket>>();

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
			roomUsers: this.getRoomUsers(roomId),
		};
		return roomClients;
	}

	private getRoomUsers(roomId: string){
		const clients = this.rooms.get(roomId);

		const roomUsers: Record<userSignature, username> = {};

		if(clients){
			clients.forEach((client) => {
				if(client.userSignature && client.username)
					roomUsers[client.userSignature] = client.username;
			});
		}
		return roomUsers;
	}

	public isUsernameUnique(username: string, roomId: string): boolean {
		const clients = this.rooms.get(roomId);
		if(!clients) return true;

		return !Array.from(clients).some(client => client.username === username);
	}
}

//'Singleton'
export const roomManager = new RoomManager();
