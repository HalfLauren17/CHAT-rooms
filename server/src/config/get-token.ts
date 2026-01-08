import { Request } from "express";

function getToken(req: Request) {
	const authHeader = req.headers.authorization;
	let token;

	if (authHeader) {
		token = authHeader.split(" ")[1];
	} else {
		token = null;
	}

	return token;
}

export default getToken;
