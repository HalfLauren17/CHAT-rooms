import { Search, X } from "lucide-react";
import type { SearchProps } from "../../types/types";

function Searchbar({ onSubmitSearch, onSearchChange, onSearchClean, searchString }: SearchProps) {
	return (
		<form onSubmit={onSubmitSearch} className="relative mb-8">
			<div className="relative">
				<button title="Pesquisar" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-secondary hover:cursor-pointer">
					<Search size={20} />
				</button>

				<input
					type="text"
					maxLength={50}
					placeholder="Pesquisar sala..."
					className="w-full bg-light-grey border border-gray-700 rounded-lg py-3 pl-10 pr-4 text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-shadow"
					value={searchString}
					onChange={(e) => onSearchChange(e.target.value)}
				/>

				{searchString && (
					<button
						type="button"
						title="Limpar"
						onClick={onSearchClean}
						className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 hover:cursor-pointer"
					>
						<X size={14}/>
					</button>
				)}
			</div>
		</form>
	);
}

export default Searchbar;
