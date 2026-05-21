import { X, Loader2 } from "lucide-react";

export interface ModalButton {
	label: string;
	onClick: () => void;
	variant?: "primary" | "secondary";
	isLoading?: boolean;
}

interface ModalProps {
	isOpen: boolean;
	onClose: () => void;
	headerText: string;
	body: React.ReactNode;
	actions: ModalButton[];
}

function Modal({ isOpen, onClose, headerText, body, actions }: ModalProps) {
	if (!isOpen) return null;

	return (
		<div
			className="fixed left-0 top-0 z-1055 h-full w-full overflow-y-auto overflow-x-hidden outline-none bg-black/50 backdrop-blur-sm"
			tabIndex={-1}
			aria-modal="true"
			role="dialog"
		>
			<div className="pointer-events-none relative flex min-h-[calc(100%-1rem)] w-auto items-center justify-center p-4">
				<div className="pointer-events-auto relative flex w-full max-w-125 flex-col rounded-md border-none bg-light-gray bg-clip-padding text-current shadow-4 outline-none dark:bg-surface-dark">
					{/* Header */}
					<div className="flex items-center justify-between rounded-t-md border-b-2 border-neutral-500 p-4">
						<h5 className="text-xl font-medium leading-normal text-surface text-neutral-600">
							{headerText || "Null"}
						</h5>

						<button
							type="button"
							onClick={onClose}
							aria-label="Close"
							className="text-neutral-500 hover:cursor-pointer hover:text-neutral-800"
						>
							<X size={24} strokeWidth={1.5} className="h-6 w-6 text-current" />
						</button>
					</div>

					{/* Body */}
					<div className="relative p-5 max-h-[60vh] overflow-y-auto">{body}</div>

					{/* Footer */}
					<div className="flex flex-wrap gap-3 items-center justify-center rounded-b-md border-t-2 border-neutral-600 p-4 ">
						{actions.map((btn, i) => (
							<button
								key={i}
								onClick={btn.onClick}
								type="button"
								disabled={btn.isLoading}
								className={
									btn.variant === "secondary"
										? `rounded-lg bg-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-600 transition-colors ${
												btn.isLoading
													? "opacity-70 cursor-not-allowed"
													: "hover:cursor-pointer hover:bg-neutral-700/50"
										  }`
										: `rounded-lg bg-primary px-6 py-2.5 text-sm uppercase font-medium text-white shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-secondary/50 ${
												btn.isLoading
													? "opacity-70 cursor-not-allowed"
													: "hover:bg-primary-accent-300 hover:cursor-pointer hover:shadow-lg"
										  }`
								}
							>
								{btn.isLoading ? (
									<Loader2 size={18} className="animate-spin" />
								) : (
									btn.label
								)}
							</button>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}

export default Modal;
