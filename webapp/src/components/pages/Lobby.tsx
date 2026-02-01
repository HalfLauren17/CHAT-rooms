import api from "../../services/api";

//Layouts
import Paginationbar from "../layouts/Paginationbar";
import Searchbar from "../layouts/Searchbar";
import Roomcard from "../layouts/Roomcard";

//hooks
import { useState, useEffect, type FormEvent } from "react";
import { useResponsiveLimit } from "../../hooks/useResponsiveLimit";
import { useSearchParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";

//helpers
import { type RoomAttributes } from "../../types/types";
import { toast } from "sonner";
import inRange from "../../utils/inRange";

function Lobby() {
	const [rooms, setRooms] = useState<RoomAttributes[]>([]);
	const [loading, setLoading] = useState(true);
	const [searchParams, setSearchParams] = useSearchParams({});
	const navigate = useNavigate();

	//Pesquisa
	const searchTerm = searchParams.get("search");
	const [search, setSearch] = useState(searchTerm || "");

	//Páginação
	const [totalPages, setTotalPages] = useState(1);
	const page = inRange(searchParams.get("page"), 1, totalPages);
	const limit = useResponsiveLimit();

	useEffect(() => {
		fetchRooms();
	}, [searchTerm, page, limit]);

	async function fetchRooms() {
		setLoading(true);
		try {
			const response = await api.get("/rooms", {
				params: {
					search: searchTerm && searchTerm.length < 50 ? searchTerm : undefined,
					page,
					limit,
				},
			});
			console.log(response);
			setRooms(response.data.rooms);
			setTotalPages(Math.ceil(response.data.total / (limit || 20)));
		} catch (err) {
			toast.error(`Erro ao carregar salas`);
		} finally {
			setLoading(false);
		}
	}

	function cleanSearch() {
		if (searchTerm && rooms.length === 0) setSearchParams({});
		setSearch("");
	}

	function handleSearch(e: FormEvent) {
		e.preventDefault();
		setSearchParams({ search: search, page: "1" });
	}

	return (
		<div className="min-h-screen bg-light-gray p-4 md:p-8">
			<div className="max-w-6xl mx-auto space-y-8">
				{/*Cabeçalho*/}
				<div className="flex flex-col md:flex-row justify-between items-center gap-4">
					<div onClick={() => navigate("/rooms")}>
						<h1 className="text-2xl my-2 font-bold bg-linear-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent hover:cursor-pointer">
							Lobby
						</h1>
					</div>
				</div>

				{/*Barra de pesquisa*/}
				<Searchbar
					onSubmitSearch={handleSearch}
					onSearchChange={setSearch}
					onSearchClean={cleanSearch}
					searchString={search}
				/>

				{/*Rederização das salas*/}
				{loading ? (
					<div className="text-xl text-center py-20 text-primary">
						Carregando salas<span className=" after:animate-loading after:content-['']"></span>
					</div>
				) : rooms.length > 0 ? (
					<>
						<div className="grid grid-cols-1 rounded-xl p-2 md:grid-cols-2 lg:grid-cols-4 gap-4">
							{rooms.map((room) => (
								<Roomcard {...room} />
							))}
						</div>

						{/*Barra de paginação*/}
						<Paginationbar
							currentPage={page}
							totalPages={totalPages}
							onPageChange={(page) =>
								setSearchParams({
									...(searchTerm && { search: searchTerm }),
									page: String(page),
								})
							}
						/>
					</>
				) : searchTerm ? (
					<p>Nenhuma sala encontrada para "{searchTerm}".</p>
				) : (
					<p>Não há salas disponíveis no momento.</p>
				)}
			</div>
		</div>
	);
}

export default Lobby;
