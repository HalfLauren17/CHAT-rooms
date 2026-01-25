import axios from "axios";
import { env } from "../types/schemas/envSchema";

export default axios.create({
	baseURL: env.VITE_API_URL,
});
