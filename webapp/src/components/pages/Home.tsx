import { useState, type FormEvent } from "react";
import { useUser } from "../../hooks/useUser";
import { useNavigate } from "react-router-dom";

function Home() {
	const { username, setUsername } = useUser();
	const [inputValue, setInputValue] = useState(username || "");
	const navigate = useNavigate();

	function handleSubmit(e: FormEvent) {
		e.preventDefault();
		if (inputValue.trim() === "") {
			setUsername(`Guest${Math.floor(Math.random() * 9999)}`);
		} else {
			setUsername(inputValue);
		}
		navigate("rooms");
	}

	return (
		<div className="min-h-screen bg-light-gray p-4 md:p-8">
			<div className="max-w-6xl mx-auto space-y-8">
				<div className="flex flex-col justify-between items-center gap-12">
					<h1 className="text-3xl my-10 font-bold text-primary">Começe a conversar</h1>
					<div className="flex items-center">
						<form
							onSubmit={handleSubmit}
							className="p-6 border-2 flex flex-col items-center gap-8 md:gap-10 text-xl md:text-2xl bg-cyan-50/20 shadow-md shadow-neutral-600/20 border-secondary rounded-xl lg:p-10"
						>
							<label
								className="font-bold bg-linear-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent text-4xl lg:text-5xl"
								htmlFor="username"
							>
								Escolha seu Nick
							</label>
							<input
								type="text"
								maxLength={30}
								id="username"
								onChange={(e) => setInputValue(e.target.value)}
								placeholder="Digite seu Nick..."
								value={inputValue}
								className="border border-gray-700 rounded-lg p-4 box-border text-center"
							/>
							<input
								type="submit"
								value="Encontrar Salas"
								className="bg-primary rounded-lg text-light-gray font-bold p-4 hover:cursor-pointer hover:bg-primary-shadow ease-in-out transition duration-300"
							/>
						</form>
					</div>
				</div>
			</div>
		</div>
	);
}

export default Home;
