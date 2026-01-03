import app from "./app";
import env from "./@types/env";
import { startSocketServer } from "./websocket/socketServer";
import { createServer } from "http";

const port = env.PORT;

const server = createServer(app);

startSocketServer(server);

server.listen(port, () => {
  console.log(`Servidor rodando na porta: ${port}.`);
});
