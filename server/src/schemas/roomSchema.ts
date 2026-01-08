import { z } from "zod";

export const roomCreationSchema = z.object({
	name: z
		.string("O nome da sala é obrigatório!")
		.trim()
		.min(1, "O nome da sala é obrigatório!"),
	capacity: z
		.int("A capacidade deve ser um número inteiro!")
		.min(2, "A capacidade mínima da sala é 2!"),
	password: z.union([z.string(), z.null()], "A senha deve ser uma string!").optional(),
});
