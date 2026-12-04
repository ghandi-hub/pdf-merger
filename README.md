# PDF Merger

A fast, offline Windows desktop application for merging PDF documents. All processing happens locally on your computer: no uploads, no cloud, no account.

## Features

- Merge any number of PDF files into a single document
- Native Windows file picker with multi-select and PDF filter
- Drag and drop PDF files onto the window
- Reorder documents by dragging; the list order is the merge order
- Remove individual files or clear all (with confirmation)
- Native Save As dialog with `merged-document.pdf` as the default name
- "Open output folder" after a successful merge
- Clear processing states: loading, validating, merging, saving, completed, failed, cancelled
- Understandable error messages for invalid, corrupted, or password-protected PDFs
- 100% offline: no telemetry, no analytics, no network access at runtime

## Technology stack

| Component | Technology |
|---|---|
| Desktop framework | Tauri 2 |
| Frontend | Svelte 5 (runes) + TypeScript |
| Styling | Tailwind CSS 4 |
| PDF engine | pdf-lib |
| Build tooling | Vite |
| Testing | Vitest (unit + integration), pdfjs-dist for text verification |
| Package manager | pnpm |

## Installation

Ready-to-install builds from the latest release build:

| File | Purpose |
|---|---|
| `PDF Merger_0.1.0_x64_en-US.msi` | MSI installer (2.5 MB) |
| `PDF Merger_0.1.0_x64-setup.exe` | NSIS installer (1.7 MB) |
| `pdf-merger.exe` | Portable, no installation required (5.2 MB) |

They are produced by `pnpm tauri build` in `src-tauri/target/release/bundle/` (portable exe in `src-tauri/target/release/`). A copy with this README ships in the `dist/` folder at the project root. See [docs/BUILD.md](docs/BUILD.md).

The application works fully offline after installation. WebView2 Runtime is required (preinstalled on Windows 11 and most updated Windows 10 systems).

## Development setup

Prerequisites: Node.js 20+, pnpm 10+, Rust stable (MSVC target), Visual Studio Build Tools 2022 (C++ workload).

```powershell
pnpm install
pnpm tauri dev
```

See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) for details.

## Build

```powershell
pnpm tauri build
```

Installers are written to `src-tauri/target/release/bundle/`.

## Usage

1. Click the dropzone (or drag PDFs onto the window) to add documents.
2. Drag rows to set the merge order; the numbering shows the final page order.
3. Click **Merge PDF**, choose a name and location in the Save As dialog.
4. Open the output folder from the success message.

## Known limitations

- Password-protected (encrypted) PDFs cannot be merged; the app detects and explains this.
- Extremely large PDFs (hundreds of MB) may block the UI briefly while merging.
- WebView2 Runtime must be present on the target Windows machine.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Development](docs/DEVELOPMENT.md)
- [Build](docs/BUILD.md)
- [Security](docs/SECURITY.md)
- [Testing](docs/TESTING.md)
- [Environment report](docs/ENVIRONMENT_REPORT.md)
