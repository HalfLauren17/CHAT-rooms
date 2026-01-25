function NotFound() {
	return (
		<div className="h-screen flex items-center justify-center text-primary">
			<div className="p-4 border-4 border-secondary rounded lg:p-10">
				<h1 className="font-bold text-2xl mb-2 lg:mb-8 lg:text-6xl">404</h1>
				<pre className=" text-xl lg:text-4xl">Página não encontrada.</pre>
			</div>
		</div>
	);
}

export default NotFound;
