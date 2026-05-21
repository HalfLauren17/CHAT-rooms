<<<<<<< HEAD
//Componentes
=======
import api from "../../services/api";
import { isAxiosError } from "axios";
import { AlignLeft, MessageCircle, Lock } from "lucide-react";
>>>>>>> eb36c0d9ec5cb4e775ead7d33378305df533b98f
import Modal, { type ModalButton } from "./Modal";
import { AlignLeft, MessageCircle, Lock } from "lucide-react";


//helpers
import { toast } from "sonner";
import { type RoomAttributes } from "../../types/types";
<<<<<<< HEAD
import { isAxiosError } from "axios";
import api from "../../services/api";
=======
import { toast } from "sonner";
>>>>>>> eb36c0d9ec5cb4e775ead7d33378305df533b98f

//hooks
import { useUser } from "../../hooks/useUser";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

interface ConfirmationModalProps {
	isOpen: boolean;
	onClose: () => void;
	roomAttributes: Pick<RoomAttributes, "id" | "name" | "description" | "hasPassword">;
}

function ConfirmationModal({ isOpen, onClose, roomAttributes }: ConfirmationModalProps) {
	const { username } = useUser();
	const [password, setPassword] = useState<string>("");
	const [isLoading, setIsLoading] = useState(false);
	const navigate = useNavigate();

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

			{roomAttributes.hasPassword && (
				<>
					<div className="h-px w-full bg-neutral-600 "></div>
					<div>
						<div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-600">
							<Lock size={14} />
							<span>Senha</span>
						</div>
						<div className="flex items-center justify-center">
							<input
								className=" p-2 text-center rounded-md border border-primary"
								type="password"
								placeholder="Digite a senha da sala"
								value={password}
								onChange={(e) => setPassword(e.target.value)}
							/>
						</div>
					</div>
				</>
			)}
		</div>
	);

	async function handleJoin() {
		setIsLoading(true);
		try {
			const response = await api.post(`/rooms/${roomAttributes.id}/join`, {
				username,
				password,
			});

			const token = response.data.token;

			sessionStorage.setItem(`chat_token_${roomAttributes.id}`, token);

			navigate(`/rooms/${roomAttributes.id}`, { state: { token } });
		} catch (error) {
			console.error("Erro ao entrar na sala: ", error);
			if (isAxiosError(error)) {
				toast.error(error.response?.data.message);
			}
		} finally {
			setIsLoading(false);
		}
	}

	const confirmButton: ModalButton = {
		label: "Entrar na Sala",
		onClick: () => {
			if (roomAttributes.hasPassword && !password!.trim()) {
				toast.warning("Digite a senha.");
				return;
			}
			handleJoin();
		},
<<<<<<< HEAD
		isLoading
=======
>>>>>>> eb36c0d9ec5cb4e775ead7d33378305df533b98f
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
