import { envResult } from "./types/schemas/envSchema";
import { BrowserRouter, Routes, Route } from "react-router";

//Pages
import Home from "./components/pages/Home";
import Lobby from "./components/pages/Lobby";
import ChatRoom from "./components/pages/ChatRoom";
import NotFound from "./components/pages/NotFound";

//Layouts
import Navbar from "./components/layouts/Navbar";
import Footer from "./components/layouts/Footer";
import { Toaster } from "sonner";

//Context
import { UserProvider } from "./context/UserContext";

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
		<BrowserRouter>
			<Navbar />
			<Toaster richColors position="bottom-right" />
			<UserProvider>
				<Routes>
					<Route path="/rooms" element={<Lobby />}></Route>
					<Route path="/rooms/:roomId" element={<ChatRoom />}></Route>
					<Route path="/" element={<Home />}></Route>
					<Route path="*" element={<NotFound />}></Route>
				</Routes>
			</UserProvider>
			<Footer />
		</BrowserRouter>
	);
}

export default App;
