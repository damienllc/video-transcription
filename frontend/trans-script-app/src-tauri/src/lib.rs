use std::{
  io::Error,
  net::{TcpListener, TcpStream},
  path::PathBuf,
  process::{Child, Command, Stdio},
  sync::Mutex,
  thread,
  time::{Duration, Instant},
};

use tauri::{Manager, RunEvent, path::BaseDirectory};

struct ApiProcess {
  child: Mutex<Child>,
  port: u16,
}

#[tauri::command]
fn api_base_url(api: tauri::State<'_, ApiProcess>) -> String {
  format!("http://127.0.0.1:{}", api.port)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }

      let listener = TcpListener::bind("127.0.0.1:0")?;
      let port = listener.local_addr()?.port();
      drop(listener);

      let mut command = if cfg!(debug_assertions) {
        let backend_dir =
          PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../../backend");
        let python = if cfg!(windows) { "python" } else { "python3" };
        let mut command = Command::new(python);
        command
          .current_dir(backend_dir)
          .arg("run_api.py");
        command
      } else {
        let sidecar = app
          .path()
          .resolve("binaries/transcription-api", BaseDirectory::Resource)?;
        Command::new(sidecar)
      };

      let mut child = command
        .arg("--port")
        .arg(port.to_string())
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::inherit())
        .spawn()?;

      let deadline = Instant::now() + Duration::from_secs(30);
      loop {
        if let Some(status) = child.try_wait()? {
          return Err(Error::other(format!(
            "The local transcription API exited with {status}."
          ))
          .into());
        }
        if TcpStream::connect(("127.0.0.1", port)).is_ok() {
          break;
        }
        if Instant::now() >= deadline {
          let _ = child.kill();
          let _ = child.wait();
          return Err(Error::other(
            "The local transcription API did not start in time.",
          )
          .into());
        }
        thread::sleep(Duration::from_millis(100));
      }

      app.manage(ApiProcess {
        child: Mutex::new(child),
        port,
      });

      Ok(())
    })
    .invoke_handler(tauri::generate_handler![api_base_url])
    .build(tauri::generate_context!())
    .expect("error while building tauri application")
    .run(|app, event| {
      if matches!(event, RunEvent::Exit) {
        if let Some(api) = app.try_state::<ApiProcess>() {
          match api.child.lock() {
            Ok(mut child) => {
              match child.try_wait() {
                Ok(None) => {
                  if let Err(error) = child.kill() {
                    log::warn!("Failed to stop the local transcription API: {error}");
                  }
                }
                Ok(Some(_)) => {}
                Err(error) => {
                  log::warn!("Failed to check the local transcription API process: {error}");
                }
              }
              if let Err(error) = child.wait() {
                log::warn!("Failed to wait for the local transcription API: {error}");
              }
            }
            Err(error) => {
              log::warn!("Failed to access the local transcription API process: {error}");
            }
          }
        }
      }
    });
}
