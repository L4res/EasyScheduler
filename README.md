<p align="center">
  <img src="assets/easy-scheduler-logo.png" alt="Easy Scheduler logo" width="112">
</p>

<h1 align="center">Easy Scheduler</h1>

<p align="center">Simple actions. Perfect timing.</p>

A tiny Windows app, a single small `.exe`, that schedules a **shut down**, **restart**, **sleep** or **lock** after a set number of minutes.

## Usage

1. Pick the time (1 to 1440 minutes) with the stepper, the presets or by typing it.
2. Click an action to schedule it.
3. Click **Cancel Schedule** to abort. Closing the app also cancels it.

## Download

Get the latest `.exe` from the [Releases](https://github.com/L4res/EasyScheduler/releases/latest) page. No installer needed.

> The app is not code-signed, so Windows SmartScreen may warn you on first run.
> It requires the WebView2 Runtime, which is already included in Windows 11 and most Windows 10 installs.

## Build

Requires Rust with the MSVC toolchain.

```
cargo build --release
```

Use `--dry-run` to test without actually running any action; actions are only written to a log file.

## Made with

Rust, `wry` and `tao`.
