fn main() {
    println!("cargo:rerun-if-changed=build.rs");
    println!("cargo:rerun-if-changed=assets/easy-scheduler.ico");
    if std::env::var("CARGO_CFG_TARGET_OS").unwrap_or_default() == "windows" {
        let mut res = winresource::WindowsResource::new();
        res.set_icon("assets/easy-scheduler.ico");
        res.set("ProductName", "Easy Scheduler");
        res.set("FileDescription", "Easy Scheduler");
        // For GNU toolchains on Windows where spaces in path cause windres cc1 issues, ignore compilation failure gracefully in non-release or allow fallback
        let _ = res.compile();
    }
}
