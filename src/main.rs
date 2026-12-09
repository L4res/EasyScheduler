#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::Deserialize;
use std::fs::OpenOptions;
use std::io::{Cursor, Write};
use std::os::windows::process::CommandExt;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use tao::event::{Event, WindowEvent};
use tao::event_loop::{ControlFlow, EventLoopBuilder};
use tao::window::{Icon, WindowBuilder};
use tao::platform::windows::WindowBuilderExtWindows;
use wry::WebViewBuilder;

use windows::Win32::System::Power::SetSuspendState;
use windows::Win32::System::Shutdown::LockWorkStation;
use windows::Win32::UI::Shell::ShellExecuteW;
use windows::Win32::UI::WindowsAndMessaging::SW_SHOWNORMAL;
use windows::core::HSTRING;

const REPO_URL: &str = "https://github.com/L4res/EasyScheduler";

fn open_repo_in_browser(dry_run: bool) {
    println!("Opening repo URL (dry_run: {})", dry_run);
    if dry_run {
        log_dry_run("open_repo");
        return;
    }
    unsafe {
        let url_h = HSTRING::from(REPO_URL);
        let _ = ShellExecuteW(
            None,
            &HSTRING::from("open"),
            &url_h,
            None,
            None,
            SW_SHOWNORMAL,
        );
    }
}

#[derive(Deserialize, Debug)]
#[serde(tag = "type")]
enum IpcMessage {
    #[serde(rename = "schedule")]
    Schedule { action: String, seconds: u64 },
    #[serde(rename = "cancel")]
    Cancel,
    #[serde(rename = "execute")]
    Execute { action: String },
    #[serde(rename = "open_repo")]
    OpenRepo,
}

fn load_app_icon() -> Option<Icon> {
    let png_bytes = include_bytes!("../assets/easy-scheduler-logo.png");
    let cursor = Cursor::new(png_bytes.as_slice());
    let decoder = png::Decoder::new(cursor);
    if let Ok(mut reader) = decoder.read_info() {
        if let Some(size) = reader.output_buffer_size() {
            let mut buf = vec![0; size];
            if let Ok(_info) = reader.next_frame(&mut buf) {
                let width = reader.info().width;
                let height = reader.info().height;
                if let Ok(icon) = Icon::from_rgba(buf, width, height) {
                    return Some(icon);
                }
            }
        }
    }
    None
}

fn log_dry_run(action: &str) {
    if let Ok(mut exe_path) = std::env::current_exe() {
        exe_path.pop();
        exe_path.push("easy_scheduler.log");
        if let Ok(mut file) = OpenOptions::new().create(true).append(true).open(exe_path) {
            let timestamp = chrono_lite_format();
            let _ = writeln!(file, "[{}] DRY RUN: Action triggered - {}", timestamp, action);
        }
    }
}

fn chrono_lite_format() -> String {
    use std::time::{SystemTime, UNIX_EPOCH};
    let now = SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_secs();
    let secs_per_day = 86400;
    let day = now / secs_per_day;
    let time_of_day = now % secs_per_day;
    let hour = time_of_day / 3600;
    let minute = (time_of_day % 3600) / 60;
    let second = time_of_day % 60;
    format!("DayEpoch+{} {:02}:{:02}:{:02}", day, hour, minute, second)
}

fn execute_action(action: &str, dry_run: bool) {
    println!("Executing action: {} (dry_run: {})", action, dry_run);
    if dry_run {
        log_dry_run(action);
        return;
    }

    match action {
        "Shut down" => {
            let _ = std::process::Command::new("shutdown.exe")
                .args(["/s", "/t", "0"])
                .creation_flags(0x08000000) // CREATE_NO_WINDOW
                .spawn();
        }
        "Restart" => {
            let _ = std::process::Command::new("shutdown.exe")
                .args(["/r", "/t", "0"])
                .creation_flags(0x08000000) // CREATE_NO_WINDOW
                .spawn();
        }
        "Sleep" => {
            unsafe {
                let _ = SetSuspendState(windows::Win32::Foundation::BOOLEAN(0), windows::Win32::Foundation::BOOLEAN(0), windows::Win32::Foundation::BOOLEAN(0));
            }
        }
        "Lock" => {
            unsafe {
                let _ = LockWorkStation();
            }
        }
        _ => {}
    }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let dry_run = args.iter().any(|arg| arg == "--dry-run");
    if dry_run {
        println!("Easy Scheduler started in DRY RUN mode.");
    }

    let event_loop = EventLoopBuilder::new().build();
    let app_icon = load_app_icon();

    let mut window_builder = WindowBuilder::new()
        .with_title("Easy Scheduler")
        .with_inner_size(tao::dpi::LogicalSize::new(480.0, 720.0))
        .with_resizable(false)
        .with_maximized(false);

    if let Some(ref icon) = app_icon {
        window_builder = window_builder
            .with_window_icon(Some(icon.clone()))
            .with_taskbar_icon(Some(icon.clone()));
    }

    let window = window_builder.build(&event_loop).unwrap();

    let scheduled_action = Arc::new(AtomicBool::new(false));
    let scheduled_action_clone = scheduled_action.clone();

    let html_content = include_str!("../assets/index.html");

    let _webview = WebViewBuilder::new()
        .with_html(html_content)
        .with_navigation_handler(|url| {
            url.starts_with("data:") || url.starts_with("about:")
        })
        .with_new_window_req_handler(|_| {
            false
        })
        .with_ipc_handler(move |request: wry::http::Request<String>| {
            let body = request.body();
            if let Ok(msg) = serde_json::from_str::<IpcMessage>(body) {
                match msg {
                    IpcMessage::Schedule { action: _, seconds: _ } => {
                        scheduled_action_clone.store(true, Ordering::SeqCst);
                        println!("Schedule active.");
                    }
                    IpcMessage::Cancel => {
                        scheduled_action_clone.store(false, Ordering::SeqCst);
                        println!("Schedule canceled.");
                    }
                    IpcMessage::Execute { action } => {
                        scheduled_action_clone.store(false, Ordering::SeqCst);
                        execute_action(&action, dry_run);
                    }
                    IpcMessage::OpenRepo => {
                        open_repo_in_browser(dry_run);
                    }
                }
            }
        })
        .build(&window)
        .unwrap();

    event_loop.run(move |event, _, control_flow| {
        *control_flow = ControlFlow::Wait;

        match event {
            Event::WindowEvent {
                event: WindowEvent::CloseRequested,
                ..
            } => {
                if scheduled_action.load(Ordering::SeqCst) {
                    println!("Closing app with active schedule. Canceling.");
                }
                *control_flow = ControlFlow::Exit;
            }
            _ => {}
        }
    });
}
