# Environment Report

Inspected 2026-12-04, machine used for development.

| Item | Value |
|---|---|
| OS | Windows 11 (build 26200), x64 |
| CPU architecture | AMD64 / x86_64 |
| Node.js | v24.11.1 |
| pnpm | 10.33.0 |
| Rust | 1.100.1 (stable-x86_64-pc-windows-msvc), installed via rustup during this project |
| Cargo | 1.100.1 |
| WebView2 Runtime | 158.0.4370.33 (installed) |
| Visual Studio Build Tools | 2022, VCTools workload with recommended components (installed during this project) |
| Disk space | ~330 GB free on C: |
| Admin rights | UAC-elevated installs require user approval; no persistent admin session assumed |

## Notes

- Rust was not present initially; rustup was installed user-level (`%USERPROFILE%\.cargo`).
- Visual Studio Build Tools was not present initially; installed via winget (`Microsoft.VisualStudio.2022.BuildTools` with `Microsoft.VisualStudio.Workload.VCTools`), requiring one UAC approval.
- The development shell is git-bash (MSYS) on Windows; all build commands are Windows-native.
- WebView2 is preinstalled on this machine. On older Windows 10 installs the WebView2 Runtime may need to be installed separately (see docs/BUILD.md).
