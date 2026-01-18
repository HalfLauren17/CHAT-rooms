import { z } from "zod";

export const paginationOffsetSchema = z.object({
	page: z.coerce
		.number("O número da página precisa ser um número ou texto numérico!")
		.int("O número da página precisa um ser número inteiro!")
		.positive("O número da página precisa ser positivo!")
		.default(1),
	limit: z.coerce
		.number("O limite de paginação precisa ser um número ou texto numérico!")
		.int("O limite de paginação precisa ser um número inteiro!")
		.max(100, "O limite deve ser no máximo 100.")
		.positive("O limite de paginação precisa ser positivo!")
		.default(20),
});

export const paginationCursorSchema = z.object({
	msgId: z.uuidv4("Id inválido.").optional(),
	msgCreationDate: z.iso.datetime("Data inválida.").optional(),
	limit: z.coerce
		.number("O limite de paginação precisa ser um número ou texto numérico!")
		.int("O limite de paginação precisa ser um número inteiro!")
		.max(100, "O limite deve ser no máximo 100.")
		.positive("O limite de paginação precisa ser positivo!")
		.default(20),
});