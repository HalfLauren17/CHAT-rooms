import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { type RoomStatus } from "../types/types";

export function useChatSocket(socketUrl: string) {
	const [isConnected, setIsConnected] = useState(false);
	const [lobbyStatus, setLobbyStatus] = useState<RoomStatus[]>([]);
    const navigate = useNavigate();

	const ws = useRef<WebSocket | null>(null);

	useEffect(() => {
		const socket = new WebSocket(socketUrl);
		ws.current = socket;

		socket.onopen = () => setIsConnected(true);
		
        socket.onclose = () => setIsConnected(false);
        
        socket.onerror = (err) => {
            console.log(err);
            setIsConnected(false);
        } 
        
        socket.onmessage = (event: MessageEvent) => {
            try{
                const data = JSON.parse(event.data);

                switch(data.type){
                    case "updateLobby":
                        setLobbyStatus(data.payload);
                        break;
                    case "success":
                        toast.success(data.message);
                        break;
                    case "error":
                        toast.error(data.message);
                        if(data.code === 401){
                            navigate("/");
                        }
                        break;
                    default:
                        console.log("Evento desconhecido", data)
                }
            }catch(err){
                console.error("Erro ao processar mensagem", err);
            }
        }

	}, [socketUrl]);

    return {isConnected, lobbyStatus}
}
