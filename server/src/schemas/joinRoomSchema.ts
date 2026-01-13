import { z } from "zod";

const joinRoomSchema = z.object({
	roomId: z.uuidv4("Id inválido"),
	password: z.union([z.string(), z.null()], "A senha deve ser uma string!").optional(),
	username: z
		.string("O nome de usuario deve ser um texto!")
		.trim()
		.min(1, "O nome de usuario é obrigatorio!")
		.max(30, "O nome de usuario deve ter no máximo 30 caracteres"),
});

export default joinRoomSchema;
