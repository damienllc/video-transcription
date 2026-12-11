import platform
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent
SIDECAR_DIR = (
    BACKEND_DIR.parent
    / "frontend"
    / "trans-script-app"
    / "src-tauri"
    / "binaries"
)


def rust_host_triple() -> str:
    result = subprocess.run(
        ["rustc", "--version", "--verbose"],
        check=True,
        capture_output=True,
        text=True,
    )
    for line in result.stdout.splitlines():
        if line.startswith("host: "):
            return line.removeprefix("host: ")
    raise RuntimeError("Could not determine the Rust host target triple.")


def main() -> None:
    target_triple = rust_host_triple()
    extension = ".exe" if platform.system() == "Windows" else ""

    with tempfile.TemporaryDirectory(prefix="transcription-api-") as build_dir:
        build_path = Path(build_dir)
        subprocess.run(
            [
                sys.executable,
                "-m",
                "PyInstaller",
                "--clean",
                "--noconfirm",
                "--onefile",
                "--name",
                "transcription-api",
                "--distpath",
                str(build_path / "dist"),
                "--workpath",
                str(build_path / "work"),
                "--specpath",
                str(build_path),
                "--hidden-import",
                "app.main",
                "--collect-all",
                "faster_whisper",
                "--collect-all",
                "ctranslate2",
                "--collect-all",
                "imageio_ffmpeg",
                "--collect-all",
                "yt_dlp",
                "--collect-all",
                "uvicorn",
                str(BACKEND_DIR / "run_api.py"),
            ],
            cwd=BACKEND_DIR,
            check=True,
        )

        SIDECAR_DIR.mkdir(parents=True, exist_ok=True)
        shutil.copy2(
            build_path / "dist" / f"transcription-api{extension}",
            SIDECAR_DIR / f"transcription-api-{target_triple}{extension}",
        )


if __name__ == "__main__":
    main()
