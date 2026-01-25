import { z } from "zod";

const envSchema = z.object({
	VITE_NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
	VITE_API_URL: z.url("URL inválida para a API."),
	VITE_WS_URL: z.url("URL inválida para o WebSocket.").refine((val) => val.startsWith("ws://") || val.startsWith("wws://")),
});

export const envResult = envSchema.safeParse(import.meta.env);

export const env = envResult.success ? envResult.data : ({} as z.infer<typeof envSchema>);
