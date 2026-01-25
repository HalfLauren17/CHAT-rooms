import { Link } from "react-router-dom";
import Logo from "../../assets/images/logo.png";

export default function Navbar() {
	return (
		<nav className="border-b-3 border-b-primary-shadow flex justify-between px-6 py-2 bg-primary text-secondary">
			<Link to="/">
				<div className="flex items-center">
					<img className="mr-1.5 w-10" src={Logo} alt="logo" />
					<h1 className="text-xl font-bold text-shadow-md text-shadow-primary-shadow">ChatRooms</h1>
				</div>
			</Link>
			<ul className="flex items-center list-none text-sm gap-3">
				<li className="cursor-pointer font-bold rounded-lg px-3 py-2  transition duration-200 hover:bg-primary-shadow hover:text-white">
					<Link to="/"> Home </Link>
				</li>
			</ul>
		</nav>
	);
}
