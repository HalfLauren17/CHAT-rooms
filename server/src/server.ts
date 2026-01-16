import app from "./app";
import env from "./schemas/envSchema";
import sequelize from "./db/conn";
import { startSocketServer } from "./websocket/socketServer";
import { createServer } from "http";

const port = env.PORT;

const server = createServer(app);

const wss = startSocketServer(server);

//Iniciar server
async function main() {
	try {
		await sequelize.authenticate();
		console.log("Postgres conectado!");

		await sequelize.sync();
		console.log("Tabelas sincronizadas.");

		server.listen(port, () => {
			console.log(`Servidor rodando na porta: ${port}.`);
		});
	} catch (error) {
		console.error(error);

		process.exit(1);
	}
}

main();

//Fechar server
function closeConnection(command: string) {
	console.log(`${command}:`);

	server.close(() => {
		console.log("\tServidor fechado com êxito.");
	});

	wss.clients.forEach((client) => {
		client.close(1001, "Servidor desligando");
	});

	sequelize
		.close()
		.then(() => {
			console.log("\tPostgres desconectado.");
			process.exit(0);
		})
		.catch((err) => {
			console.log("Erro ao fechar o banco: ", err);
			process.exit(1);
		});
}

process.on("SIGINT", () => closeConnection("SIGINT"));
process.on("SIGTERM", () => closeConnection("SIGTERM"));
