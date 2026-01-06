import express from "express";

const app = express();

//JSON
app.use(express.json());

//Pasta de imagens
app.use(express.static("./public"));

//Rotas HTTP
import RoomRoutes from "./routes/RoomRoutes";
app.use("/rooms", RoomRoutes);

export default app;