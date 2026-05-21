<<<<<<< HEAD
//Componentes
import { Virtuoso } from "react-virtuoso";

//helpers
import type { MessageAttributes } from "../../types/types";
import { env } from "../../types/schemas/envSchema";
import api from "../../services/api";
import { toast } from "sonner";
=======
import { env } from "../../types/schemas/envSchema";
import api from "../../services/api";

//Componentes
import { Virtuoso } from "react-virtuoso";

//types
import type { MessageAttributes } from "../../types/types";
>>>>>>> eb36c0d9ec5cb4e775ead7d33378305df533b98f

//hooks
import { useState, useEffect, useCallback, forwardRef, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useChatSocket } from "../../hooks/useChatSocket";
<<<<<<< HEAD
=======
import { toast } from "sonner";
>>>>>>> eb36c0d9ec5cb4e775ead7d33378305df533b98f

function ChatRoom() {
	const { roomId } = useParams<{ roomId: string }>();
	const navigate = useNavigate();
	const location = useLocation();
	const [inputText, setInputText] = useState("");

	const [roomToken] = useState<string | undefined>(
		location.state?.token || sessionStorage.getItem(`chat_token_${roomId}`)
	);

	const hasJoinedRoom = useRef(false);

	//Estados da paginação de mensagens
	const [hasMore, setHasMore] = useState(true);
	const [isLoadingHistory, setIsLoadingHistory] = useState(false);
	const [firstItemIndex, setFirstItemIndex] = useState(1000000000);
	const lastCursorMsg = useRef<string | null>(null);

	const {
		isConnected,
		messages,
		typingUsers,
		sessionExpired,
		joinRoom,
		sendMessage,
		userTyping,
		addMessageHistory,
	} = useChatSocket(env.VITE_WS_URL);

	useEffect(() => {
		if (!isConnected) hasJoinedRoom.current = false;
	}, [isConnected, roomId]);

	const loadChatHistory = useCallback(
		async (oldestMsg?: { id?: string; createdAt?: Date }, tokenOverride?: string) => {
			const activeToken = tokenOverride || roomToken;

			if (isLoadingHistory || !hasMore || !activeToken) return;
			if (oldestMsg?.id === lastCursorMsg.current) return;

			setIsLoadingHistory(true);
			lastCursorMsg.current = oldestMsg?.id || "initial";
			try {
				const limit = 20; //Limite de mensagens resgatadas
				const response = await api.get(`/rooms/${roomId}/messages`, {
					params: {
						msgId: oldestMsg?.id,
						msgCreationDate: oldestMsg?.createdAt,
						limit,
					},
					headers: {
						Authorization: `Bearer ${activeToken}`,
					},
				});

				const olderMessages: MessageAttributes[] = response.data.messages.reverse();

				if (olderMessages.length > 0) {
					setFirstItemIndex((prev) => prev - olderMessages.length);
					addMessageHistory(olderMessages);

					if (olderMessages.length < limit) setHasMore(false);
				} else setHasMore(false);
			} catch (error) {
				lastCursorMsg.current = null;
				console.error("Erro ao carregar histórico de mensagens: ", error);
			} finally {
				setIsLoadingHistory(false);
			}
		},
		[roomId, hasMore, isLoadingHistory, roomToken, addMessageHistory]
	);

	useEffect(() => {
		if (sessionExpired) {
			sessionStorage.removeItem(`chat_token_${roomId}`);
			toast.error("Tempo limite da sessão foi atigido! Entre na sala novamente.");
			navigate("/rooms");
			return;
		}

		if (!roomToken) {
			toast.error("Entre na sala pelo lobby!");
			navigate("/rooms");
			return;
		}

		if (!(isConnected && roomId && !hasJoinedRoom.current)) return;

		hasJoinedRoom.current = true;
		joinRoom(roomToken);
		setHasMore(true);
		loadChatHistory(undefined, roomToken);
	}, [isConnected, sessionExpired, roomId, roomToken, joinRoom, navigate]);

	return (
		<div className="flex h-screen bg-neutral-200">
			<div className="flex-1 w-full h-full overflow-hidden p-2">
				<Virtuoso
					className="h-full w-full"
					data={messages}
					firstItemIndex={firstItemIndex}
					computeItemKey={(index, msg) => msg.id + index}
					atTopStateChange={(atTop) => {
						if (atTop) {
							const { id, createdAt } = messages[0];
							toast.warning(
								`id:${id}, data:${createdAt}, isLoading:${isLoadingHistory}, hasMore:${hasMore}`
							);
							if (!isLoadingHistory && hasMore && messages.length > 0) {
								loadChatHistory({ id, createdAt });
							}
						}
					}}
					components={{
						Header: () =>
							isLoadingHistory ? (
								<div className="text-center p-4 text-primary text-sm animate-pulse">
									Carregando mensagens...
								</div>
							) : !hasMore && messages.length > 0 ? (
								<div className="text-center p-4 text-neutral-600 text-xs">
									Início da conversa
								</div>
							) : null,
						List: forwardRef((props, ref) => (
							<div {...props} ref={ref} className="flex flex-col gap-2.5 p-4" />
						)),
					}}
					initialTopMostItemIndex={messages.length - 1}
					followOutput={"smooth"}
					alignToBottom={true}
<<<<<<< HEAD
					itemContent={(_, msg) => {
=======
					itemContent={(index, msg) => {
>>>>>>> eb36c0d9ec5cb4e775ead7d33378305df533b98f
						const randomColor =
							"#" +
							Math.floor(Math.random() * 16777215)
								.toString(16)
								.padStart(6, "");
						const msgHourMin = `${new Date(msg.createdAt!).getHours()}:${new Date(
							msg.createdAt!
						).getMinutes()}`;
						return (
							<div className="flex items-start">
								<div className="flex flex-col w-full max-w-[320px] leading-1.5 p-4 bg-primary rounded-e-2xl rounded-es-2xl">
									<div className="flex items-center space-x-1.5 rtl:space-x-reverse">
										<span
											className={`text-sm font-semibold text-heading`}
											style={{ color: randomColor }}
										>
											{msg.username}
										</span>
										<span className="text-sm text-body">{msgHourMin}</span>
									</div>
									<p className="text-sm py-2.5 text-body">{msg.content}</p>
								</div>
							</div>
						);
					}}
				/>
			</div>
		</div>
	);
}

export default ChatRoom;
