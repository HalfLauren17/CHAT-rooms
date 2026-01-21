import express from "express";
import path from "path";
import cors from "cors";
import env from "./schemas/envSchema";

const app = express();

//JSON
app.use(express.json());

//Cors
app.use(cors({ credentials: true, origin: env.API_URL }));

const uploadFolder = path.resolve(__dirname, ".", "uploads");

//Pasta de imagens
app.use("/images", express.static(path.resolve(uploadFolder, "images")));
//Pasta de gifs
app.use("/gifs", express.static(path.resolve(uploadFolder, "gifs")));

//Rotas HTTP
import RoomRoutes from "./routes/RoomRoutes";
import OtherRoutes from "./routes/OtherRoutes";
app.use("/rooms", RoomRoutes);
app.use(OtherRoutes);

export default app;
