import sequelize from "./conn";
import Room from "../models/Room";
import Message from "../models/Message";
import { logger } from "../config/logger";
import crypto from "crypto";

async function dbSeed() {
  try {
    await sequelize.authenticate();

    await sequelize.sync({ force: true });

    //Salas
    const roomCount = 60;
    for(let i = 0; i < roomCount; i++)
      await Room.create({name: `Sala ${i + 1}`, capacity: 5});

    const salaGeral = await Room.create({
      name: "Lounge Geral",
      description: "Sala para jogar conversa fora.",
      capacity: 50,
      isActive: true,
    });

    const salaFutebol = await Room.create({
      name: "Futebol & Resenha",
      description: "Mais futebol do que resenha.",
      capacity: 20,
      isActive: true,
    });

    // Sala Privada
    const salaVip = await Room.create({
      name: "Área VIP",
      description: "😎",
      capacity: 5,
      isActive: true,
      password: "123",
    });

    // Sala Inativa
    const salaInativa = await Room.create({
      name: "Desativada",
      description: "Não era pra você ver isso.",
      capacity: 2,
      isActive: false,
      password: "1234",
    });

    logger.info("Salas criadas com sucesso!");

    //Mensagens
    const usuarios = ["João", "Maria", "Carlos", "Ana", "Dembele"];

    //Sala 1
    const messageCount = 100;
    for (let i = 0; i < messageCount; i++) {
      const userAleatorio =
        usuarios[Math.floor(Math.random() * usuarios.length)];

      await Message.create({
        roomId: salaGeral.id,
        username: userAleatorio!,
        userSignature: crypto.randomBytes(10).toString("hex"),
        content: `Essa é a mensagem número ${
          i + 1
        } enviada por ${userAleatorio}.`,
        type: "text",
      });
    }

    await Message.create({
      roomId: salaGeral.id,
      username: "Ana",
      userSignature: crypto.randomBytes(10).toString("hex"),
      content: "olha essa imagem!",
      fileUrl: "https://placehold.co/600x400/png",
      type: "image",
    });

    //Sala 2
    await Message.create({
      roomId: salaFutebol.id,
      username: "Flamidia",
      userSignature: crypto.randomBytes(10).toString("hex"),
      content: "Arrasca!!!",
      type: "text",
    });

    await Message.create({
      roomId: salaFutebol.id,
      username: "Vascaino",
      userSignature: crypto.randomBytes(10).toString("hex"),
      content: "Eu vou chorar",
      type: "text",
    });

    //Sala 3
    await Message.create({
      roomId: salaVip.id,
      username: "Nabucodonosor II",
      userSignature: crypto.randomBytes(10).toString("hex"),
      content: "ܐܣܛܪܢܓܠܐ",
      type: "text",
    });

    await Message.create({
      roomId: salaVip.id,
      username: "Matusalém",
      userSignature: crypto.randomBytes(10).toString("hex"),
      fileUrl: "https://placehold.co/67x67/png",
      type: "image",
    });

    logger.info("Mensagens inseridas com sucesso.");
  } catch (error) {
    logger.error(`Erro ao rodar seed: ${error}`);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
}

dbSeed();