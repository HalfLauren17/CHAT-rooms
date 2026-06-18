//Componentes
import { Virtuoso } from "react-virtuoso";
import MessageBox from "../MessageBox";
import MessageInput from "../MessageInput";

//helpers
import type { MessageAttributes, userSignature, username } from "../../types/types";
import { env } from "../../types/schemas/envSchema";
import api from "../../services/api";
import { toast } from "sonner";

//hooks
import { useState, useEffect, useCallback, forwardRef, useRef, useMemo } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useChatSocket } from "../../hooks/useChatSocket";
import { useUser } from "../../hooks/useUser";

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
		roomStatus,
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

	//Variaveis de usuario
	const thisUsername = useUser().username;
	const thisUserSignature = roomToken ? roomToken.slice(-20) : "";
	const onlineUsers = roomStatus?.roomUsers || {};
	const userColorMap: Record<userSignature, username> = {};

	function getUserColor(userSignature: string) {
		if (userColorMap[userSignature]) return userColorMap[userSignature];
		const randomColor =
			"#" +
			Math.floor(Math.random() * 0xffffff)
				.toString(16)
				.padStart(6, "0");
		userColorMap[userSignature] = randomColor;
		return randomColor;
	}

	useEffect(() => {
		Object.keys(userColorMap).forEach((userSignature) => {
			if (!(userSignature in onlineUsers)) delete userColorMap[userSignature];
		});
	}, [onlineUsers]);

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

	const [background, setBackground] = useState({
		type: "image",
		value: "https://www.transparenttextures.com/patterns/cubes.png",
		opacity: 1,
	});

	return (
		<div className="flex flex-col h-screen bg-neutral-800">
			<div className="flex-1 w-full h-full overflow-hidden relative p-2">
				{/*BackGround*/}
				{background.type === "image" ? (
					<div
						className="absolute inset-0 pointer-events-none select-none bg-repeat"
						style={{
							backgroundImage: `url(${background.value})`,
							opacity: background.opacity,
						}}
					/>
				) : (
					<div
						className={`absolute inset-0 pointer-events-none select-none bg-cover bg-center`}
						style={{
							backgroundImage: `url(${background.value})`,
							opacity: background.opacity,
						}}
					/>
				)}
				{/*Virtuoso*/}
				<Virtuoso
					className="h-full w-full relative z-10 bg-transparent"
					data={messages}
					firstItemIndex={firstItemIndex}
					computeItemKey={(_, msg) => msg.id}
					atTopStateChange={(atTop) => {
						if (atTop) {
							const { id, createdAt } = messages[0];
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
					itemContent={(_, msg) => {
						const isMe = thisUserSignature === msg.userSignature;
						const isOnline =
							(isMe || thisUsername !== msg.username) && msg.userSignature in onlineUsers;
						const nameColor = isOnline ? getUserColor(msg.username) : "#9CA3AF";

						return <MessageBox msg={msg} isMe={isMe} nameColor={nameColor} />;
					}}
				/>
			</div>
			<div className="w-full relative z-20 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
				<MessageInput
					onSendMessage={(content) => sendMessage(content)}
					isConnected={isConnected}
				/>
			</div>
		</div>
	);
}

export default ChatRoom;
