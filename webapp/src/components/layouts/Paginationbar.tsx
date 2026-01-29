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
		for (let i = 1; i <= totalPages; i++) pages.push(i);
		return pages;
	}

	//Styles
	const baseBtnStyle = "relative block rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-300 focus:outline-none";
  
	const activeStyle = "bg-primary text-white shadow-md shadow-primary/40 scale-105";
	
	const inactiveStyle = "bg-transparent text-slate-600 hover:bg-secondary/20 hover:text-primary";
	
	const disabledStyle = "pointer-events-none text-slate-300";

	return (
		<nav className="justify-self-center">
			<ul className="list-style-none flex gap-1">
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

				{getPageNumbers().map((page) => (
					<li key={page} aria-current={page === currentPage ? "page" : undefined}>
						<button
							onClick={() => onPageChange(page)}
							className={`
								${baseBtnStyle} 
								${page === currentPage ? activeStyle : inactiveStyle}
							`}
						>
							{page}
							{page === currentPage && (
								<span className="absolute -m-px h-px w-px overflow-hidden whitespace-nowrap border-0 p-0 [clip:rect(0,0,0,0)]">
									(atual)
								</span>
							)}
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
