# Architecture

## Overview

PDF Merger is a fully local Windows desktop application built with Tauri 2. All PDF processing happens on the user's device. There is no backend server, no database, no authentication, and no network dependency at runtime.

```text
Windows Desktop
└── Tauri Desktop Runtime (Rust)
    ├── Svelte 5 + TypeScript UI (WebView2)
    │   ├── File selection (native dialog + OS drag-and-drop)
    │   ├── File list with reordering
    │   └── Merge controls and status display
    ├── PDF Service (TypeScript, in the webview)
    │   ├── pdf-lib: load / validate / copy pages / merge / save
    │   └── validation.service: signature + encryption checks
    └── Local Filesystem
        ├── Read source PDFs (tauri-plugin-fs)
        └── Write merged PDF (tauri-plugin-fs)
```

## Frontend structure

- `src/routes/+page.svelte`: single application page; wires the Tauri drag-drop event listener, the file picker, and the store actions.
- `src/lib/stores/pdf-state.svelte.ts`: Svelte 5 runes-based state container (`$state`, `$derived`) holding the selected files, processing status, and error/success messages.
- `src/lib/services/pdf.service.ts`: merge engine. Loads each document with `PDFDocument.load`, validates, copies pages with `copyPages` in the user's order, saves with `save()`.
- `src/lib/services/validation.service.ts`: extension check, `%PDF-` signature scan, encryption detection via `PDFDocument.load` with `ignoreEncryption: false`.
- `src/lib/services/file.service.ts`: thin wrappers over `@tauri-apps/plugin-dialog` (open/save) and `@tauri-apps/plugin-fs` (readFile/stat/writeFile).
- `src/lib/components/`: presentational components (dropzone, file list, merge button, status, dialogs, toasts).
- `src/lib/utils/`: file size formatting and centralized error mapping.

## PDF processing flow

1. User picks files (native multi-select dialog) or drags them onto the window (Tauri webview drag-drop event provides native paths).
2. Each path is stat'ed for size and added to the list; duplicates (case/separator-insensitive path comparison) are rejected.
3. On Merge: every file is read into memory, validated (signature + load), then pages are copied in display order into a new `PDFDocument`.
4. A native Save As dialog opens (default `merged-document.pdf`); cancelling aborts gracefully and sources are untouched.
5. The merged bytes are written to the chosen path; success shows the output path with an "Open output folder" action (reveals the file in Explorer).

## Filesystem integration

Tauri capabilities (see `src-tauri/capabilities/default.json`) grant only:

- `dialog:default` for the open/save dialogs.
- `fs:default`, `fs:allow-read-file`, `fs:allow-write-file`, `fs:allow-stat`, scoped to `$HOME/**`, `$DESKTOP/**`, `$DOCUMENT/**`, `$DOWNLOAD/**`.
- `opener:default` for revealing the output file in Explorer.

No shell access, no arbitrary command execution, no unrestricted IPC.

## Tauri IPC boundaries

No custom Rust commands are defined. All functionality uses official Tauri plugins (dialog, fs, opener) through their permission-scoped JavaScript APIs. The Rust layer (`src-tauri`) only initializes the plugins and the window.

## Data flow

```text
paths → stat → [file list UI] → read bytes → validate → copy pages → save dialog → write file → status
```

Source files are never modified; merge output is always a new file chosen via Save As.
