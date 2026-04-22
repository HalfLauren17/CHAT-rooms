import { AlignLeft, MessageCircle } from "lucide-react";
import Modal, { type ModalButton } from "./Modal";
import { type RoomAttributes } from "../../types/types";

interface ConfirmationModalProps {
	isOpen: boolean;
	onClose: () => void;
	roomAttributes: Pick<RoomAttributes, "name" | "description">;
}

function ConfirmationModal({ isOpen, onClose, roomAttributes }: ConfirmationModalProps) {
	const roomInfoCard = (
		<div className="flex flex-col p-5 gap-5 rounded-lg border border-neutral-600/20 shadow-md shadow-neutral-600/20 bg-white/50">
			<div>
				<div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-600">
					<MessageCircle size={14} />
					<span>Sala</span>
				</div>
				<p className="text-lg font-medium text-neutral-900">{roomAttributes.name}</p>
			</div>

			<div className="h-px w-full bg-neutral-600 "></div>

			<div>
				<div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-600">
					<AlignLeft size={14} />
					<span>Descrição</span>
				</div>
				<p className="text-sm leading-relaxed text-neutral-700">
					{roomAttributes.description ? (
						roomAttributes.description
					) : (
						<span className="italic text-neutral-400">
							Nenhuma descrição fornecida para esta sala.
						</span>
					)}
				</p>
			</div>
		</div>
	);

	const confirmButton: ModalButton = {
		label: "Entrar na Sala",
		onClick: () => {},
	};

	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			headerText="Confirmação"
			body={roomInfoCard}
			actions={[confirmButton]}
		/>
	);
}

export default ConfirmationModal;
