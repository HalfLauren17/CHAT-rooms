import { type MessageAttributes } from "../types/types";
import MessageMedia from "./layouts/MessageMedia";

interface MessageBoxProps {
	msg: MessageAttributes;
	isMe: boolean;
	nameColor: string;
}

function MessageBox({ msg, isMe, nameColor }: MessageBoxProps) {
	const msgHourMin = `${new Date(msg.createdAt!).getHours()}:${new Date(msg.createdAt!)
		.getMinutes()
		.toString()
		.padStart(2, "0")}`;
	return (
		<div
			className={`flex w-full ${
				isMe ? "justify-end" : "justify-start"
			} mb-4`}
		>
			<div
				className={`flex flex-col w-fit max-w-[85%] sm:max-w-md leading-1.5 border-2 border-black overflow-hidden ${
					isMe
						? "bg-blue-100 rounded-s-3xl rounded-se-3xl"
						: "bg-primary rounded-e-3xl rounded-es-3xl"
				}`}
			>
				{/*Cabeçalho*/}
				<div
					className={`flex items-center space-x-1.5 rtl:space-x-reverse px-4 pt-2.5 ${
						msg.fileUrl && "pb-2"
					}`}
				>
					{!isMe && (
						<span
							className={`text-sm font-semibold text-heading`}
							style={{ color: nameColor }}
						>
							{msg.username}
						</span>
					)}
					<time className="text-sm text-body">{msgHourMin}</time>
				</div>

				{/*Imagem|gif*/}
				{msg.fileUrl && (
					<MessageMedia src={msg.fileUrl} alt={`Mídia enviada por ${msg.username}`} />
				)}

				{/*Texto*/}
				{msg.content && (
					<p
						className={`text-sm p-0.5 text-body wrap-break-words px-4 ${
							msg.fileUrl ? "pt-2 pb-4" : "pb-4"
						}`}
					>
						{msg.content}
					</p>
				)}
			</div>
		</div>
	);
}

export default MessageBox;
