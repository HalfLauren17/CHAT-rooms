import {useState, type FormEvent, type KeyboardEvent} from "react";

interface MessageInputProps {
    onSendMessage: (text: string) => void;
    isConnected: boolean;
    //onTyping: (isTyping: boolean) => void;
}

function MessageInput({onSendMessage, isConnected}: MessageInputProps){
    const [text, setText] = useState("");

    function handleSubmit(e?: FormEvent){
        e?.preventDefault();

        const trimmedText = text.trim();
        if(!(trimmedText && isConnected))
            return;
        onSendMessage(trimmedText);
        setText("");
    }

    function handleKeyDown(e: KeyboardEvent<HTMLInputElement>){
        if(e.key === "Enter" && !e.shiftKey){
            e.preventDefault();
            handleSubmit();
        }
    }

    return(
        <form 
			onSubmit={handleSubmit}
			className="w-full bg-white/90 backdrop-blur-sm border-t border-neutral-300 p-3 flex items-center gap-2"
		>
			<div className="flex-1 relative">
				<input
					type="text"
					value={text}
					onChange={(e) => setText(e.target.value)}
					onKeyDown={handleKeyDown}
					disabled={!isConnected}
					placeholder={isConnected ? "Digite uma mensagem" : "Reconectando..."}
					className="w-full bg-neutral-100 text-neutral-800 placeholder-neutral-500 rounded-full px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-400 transition-all disabled:opacity-50"
					autoComplete="off"
				/>
				
			</div>

			<button
				type="submit"
				disabled={!text.trim() || !isConnected}
				className="bg-blue-500 text-white rounded-full p-2.5 h-10 w-10 flex items-center justify-center hover:bg-blue-600 focus:ring-2 focus:ring-blue-400 disabled:bg-neutral-300 disabled:cursor-not-allowed transition-colors"
				aria-label="Enviar mensagem"
			>
				<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 ml-1">
					<path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.404z" />
				</svg>
			</button>
		</form>
    );
}

export default MessageInput;