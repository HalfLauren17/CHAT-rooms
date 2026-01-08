import Room from "../models/Room";
import { Request, Response } from "express";
import { roomCreationSchema } from "../schemas/roomSchema";

class RoomController {
	static async getActiveRooms(req: Request, res: Response) {
		try {
			const rooms = await Room.findAll({
				where: { isActive: true },
				order: [["createdAt", "desc"]],
				attributes: {
					exclude: ["password", "isActive"],
				},
			});

			return res.status(200).json({ rooms });
		} catch (error) {
			return res.status(500).json({ message: error });
		}
	}

	static async createRoom(req: Request, res: Response) {
		//Validations
		const result = roomCreationSchema.safeParse(req.body);

		if (!result.success) {
			const errorMsg = result.error.issues[0]!.message;
			return res.status(422).json({ message: errorMsg });
		}

		//Criação de sala
		const { name, capacity, password } = result.data;

		try {
			const nRoom = await Room.create({
				name,
				capacity,
				password: password || null,
			});

			return res.status(201).json({
				message: "Sala criada com êxito.",
				room: {
					id: nRoom.id,
					name: nRoom.name,
					capacity: nRoom.capacity,
				},
			});
		} catch (error: any) {
			if (error.name === "SequelizeUniqueConstraintError") {
				return res.status(409).json({ message: "Já existe uma sala com este nome." });
			}

			return res.status(500).json({ message: "Erro interno." });
		}
	}
}

export default RoomController;
