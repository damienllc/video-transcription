## Video Transcription

### 📝 Presentation

This project's purpose is to get a personnal tool, free access, to extract script and translation from a video/audio (YouTube, Dailymotion, ...).\
This application will be installable on your own computer.

### 🧰 Tech point

* **Language:** Python
* **Packages:**
   * *to define*
* ...

### ⚙️ Setup the project

* **Create your Python virtual environment:** 
```sh
cd backend/
python -m venv .venv
```

* **Launch the venv:** 
```sh
cd backend/
source .venv/bin/activate
```
> 💡 *To quit the venv, you just need to execute:* `deactivate`

* **Install dependences:**:
```sh
pip install -e .
pip install -e ".[dev]"
```

* **Launch in local:**
```sh
# To execute in your venv
python run_api.py
```

* **Launch the frontend** (in another terminal):
```sh
cd frontend/trans-script-app
npm install
npm run tauri dev
```
Activate the backend virtual environment before starting the desktop app. In
development, the app runs `backend/run_api.py` directly, so no packaged sidecar
is needed. It displays the returned transcript and timestamped segments; no
hosted API is used. For a web-only development session, start the API manually
from `backend/` with `python run_api.py`.

* **Build an installable desktop application:**
```sh
cd backend
pip install -e ".[packaging]"
cd ../frontend/trans-script-app
npm run tauri:build
```
This builds the API into a platform-specific sidecar and packages it with the app.
The sidecar is included only in production builds; the development command does
not require it. It includes FFmpeg; the Whisper model is downloaded on first use.

* **Test the API:**
  * Go on [http://localhost:8000/](http://localhost:8000/)
  * You may see a page with only message : `{"message":"Welcome to the Trans-Script API !"}`
  * Go to the [http://localhost:8000/docs](http://localhost:8000/docs) route, and you access 

### 🖥️ Install the application   
