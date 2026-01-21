import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import path from "path";
import env from "../schemas/envSchema";

const levels = {
	error: 0,
	warn: 1,
	info: 2,
	http: 3,
	debug: 4,
};

const colors = {
	error: "red",
	warn: "yellow",
	info: "green",
	http: "magenta",
	debug: "white",
};

winston.addColors(colors);

const format = winston.format.combine(
	winston.format.timestamp({ format: "DD-MM-YYYY HH:mm:ss" }),
	winston.format.errors({ stack: true }),
	winston.format.colorize({ all: true }),
	winston.format.printf((info) => `${info.timestamp} [${info.level}]: ${info.message}`)
);

export const logger = winston.createLogger({
	levels,
	level: env.NODE_ENV === "development" ? "debug" : "info",
	transports: [
		new winston.transports.Console({ format }),
		new DailyRotateFile({
			filename: path.join("logs", "error-%DATE%.log"),
			datePattern: "DD-MM-YYYY",
			level: "error",
			maxSize: "20m",
			maxFiles: "14d",
			format: winston.format.uncolorize(),
		}),
		new DailyRotateFile({
			filename: path.join("logs", "combined-%DATE%.log"),
			datePattern: "DD-MM-YYYY",
			maxSize: "20m",
			maxFiles: "14d",
			format: winston.format.json(),
		}),
	],
});
