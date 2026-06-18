import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type {
	ChatMessage,
	IsTypingMessage,
	MessageAttributes,
	RoomStatus,
	WSMessage,
} from "../types/types";

export function useChatSocket(socketUrl: string) {
	const ws = useRef<WebSocket | null>(null);
	const [isConnected, setIsConnected] = useState(false);
	const [sessionExpired, setSessionExpired] = useState(false);
	const [lobbyStatus, setLobbyStatus] = useState<RoomStatus[]>([]);
	const [roomStatus, setRoomStatus] = useState<RoomStatus>();
	const [messages, setMessages] = useState<MessageAttributes[]>([]);
	const [typingUsers, setTypingUsers] = useState<string[]>([]);
	const navigate = useNavigate();

	function waitForSocket(socket: WebSocket): Promise<void> {
		return new Promise((resolve, reject) => {
			const maxAttempts = 10;
			let attempts = 0;

			const interval = setInterval(() => {
				if (socket.readyState === WebSocket.OPEN) {
					clearInterval(interval);
					resolve();
				} else if (attempts > maxAttempts) {
					clearInterval(interval);
					reject(new Error("Socket não abriu a tempo."));
				}
				attempts++;
			}, 100);
		});
	}

	const joinRoom = useCallback(async (token: string) => {
		setMessages([]);

		if (!ws.current) return;

		try {
			if (ws.current.readyState !== WebSocket.OPEN) {
				await waitForSocket(ws.current);
			}

			ws.current.send(
				JSON.stringify({
					type: "joinRoom",
					token,
				})
			);
		} catch (error) {
			console.error(error);
		}
	}, []);

	const sendMessage = useCallback((content?: string, fileUrl?: string) => {
		if (ws.current?.readyState !== WebSocket.OPEN) {
			console.warn("Conexão fechada para mensagens.");
			return;
		}

		//Chat message validations
		if (!content?.trim() && !fileUrl) return;

		let type: "text" | "image" | "gif" = "text";

		if (fileUrl) {
			if (fileUrl.toLowerCase().endsWith(".gif")) type = "gif";
			else type = "image";
		}

		const messageObj: ChatMessage = {
			type: "chatMessage",
			payload: {
				content: content?.trim() || null,
				fileUrl: fileUrl || null,
				type,
			},
		};

		ws.current.send(JSON.stringify(messageObj));
	}, []);

	const userTyping = useCallback((isTyping: boolean) => {
		if (ws.current?.readyState !== WebSocket.OPEN) return;
		const typingObj: IsTypingMessage = {
			type: "userTyping",
			payload: {
				isTyping,
			},
		};

		ws.current.send(JSON.stringify(typingObj));
	}, []);

	const addMessageHistory = useCallback((oldMessages: MessageAttributes[]) => {
		setMessages((prev) => {
			const allMessages = [...oldMessages, ...prev];
			return Array.from(new Map(allMessages.map((m) => [m.id, m])).values());
		});
	}, []);

	useEffect(() => {
		let reconnectTimer: ReturnType<typeof setTimeout>;
		let isMounted = true;

		function buildSocket() {
			if (ws.current?.readyState === WebSocket.OPEN) return;

			const socket = new WebSocket(socketUrl);
			ws.current = socket;

			socket.onopen = () => {
				if (isMounted) {
					setIsConnected(true);
					setSessionExpired(false);
				}
			};

			socket.onclose = (closeEvt) => {
				if (!isMounted) return;
				setIsConnected(false);

				if (closeEvt.code === 4001) {
					toast.warning("Sessão expirada.");
					setSessionExpired(true);
				} else {
					reconnectTimer = setTimeout(() => {
						buildSocket();
					}, 3000);
				}
			};

			socket.onerror = (err) => {
				console.log(err);
				setIsConnected(false);
			};

			socket.onmessage = (event: MessageEvent) => {
				try {
					const data = JSON.parse(event.data) as WSMessage;

					switch (data.type) {
						case "updateLobby":
							setLobbyStatus(data.payload);
							break;
						case "updateRoom":
							setRoomStatus(data.payload);
							break;
						case "joinRoom":
							break;
						case "chatMessage":
							break;
						case "userTypingResponse":
							const { username, isTyping } = data.payload;
							setTypingUsers((prevUsers) => {
								if (isTyping) {
									if (!prevUsers.includes(username)) return [...prevUsers, username];
									return prevUsers;
								} else return prevUsers.filter((user) => user !== username);
							});
							break;
						case "ping":
							break;
						case "newMessage":
							setMessages((prevMessages) => [...prevMessages, data.message]);
							break;
						case "success":
							toast.success(data.message);
							break;
						case "error":
							toast.error(data.message);
							if (data.code === 401) {
								navigate("/");
							}
							break;
						default:
							console.log("Evento desconhecido", data);
					}
				} catch (err) {
					console.error("Erro ao processar mensagem", err);
				}
			};
		}

		buildSocket();

		return () => {
			isMounted = false;
			clearTimeout(reconnectTimer);
			if (ws.current) {
				ws.current.onclose = null;

				if (ws.current.readyState === WebSocket.OPEN) {
					ws.current.close();
				} else if (ws.current.readyState === WebSocket.CONNECTING) {
					ws.current.onopen = () => {
						ws.current?.close();
					};
				}
			}
		};
	}, [socketUrl, navigate]);

	return {
		isConnected,
		lobbyStatus,
		roomStatus,
		messages,
		typingUsers,
		sessionExpired,
		joinRoom,
		sendMessage,
		userTyping,
		addMessageHistory,
	};
}
