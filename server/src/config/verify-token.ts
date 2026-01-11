import jwt from "jsonwebtoken";
import getToken from "./get-token";
import env from "../schemas/envSchema";
import { Request, Response, NextFunction } from "express";
import { UserInfo } from "../@types/types";

//Middleware de validação de token
function verifyToken(req: Request, res: Response, next: NextFunction) {
	const token = getToken(req);

	if (!token) {
		res.status(401).json({ message: "Token não fornecido." });
	}

    try{
        const decoded = jwt.verify(token!, env.JWT_SECRET);

        req.userConfig = decoded as UserInfo;
        return next();
    }catch(error){
        res.status(400).json({message: "Token inválido."})
    }
}

export default verifyToken;
