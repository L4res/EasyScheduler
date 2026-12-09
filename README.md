# Easy Scheduler

A native Windows application built in Rust, distributed as a single small executable with no installer and no external runtime files. It schedules 4 Windows actions via a timer: Shut down, Restart, Sleep, and Lock.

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
