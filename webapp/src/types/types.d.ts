import type { FormEvent } from "react";

//Interfaces Room
export interface RoomAttributes {
	id: string;
	name: string;
	capacity: number;
	createdAt?: Date;
	updatedAt?: Date;
	hasPassword: boolean;
}

//Interfaces de paginação
interface PaginationProps {
	currentPage: number;
	totalPages: number;
	onPageChange: (page: number) => void;
}

interface UsePaginationProps extends Omit<PaginationProps, "onPageChange">  {
	siblingCount?: number;
}

//Interface de pesquisa 
interface SearchProps {
	onSubmitSearch: (e: FormEvent) => void;
	onSearchChange: (search: string) => void;
	onSearchClean: () => void;
	searchString: string;
}