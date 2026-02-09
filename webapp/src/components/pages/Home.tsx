import { useState, type FormEvent } from "react";
import { useUser } from "../../hooks/useUser";
import { useNavigate } from "react-router-dom";

function Home() {
	const [inputValue, setInputValue] = useState("");
	const { setUsername } = useUser();
	const navigate = useNavigate();

	function handleSubmit(e: FormEvent) {
		e.preventDefault();
		if (inputValue.trim() === ""){
			setUsername(`Guest${Math.floor(Math.random() * 9999)}`)
		}else{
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
							className="p-6 border-4 flex flex-col items-center gap-8 md:gap-10 text-xl md:text-2xl border-secondary rounded lg:p-10"
						>
							<label
								className="font-bold text-4xl text-primary lg:text-5xl"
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
