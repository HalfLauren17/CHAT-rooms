import { z } from "zod";
import "dotenv/config";

const envSchema = z.object({
	PORT: z.string().default("3000").transform(Number),
	HOST_NAME: z.string(),
	NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
	API_URL: z.url(),
	DATABASE_URL: z.url(),
	JWT_SECRET: z.string(),
	WEB_APP_URL: z.url(),
});

const env = envSchema.parse(process.env);

export default env;
