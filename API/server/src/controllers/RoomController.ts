import Room from "../models/Room";
import Message from "../models/Message";
import createUserToken from "../config/create-user-token";
import joinRoomSchema from "../schemas/joinRoomSchema";
import bcrypt from "bcrypt";
import { Request, Response } from "express";
import { Op, Sequelize } from "sequelize";
import { roomManager } from "../websocket/RoomManager";
import { roomCreationSchema } from "../schemas/roomSchema";
import {
	paginationCursorSchema,
	paginationOffsetSchema,
} from "../schemas/paginationSchema";
import { z } from "zod";
import { logger } from "../config/logger";

class RoomController {
	static async getActiveRooms(req: Request, res: Response) {
		//Validations
		const paginationParams = paginationOffsetSchema.safeParse(req.query);

		if (!paginationParams.success) {
			const errorMsg = paginationParams.error.issues[0]!.message;
			return res
				.status(422)
				.json({ message: `Erro ao processar a requisição: ${errorMsg}` });
		}

		try {
			//Paginação e Busca
			const limit = paginationParams.data.limit;
			const offset = (paginationParams.data.page - 1) * limit;
			const search = paginationParams.data.search;

			const { count, rows } = await Room.findAndCountAll({
				where: {
					isActive: true,
					...(search ? { name: { [Op.iLike]: `%${search}%` } } : {}), //Busca textual
				},
				order: [["createdAt", "DESC"]],
				attributes: {
					include: [[Sequelize.literal(`"password" IS NOT NULL`), "hasPassword"]],
					exclude: ["password", "isActive"],
				},
				limit,
				offset,
			});

			rows.forEach((row) =>
				row.setDataValue("currentUserCount", roomManager.getRoomSize(row.id))
			);

			return res.status(200).json({ total: count, rooms: rows });
		} catch (error) {
			logger.error(`Erro ao encontrar salas: ${error}`);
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
					include: [[Sequelize.literal(`"password" IS NOT NULL`), "hasPassword"]],
					exclude: ["password", "isActive"],
				},
			});

			if (!room) {
				return res
					.status(404)
					.json({ message: "Nenhuma sala foi encontrada para o id fornecido." });
			}

			room.setDataValue("currentUserCount", roomManager.getRoomSize(room.id));

			return res.status(200).json({ room });
		} catch (error) {
			logger.error(`Erro ao encontrar sala por id: ${error}`);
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

		const paginationParams = paginationCursorSchema.safeParse(req.query);

		if (!paginationParams.success) {
			const errorMsg = paginationParams.error.issues[0]!.message;
			return res
				.status(422)
				.json({ message: `Erro ao processar a requisição: ${errorMsg}` });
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
			const msgId = paginationParams.data.msgId;
			const msgCreationDate = paginationParams.data.msgCreationDate;
			const limit = paginationParams.data.limit;

			//	prettier-ignore
			const messages = await Message.findAll({
				where: {
					roomId: id,
					...(msgId && msgCreationDate ? {//Query de paginação por cursor
						[Op.or]: [
							{
								createdAt: { [Op.lt]: msgCreationDate },
							},
							{
								createdAt: msgCreationDate,
								id: { [Op.lt]: msgId },
							},
						],
					}: {}),
				},
				limit,
				order: [["createdAt", "DESC"]],
			});

			return res.status(200).json({ messages });
		} catch (error) {
			logger.error(`Erro ao encontrar mensagens: ${error}`);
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
		const { name, username, capacity, password, description } = result.data;

		try {
			const nRoom = await Room.create({
				name,
				capacity,
				password: password || null,
				description: description || null,
			});

			//Criação do token

			return await createUserToken(
				{
					roomId: nRoom.id,
					username,
					permission: nRoom.password ? "privateAccess" : "publicAccess",
				},
				req,
				res,
				{
					message: "Sala criada com êxito",
					username,
					room: {
						id: nRoom.id,
						name: nRoom.name,
						description: nRoom.description,
						capacity: nRoom.capacity,
					},
				},
				201
			);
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
				res,
				{ message: "Acesso autorizado" },
				200
			);
		} catch (error) {
			logger.error(`Erro ao se juntar a sala: ${error}`);
			return res.status(500).json({ message: "Erro interno." });
		}
	}
}

export default RoomController;
