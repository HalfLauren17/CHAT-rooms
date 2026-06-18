interface MessageMediaProps {
	src: string;
	alt: string;
}

function MessageMedia({ src, alt }: MessageMediaProps) {
	return (
		<div className="relative overflow-hidden my-1 min-h-30 max-h-70 mb-2 bg-black/5 cursor-pointer">
			<img
				src={src}
				alt={alt}
				loading="lazy"
				className="w-full h-full object-cover transition-transform hover:scale-105"
			/>
		</div>
	);
}

export default MessageMedia;
