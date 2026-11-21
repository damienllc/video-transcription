import appLogo from "./assets/logo.svg";
import "./App.css";
import Form from "./components/form";

function App() {
	return (
		<>
			<section id="center">
				<img src={appLogo} alt="App logo" className="size-12" />
				<div>
					<h1 className="text-4xl font-bold mb-4">Welcome to TransScript !</h1>
					<p className="text-lg text-gray-700">
						Software to transcript your videos !
					</p>
				</div>
				<Form />
			</section>
		</>
	);
}

export default App;
