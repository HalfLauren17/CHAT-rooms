import { z } from "zod";

const textPayloadSchema = z.object({
	content: z
		.string("O conteúdo da mensagem deve ser uma string!")
		.min(1, "Mensagem vazia!")
		.max(300, "A mensagem deve ter no máximo 300 caracteres!"),
	type: z.literal("text"),
});

const imagePayloadSchema = z.object({
	content: z
		.string("O conteúdo da mensagem deve ser uma string!")
		.max(300, "A mensagem deve ter no máximo 300 caracteres!")
		.optional(),
	fileUrl: z.url("URL inválida."),
	type: z.literal("image"),
});

const gifPayloadSchema = imagePayloadSchema.extend({
	type: z.literal("gif"),
});

const chatPayloadSchema = z.discriminatedUnion(
	"type",
	[textPayloadSchema, imagePayloadSchema, gifPayloadSchema],
	"O tipo do conteúdo da mensagem é desconhecido."
);

const chatMessageSchema = z.object({
	type: z.literal("chatMessage"),
	payload: chatPayloadSchema,
});

const userTypingSchema = z.object(
	{
		type: z.literal("userTyping"),
		payload: z.object({ isTyping: z.boolean() }),
	},
	"O payload da mensagem é obrigatório!"
);

const joinRoomSchema = z.object({
	type: z.literal("joinRoom"),
	token: z.jwt("Token inválido."),
});

const pingSchema = z.object({
	type: z.literal("ping"),
});

const incomingMessageSchema = z.discriminatedUnion(
	"type",
	[joinRoomSchema, chatMessageSchema, userTypingSchema, pingSchema],
	"Tipo da mensagem não identificado!"
);

export default incomingMessageSchema;
