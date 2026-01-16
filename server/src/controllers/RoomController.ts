import Room from "../models/Room";
import Message from "../models/Message";
import createUserToken from "../config/create-user-token";
import querySchema from "../schemas/querySchema";
import joinRoomSchema from "../schemas/joinRoomSchema";
import { Request, Response } from "express";
import { roomCreationSchema } from "../schemas/roomSchema";
import { z } from "zod";

import bcrypt from "bcrypt";
import { roomManager } from "../websocket/RoomManager";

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

		if (!result.success) {
			return res.status(400).json({ message: "Id inválido" });
		}

		try {
			const room = await Room.findOne({
				where: { id, isActive: true },
				attributes: {
					exclude: ["password", "isActive"],
				},
			});

			if (!room) {
				return res
					.status(404)
					.json({ message: "Nenhuma sala foi encontrada para o id fornecido." });
			}

			return res.status(200).json({ room });
		} catch (error) {
			console.log(error);
			return res.status(500).json({ message: "Erro interno." });
		}
	}

	static async getMessagesByRoom(req: Request, res: Response) {
		//Validations
		const id = req.params.id;

		const result = z.uuidv4().safeParse(id);

		if (!result.success) {
			return res.status(422).json({ message: "Id inválido" });
		}

		if (id !== req.userConfig!.roomId) {
			return res.status(403).json({ message: "Você não tem acesso a essa sala!" });
		}

		const paginationParams = querySchema.safeParse(req.query);

		if (!paginationParams.success) {
			return res.status(422).json({ message: paginationParams.error.issues[0]!.message });
		}

		try {
			const room = await Room.findOne({
				where: { id },
				attributes: ["id", "password", "isActive"],
			});

			if (!room) {
				return res
					.status(404)
					.json({ message: "Nenhuma sala foi encontrada para o id fornecido." });
			}

			if (!room.isActive) {
				return res.status(410).json({ message: "Esta sala foi desativada." });
			}

			//Paginação
			const offset = (paginationParams.data.page - 1) * paginationParams.data.limit;

			const messages = await Message.findAll({
				where: {
					roomId: id,
				},
				order: [["createdAt", "DESC"]],
				limit: paginationParams.data.limit,
				offset,
			});

			return res.status(200).json({ messages });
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

	static async joinRoom(req: Request, res: Response) {
		const roomId = req.params.id;

		const { password, username } = req.body;

		//Validations
		const joinRoomParams = joinRoomSchema.safeParse({ roomId, password, username });

		if (!joinRoomParams.success) {
			const errorMsg = joinRoomParams.error.issues[0]!.message;
			console.log(errorMsg);
			return res.status(400).json({ message: errorMsg });
		}

		try {
			const room = await Room.findOne({
				where: { id: roomId },
				attributes: ["id", "capacity", "isActive", "password"],
			});

			//Room validations
			if (!room) {
				return res
					.status(404)
					.json({ message: "Nenhuma sala foi encontrada para o id fornecido." });
			}

			if (!room.isActive) {
				return res.status(410).json({ message: "Esta sala foi desativada." });
			}

			//Cliente validations
			const clientsNumber = roomManager.getRoomSize(room.id);

			if (clientsNumber >= room.capacity) {
				return res.status(503).json({ message: "A sala atingiu a capacidade máxima." });
			}

			const isNameUnique = roomManager.isUsernameUnique(username, room.id);

			if (!isNameUnique) {
				return res
				.status(409)
				.json({ message: "Escolha outro nome para entrar na sala." });
			}

			if (room.password) {
				if (!password) {
					return res.status(422).json({ message: "A senha é obrigatória" });
				}

				const matchPass = await bcrypt.compare(password, room.password);
				if (!matchPass) {
					return res.status(401).json({ message: "Senha incorreta." });
				}
			}

			//Criação de token
			return await createUserToken(
				{
					roomId: room.id,
					username,
					permission: room.password ? "privateAccess" : "publicAccess",
				},
				req,
				res
			);
		} catch (error) {
			console.log(error);
			return res.status(500).json({ message: "Erro interno." });
		}
	}
}

export default RoomController;
