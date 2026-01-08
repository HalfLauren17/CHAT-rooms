import env from "../schemas/envSchema";
import Room from "../models/Room";
import Message from "../models/Message";
import { Sequelize } from "sequelize-typescript";

const sequelize = new Sequelize(env.DATABASE_URL, {
  dialect: "postgres",
  dialectOptions: {
    ssl:
      env.NODE_ENV === "production"
        ? { require: true, rejectUnauthorized: false }
        : false,
  },
  logging: env.NODE_ENV === "production" ? false : console.log,
  models: [Room, Message],
});

export default sequelize;
