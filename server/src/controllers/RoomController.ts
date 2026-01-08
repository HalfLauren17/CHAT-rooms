import Room from "../models/Room";
import { Request, Response } from "express";
import { roomCreationSchema } from "../schemas/roomSchema";
import { z } from "zod";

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
			console.log(error);
			return res.status(500).json({ message: "Erro interno" });
		}
	}

	static async getRoomById(req: Request, res: Response) {
		const id = req.params.id;
    
    //Validations
    const result = z.uuidv4().safeParse(id);

    if(!result.success){
      return res.status(400).json({message: "Id inválido"});
    }

		try {
			const room = await Room.findOne({
				where: { id, isActive: true },
				attributes: {
					exclude: ["password", "isActive"],
				},
			});

      if(!room){
        return res.status(404).json({message: "Nenhuma sala foi encontrada para o id fornecido."});
      }

			return res.status(200).json({ room });
		} catch (error) {
			console.log(error);
			return res.status(500).json({ message: "Erro interno." });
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
