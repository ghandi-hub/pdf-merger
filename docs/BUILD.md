# Build

## Windows build prerequisites

- Windows 10/11 x64
- Rust stable (`x86_64-pc-windows-msvc`)
- Visual Studio Build Tools 2022 with the VCTools workload (MSVC)
- pnpm 10+
- WebView2 Runtime (preinstalled on Windows 11; on Windows 10 it is usually installed via Edge updates, otherwise download the Evergreen Runtime from Microsoft)

## Build commands

```powershell
pnpm tauri build
```

This runs the frontend production build (Vite), compiles the Rust release binary, and produces installers.

## Installer generation

Artifacts land in `src-tauri/target/release/bundle/`:

- `msi/PDF Merger_<version>_x64_en-US.msi` (WiX installer)
- `nsis/PDF Merger_<version>_x64-setup.exe` (NSIS installer)

Both are offline installers: no download, account, or license activation is required at install or run time.

## Portable build

The NSIS "portable" target, when enabled in `tauri.conf.json` (`bundle.targets: ["nsis"]` with `"nsis": {"installMode": "portable"}`), produces a standalone `.exe`. The application still requires the WebView2 Runtime on the target machine (preinstalled on Windows 11 and most updated Windows 10 systems). It has no other external runtime dependency: no Node.js, no Rust, no development server.

## Distribution

Copy the `.msi` or `-setup.exe` to the target machine and run it. The app installs per-user or per-machine depending on the installer chosen, works fully offline after installation, and requires no account.
