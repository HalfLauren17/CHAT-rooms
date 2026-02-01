import { type PaginationProps } from "../../types/types";

function Paginationbar({ currentPage, totalPages, onPageChange }: PaginationProps) {
	function handlePrevious() {
		if (currentPage > 1) {
			onPageChange(currentPage - 1);
		}
	}

	function handleNext() {
		if (currentPage < totalPages) {
			onPageChange(currentPage + 1);
		}
	}

	function getPageNumbers() {
		const pages = [];

		const firstPage = 1;
		const lastPage = totalPages;
		const previousPage = currentPage - 1;
		const nextPage = currentPage + 1;

		//Primeira
		pages.push(firstPage);

		//Caso só tenha uma pgina
		if(firstPage === lastPage)
			return pages;

		//Verifica e adciona '...' se ha espaço entra a primeira pagina e a pagina anterior a atual
		if (Math.abs(firstPage - previousPage) > 1) pages.push("...");

		//Anterior
		if (firstPage < previousPage) pages.push(previousPage);

		//Atual
		if (currentPage !== firstPage && currentPage !== lastPage) pages.push(currentPage);

		//Proxima
		if (lastPage > nextPage) pages.push(nextPage);

		//Verifica e adciona '...' se ha espaço entra a ultima pagina e a pagina posterior a atual
		if (Math.abs(lastPage - nextPage) > 1) pages.push("...");

		//Ultima
		pages.push(lastPage);

		return pages;
	}

	//Styles
	const baseBtnStyle =
		"relative block rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-300 focus:outline-none";

	const activeStyle = "bg-primary text-white shadow-md shadow-primary/40 scale-105";

	const inactiveStyle =
		"bg-transparent text-slate-600 hover:bg-secondary/20 hover:text-primary";

	const disabledStyle = "pointer-events-none text-slate-300";

	return (
		<nav className="justify-self-center">
			<ul className="list-style-none flex md:gap-2">
				<li>
					<button
						onClick={handlePrevious}
						disabled={currentPage === 1}
						className={`
							${baseBtnStyle} 
							${currentPage === 1 ? disabledStyle : inactiveStyle}
						`}
					>
						Anterior
					</button>
				</li>

				{getPageNumbers().map((page, i) => (
					<li key={i} aria-current={page === currentPage ? "page" : undefined}>
						<button
							onClick={() => {
								if (typeof page === "number") onPageChange(page);
							}}
							className={`
								${baseBtnStyle} 
								${page === currentPage ? activeStyle : inactiveStyle}
							`}
						>
							{page}
						</button>
					</li>
				))}

				<li>
					<button
						onClick={handleNext}
						disabled={currentPage === totalPages}
						className={`
							${baseBtnStyle}
							${currentPage === totalPages ? disabledStyle : inactiveStyle}
						`}
					>
						Próximo
					</button>
				</li>
			</ul>
		</nav>
	);
}

export default Paginationbar;
