import { z } from "zod";

const querySchema = z.object({
	page: z.coerce
		.number("Os parametros de paginação precisam ser números ou textos numéricos!")
		.int("Os parametros de paginação precisam ser números inteiros!")
		.positive("Os parametros de paginação precisam ser positivos!")
		.default(1),
	limit: z.coerce
		.number("Os parametros de paginação precisam ser números ou textos numéricos!")
		.int("Os parametros de paginação precisam ser números inteiros!")
		.positive("Os parametros de paginação precisam ser positivos!")
		.default(20),
});

export default querySchema;
