# Easy Scheduler

A native Windows application built in Rust, distributed as a single small executable with no installer and no external runtime files. It schedules 4 Windows actions via a timer: Shut down, Restart, Sleep, and Lock.

## Download

Pre-built binaries for Windows (x64) are available on the [GitHub Releases](https://github.com/L4res/EasyScheduler/releases) page.

> **Note on Windows SmartScreen:** Because the executable is not digitally signed with a commercial code-signing certificate, Windows SmartScreen may display a warning ("Windows protected your PC") on first execution. Click **More info** and then **Run anyway** to launch the application.

## Requirements

- Rust (msvc toolchain)
- Node.js (only required if regenerating `assets/index.html` via `tools/build_front.js`)

## Compiling for Production

To compile an optimized release build with maximum size reduction (`opt-level = "z"`, LTO, stripped):

```bash
cargo build --release
```

The resulting executable will be located at `target/release/easy-scheduler.exe`.

## Testing with Dry Run

To test the application safely without actually executing system shut down, restart, sleep, or lock commands, start it with the `--dry-run` flag:

```bash
cargo run -- --dry-run
```

When triggered in dry-run mode, actions will write a log entry into `easy_scheduler.log` located right next to the executable instead of performing the actual OS action.

## Releasing a New Version

To release a new version of Easy Scheduler:

1. Update the version number in `Cargo.toml`.
2. Commit the change:
   ```bash
   git commit -am "Bump version to vX.Y.Z"
   ```
3. Create and push a git tag matching the version (e.g. `v1.0.0`):
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```
   The GitHub Actions release workflow will automatically build the executable, generate checksums, and publish the release.
