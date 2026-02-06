import { useContext } from "react";
import { UserContext } from "../context/UserContext";

export function useUser() {
	const userContextData = useContext(UserContext);

	if (!userContextData) {
		throw new Error("useUser deve ser usado dentro de um UserProvider");
	}

	return userContextData;
}
