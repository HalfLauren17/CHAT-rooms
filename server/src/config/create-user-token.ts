import jwt from "jsonwebtoken";
import env from "../schemas/envSchema";
import { UserInfo } from "../@types/types";
import { Request, Response } from "express";

async function createUserToken(user: UserInfo, req: Request, res: Response) {
	const token = jwt.sign(user, env.JWT_SECRET, { expiresIn: "2h" });

    return res.status(200).json({message: "Acesso autorizado.", token});
}

export default createUserToken;