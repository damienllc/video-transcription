import { TailSpin } from "react-loader-spinner";

interface LoaderProps {
	toDisplay: boolean;
}

function Loader({ toDisplay }: LoaderProps) {
	return (
		<div className="m-2 flex flex-row items-center justify-center space-x-2">
			<TailSpin
				visible={toDisplay}
				height="30"
				width="30"
				ariaLabel="comment-loading"
				wrapperStyle={{}}
				wrapperClass="comment-wrapper"
				color="#4f46e5"
			/>
			<p>Transcription in progress...</p>
		</div>
	);
}

export default Loader;
