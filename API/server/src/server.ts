import app from "./app";
import env from "./schemas/envSchema";
import sequelize from "./db/conn";
import { startSocketServer } from "./websocket/socketServer";
import { createServer } from "http";
import { logger } from "./config/logger";

const port = env.PORT;
const hostname = env.HOST_NAME;

const server = createServer(app);

const wss = startSocketServer(server);

//Iniciar server
async function main() {
	try {
		await sequelize.authenticate();
		logger.info("Postgres conectado!");

		await sequelize.sync();
		logger.info("Tabelas sincronizadas.");

		server.listen(port, hostname, () => {
			logger.info(`Servidor rodando na porta: ${port}.`);
		});
	} catch (error) {
		logger.error("Erro ao iniciar o servidor.");

		process.exit(1);
	}
}

main();

//Fechar server
function closeConnection(command: string) {
	logger.warn(`${command}`);

	server.close(() => {
		logger.info("\tServidor fechado com êxito.");
	});

	wss.clients.forEach((client) => {
		client.close(1001, "Servidor desligando");
	});

	sequelize
		.close()
		.then(() => {
			logger.info("\tPostgres desconectado.");
			process.exit(0);
		})
		.catch((err) => {
			logger.error(`Erro ao fechar o banco: ${err}`);
			process.exit(1);
		});
}

process.on("SIGINT", () => closeConnection("SIGINT"));
process.on("SIGTERM", () => closeConnection("SIGTERM"));
