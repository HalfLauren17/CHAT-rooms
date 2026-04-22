import type { FormEvent } from "react";

//Interfaces Room
export interface RoomAttributes {
	id: string;
	name: string;
	description?: string;
	capacity: number;
	createdAt?: Date;
	updatedAt?: Date;
	hasPassword: boolean;
	currentUserCount: number;
}

//Interfaces de paginação
export interface PaginationProps {
	currentPage: number;
	totalPages: number;
	onPageChange: (page: number) => void;
}

//Interface de pesquisa 
export interface SearchProps {
	onSubmitSearch: (e: FormEvent) => void;
	onSearchChange: (search: string) => void;
	onSearchClean: () => void;
	searchString: string;
}

//Lobby status
export interface RoomStatus {
	roomId: string;
	currentUserCount: number;
}

//Interface user
export interface UserContextData {
	username: string;
	setUsername: (name: string) => void; 
}