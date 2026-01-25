import { envResult } from "./types/schemas/envSchema";

function App() {
	//Validação das variaveis de ambiente
	if (!envResult.success) {
		return (
		  <div className="h-screen flex items-center justify-center bg-red-50 text-red-900">
			<div className="p-4 border border-red-200 rounded">
			  <h1 className="text-xl font-bold">Erro de Configuração</h1>
			  <pre>{JSON.stringify(envResult.error.issues[0].message, null, 2)}</pre>
			</div>
		  </div>
		);
	}
	
	return (
		<>	
		</>
	);
}

export default App;
