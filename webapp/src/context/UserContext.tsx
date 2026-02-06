import { createContext, useState, type ReactNode } from "react";
import { type UserContextData } from "../types/types";

export const UserContext = createContext<UserContextData>({} as UserContextData);

interface UserProviderProps { children: ReactNode };

export function UserProvider({ children }: UserProviderProps) {
	const [username, setUsernameState] = useState(() => {
		const storedUsername = localStorage.getItem("chatUsername");
		return storedUsername || "";
	});

	const setUsername = (name: string) => {
		setUsernameState(name);
		localStorage.setItem("chatUsername", name);
	};

	return (
		<UserContext.Provider value={{ username, setUsername }}>
			{children}
		</UserContext.Provider>
	);
}
