import { Lock, Unlock, Users } from "lucide-react";
import { type RoomAttributes } from "../types/types";

interface RoomcardProps extends Omit<RoomAttributes, "updatedAt"> {
	handleOnClick: (
		roomAttributes: Pick<RoomAttributes, "id" | "name" | "description" | "hasPassword">
	) => void;
}

function Roomcard({
	id,
	name,
	description,
	capacity,
	createdAt,
	hasPassword,
	currentUserCount,
	handleOnClick,
}: RoomcardProps) {
	return (
		<button
			key={id}
			onClick={() => handleOnClick({ id, name, description, hasPassword })}
			className="bg-cyan-50/20 rounded-xl p-6 border border-neutral-600 shadow-md shadow-neutral-600/20 text-left hover:border-secondary hover:cursor-pointer hover:shadow-lg hover:shadow-secondary/20 ease-in-out hover:-translate-y-1 hover:scale-110 transition duration-300 group"
		>
			<div className="flex justify-between items-start mb-4">
				<div
					title={hasPassword ? "Sala privada" : "Sala pública"}
					className="p-3 bg-primary text-secondary rounded-lg group-hover:bg-secondary/20 group-hover:text-primary transition"
				>
					{hasPassword ? <Lock size={24} /> : <Unlock size={24} />}
				</div>
				<div
					title={id}
					className="text-xs font-mono text-neutral-700 bg-primary/50 px-2 py-1 rounded"
				>
					#{id.slice(0, 4)}...
				</div>
			</div>

			<h3 title={name} className="text-xl font-bold mb-1 truncate">
				{name}
			</h3>

			<div className="flex items-center gap-4 text-neutral-700 text-sm">
				<div className="flex items-center gap-2">
					<Users size={18} />
					<span title="Usuários ativos">
						{currentUserCount} / {capacity}
					</span>
					<span className="w-1 h-1 bg-gray-600 rounded-full"></span>
					<span title="Data de criação">{new Date(createdAt!).toLocaleDateString()}</span>
				</div>
			</div>
		</button>
	);
}

export default Roomcard;
