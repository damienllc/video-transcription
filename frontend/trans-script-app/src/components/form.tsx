import React from "react";
import Loader from "./loader";

interface FormState {
	value: string;
	isLoading: boolean;
}

class Form extends React.Component<{}, FormState> {
	private loadingTimer?: ReturnType<typeof setTimeout>;

	constructor(props: {}) {
		super(props);
		this.state = { value: "", isLoading: false };

		this.handleChange = this.handleChange.bind(this);
		this.handleSubmit = this.handleSubmit.bind(this);
	}

	componentWillUnmount() {
		if (this.loadingTimer !== undefined) {
			clearTimeout(this.loadingTimer);
		}
	}

	handleChange(event: React.ChangeEvent<HTMLInputElement>) {
		this.setState({ value: event.target.value });
	}

	handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		this.setState({ isLoading: true });
		this.loadingTimer = setTimeout(() => {
			this.setState({ isLoading: false });
		}, 1500);
	}

	const response = await fetch("http://localhost:8000/transcription", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ url: this.state.value, language: "en" }),
	});

	render() {
		return (
			<form onSubmit={this.handleSubmit}>
				<div>
					<input
						type="text"
						placeholder="Enter video URL"
						value={this.state.value}
						onChange={this.handleChange}
						disabled={this.state.isLoading}
						className="text-base p-1 3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
					/>
					<input
						type="submit"
						value="Transcribe"
						disabled={this.state.isLoading}
						className="font-bold ml-6 p-1 rounded-md bg-blue-500 text-white hover:bg-blue-600"
					/>
				</div>
				{this.state.isLoading && (
					<div role="status" aria-live="polite">
						<Loader toDisplay={this.state.isLoading} />
					</div>
				)}
			</form>
		);
	}
}

export default Form;
