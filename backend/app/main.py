from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .core import setup_logger
from .models import TranscriptionAnswer, TranscriptionRequest
from .services import Downloader, Transcriber

setup_logger()

app = FastAPI(
    title="Trans-Script API",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "tauri://localhost",
        "http://tauri.localhost",
    ],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

@app.get("/")
def welcome():
    return {"message": "Welcome to the Trans-Script API !"}

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/transcription", response_model=TranscriptionAnswer)
def transcription(request: TranscriptionRequest):
    path = Downloader().download_audio(url=request.url)

    try:
        result = Transcriber().transcribe(audio_path=path, language=request.language)
        return result
    finally:
        path.unlink(missing_ok=True)
