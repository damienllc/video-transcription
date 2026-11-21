import appLogo from "./assets/logo.svg";

function header() {
	return (
		<>
			<div className="space-between items-center">
				<img src={appLogo} alt="App logo" className="size-12" />
			</div>
		</>
	);
}

export default header;
