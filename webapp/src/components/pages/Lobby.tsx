import api from "../../services/api";
import { env } from "../../types/schemas/envSchema";

//Layouts
import Paginationbar from "../layouts/Paginationbar";
import Searchbar from "../layouts/Searchbar";
import Roomcard from "../layouts/Roomcard";
import ConfirmationModal from "../layouts/ConfirmationModal";

//hooks
import { useState, useEffect, type FormEvent, useMemo } from "react";
import { useResponsiveLimit } from "../../hooks/useResponsiveLimit";
import { useSearchParams, Link } from "react-router-dom";
import { useChatSocket } from "../../hooks/useChatSocket";

//helpers
import { type RoomAttributes } from "../../types/types";
import { toast } from "sonner";
import inRange from "../../utils/inRange";

function Lobby() {
	//Socket
	const { isConnected, lobbyStatus } = useChatSocket(env.VITE_WS_URL);

	//Salas
	const [rooms, setRooms] = useState<RoomAttributes[]>([]);
	const [loading, setLoading] = useState(true);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [selectedRoomAttrs, setSelectedRoomAttrs] = useState<
		Pick<RoomAttributes, "id" | "name" | "description" | "hasPassword">
	>({id: "", name: "", description:"", hasPassword: true});

	//Pesquisa
	const [searchParams, setSearchParams] = useSearchParams({});
	const searchTerm = searchParams.get("search");
	const [search, setSearch] = useState(searchTerm || "");

	//Páginação
	const [totalPages, setTotalPages] = useState(1);
	const page = inRange(searchParams.get("page"), 1, totalPages);
	const limit = useResponsiveLimit();

	useEffect(() => {
		fetchRooms();
	}, [searchTerm, page, limit]);

	const currentUsersMap = useMemo(() => {
		const map: Record<string, number> = {};

		if (lobbyStatus && lobbyStatus.length > 0) {
			lobbyStatus.forEach((roomStatus) => {
				map[roomStatus.roomId] = roomStatus.currentUserCount;
			});
		}

		return map;
	}, [lobbyStatus]);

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
			setRooms(response.data.rooms);
			setTotalPages(Math.ceil(response.data.total / (limit || 20)));
		} catch (err) {
			toast.error(`Erro ao carregar salas`);
		} finally {
			setLoading(false);
		}
	}

	function getLiveUserCount(room: RoomAttributes) {
		if (currentUsersMap[room.id] !== undefined) return currentUsersMap[room.id];
		if (isConnected && Array.isArray(lobbyStatus)) return 0;
		return room.currentUserCount;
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
				<div className="flex my-6 text-2xl font-bold flex-col md:flex-row justify-between items-center gap-4">
					<div className="flex items-center gap-2">
						<span
							title={isConnected ? "Você está conectado." : "Desconectado do servidor."}
							className={`w-2 h-2 rounded-full ring-2 ring-neutral-700/20 hover:cursor-help ${
								isConnected ? "bg-secondary" : "bg-red-500"
							}`}
						></span>
						<Link to="/rooms">
							<h1 className="x bg-linear-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent hover:cursor-pointer">
								Lobby
							</h1>
						</Link>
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
						Carregando salas
						<span className=" after:animate-loading after:content-['']"></span>
					</div>
				) : rooms.length > 0 ? (
					<>
						<div className="grid grid-cols-1 rounded-xl p-2 md:grid-cols-2 lg:grid-cols-4 gap-4">
							{rooms.map((room) => {
								return (
									<Roomcard
										{...room}
										currentUserCount={getLiveUserCount(room)}
										handleOnClick={(roomAttrs) => {
											setSelectedRoomAttrs(roomAttrs);
											setIsModalOpen(true);
										}}
									/>
								);
							})}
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

				<ConfirmationModal
					isOpen={isModalOpen}
					onClose={() => setIsModalOpen(false)}
					roomAttributes={selectedRoomAttrs}
				/>
			</div>
		</div>
	);
}

export default Lobby;
