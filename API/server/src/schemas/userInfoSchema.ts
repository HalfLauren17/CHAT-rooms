import {z} from "zod";

const userInfoSchema = z.object({
	roomId: z.uuidv4("Id inválido"),
	username: z
	.string("O nome de usuario deve ser um texto!")
	.trim()
	.min(1, "O nome de usuario é obrigatorio!")
	.max(30, "O nome de usuario deve ter no máximo 30 caracteres"),
	permission: z.enum(["privateAccess", "publicAccess"], "Permissão desconhecida."),
});

export default userInfoSchema;