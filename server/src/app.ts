import express from "express";
import path from "path";
const app = express();

//JSON
app.use(express.json());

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