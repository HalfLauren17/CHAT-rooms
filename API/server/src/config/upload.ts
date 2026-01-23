import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { Request, Response } from "express";
import env from "../schemas/envSchema";

const uploadFolder = path.resolve(__dirname, "..", "uploads");
const imagesFolder = path.resolve(uploadFolder, "images");
const gifsFolder = path.resolve(uploadFolder, "gifs");

//Criar pastas se não existir
[imagesFolder, gifsFolder].forEach((folder) => {
	if (!fs.existsSync(folder)) {
		fs.mkdirSync(folder, { recursive: true });
	}
});

//Multer config
const storage = multer.diskStorage({
	destination: (req, file, cb) => {
		if (file.mimetype === "image/gif") {
			cb(null, gifsFolder);
		} else {
			cb(null, imagesFolder);
		}
	},
	filename: (req, file, cb) => {
		const fileHash = crypto.randomBytes(10).toString("hex");
		const fileName = `${fileHash}-${file.originalname.replace(/\s+/g, "-")}`;

		cb(null, fileName);
	},
});

export const uploadConfig = multer({
	storage,
	limits: {
		fieldSize: 5 * 1024 * 1024, //5MB
	},
	fileFilter: (req, file, cb) => {
		const allowedMimes = [
			"image/jpeg",
			"image/pjpeg",
			"image/png",
			"image/webp",
			"image/gif",
		];

		if (allowedMimes.includes(file.mimetype)) {
			cb(null, true);
		} else {
			cb(new Error("Tipo de arquivo inválido. Apenas imagens e GIFs são permitidos"));
		}
	},
});

//Upload controller
export async function handleUpload(req: Request, res: Response) {
	if (!req.file) {
		return res.status(400).json({ message: "Nenhum arquivo enviado." });
	}
	const { filename, mimetype, size } = req.file;

	const filePath = mimetype === "image/gif" ? "gifs" : "images";

	const fileUrl = `${env.API_URL}${filePath}/${filename}`;

	return res.status(201).json({
		message: "Upload realizado com êxito!",
		file: {
			name: filename,
			size,
			url: fileUrl,
		},
	});
}
