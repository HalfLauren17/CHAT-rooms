import { z } from "zod";

export const roomCreationSchema = z.object({
	name: z
		.string("O nome da sala deve ser um texto!")
		.trim()
		.min(1, "O nome da sala é obrigatório!")
		.max(50, "O nome deve ter no máximo 50 caracteres!"),
	username: z
		.string("O nome de usuario deve ser um texto!")
		.trim()
		.min(1, "O nome de usuario é obrigatorio!")
		.max(30, "O nome de usuario deve ter no máximo 30 caracteres"),
	capacity: z
		.int("A capacidade deve ser um número inteiro!")
		.min(2, "A capacidade mínima da sala é 2!")
		.max(50, "A capacidade máxima da sala é 50!"),
	password: z.union([z.string(), z.null()], "A senha deve ser uma string!").optional(),
	description: z
		.union([z.string(), z.null()], "A descrição deve ser uma string!")
		.optional(),
});
