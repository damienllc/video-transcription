import { invoke, isTauri } from "@tauri-apps/api/core";
import React from "react";
import Loader from "./loader";

interface TranscriptionSegment {
	start: number;
	end: number;
	text: string;
}

interface TranscriptionResult {
	language: string;
	text: string;
	segments: TranscriptionSegment[];
}

interface FormState {
	value: string;
	isLoading: boolean;
	result: TranscriptionResult | null;
	error: string | null;
}

class Form extends React.Component<Record<string, never>, FormState> {
	constructor(props: Record<string, never>) {
		super(props);
		this.state = { value: "", isLoading: false, result: null, error: null };

		this.handleChange = this.handleChange.bind(this);
		this.handleSubmit = this.handleSubmit.bind(this);
	}

	handleChange(event: React.ChangeEvent<HTMLInputElement>) {
		this.setState({ value: event.target.value, result: null, error: null });
	}

	async handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		this.setState({ isLoading: true, result: null, error: null });

		try {
			const apiBaseUrl = isTauri()
				? await invoke<string>("api_base_url")
				: "http://127.0.0.1:8000";
			const response = await fetch(`${apiBaseUrl}/transcription`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ url: this.state.value, language: "en" }),
			});

			if (!response.ok) {
				const errorBody = (await response.json()) as { detail?: string };
				throw new Error(
					errorBody.detail ?? `API request failed (${response.status})`,
				);
			}

			const result = (await response.json()) as TranscriptionResult;
			this.setState({ result });
		} catch (error) {
			this.setState({
				error:
					error instanceof Error
						? error.message
						: "An unexpected error occurred while transcribing.",
			});
		} finally {
			this.setState({ isLoading: false });
		}
	}

	render() {
		return (
			<form onSubmit={this.handleSubmit}>
				<div>
					<input
						type="text"
						placeholder="Enter video URL"
						value={this.state.value}
						onChange={this.handleChange}
						required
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
				{this.state.error && (
					<p className="mt-4 text-red-600" role="alert">
						{this.state.error}
					</p>
				)}
				{this.state.result && (
					<section className="mt-6 text-left" aria-live="polite">
						<h2 className="text-xl font-bold">Transcription</h2>
						<p className="mt-1 text-sm">
							Language: {this.state.result.language}
						</p>
						<p className="mt-3 whitespace-pre-wrap">{this.state.result.text}</p>
						{this.state.result.segments.length > 0 && (
							<ol className="mt-4 space-y-2">
								{this.state.result.segments.map((segment) => (
									<li key={`${segment.start}-${segment.end}`}>
										<span className="mr-2 text-sm text-gray-500">
											{segment.start.toFixed(2)}–{segment.end.toFixed(2)}
										</span>
										{segment.text}
									</li>
								))}
							</ol>
						)}
					</section>
				)}
			</form>
		);
	}
}

export default Form;
