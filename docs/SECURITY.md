# Security

## Local processing architecture

All PDF operations execute on the user's device. Source documents are read from local paths, merged in memory, and the result is written to a user-chosen local path. There is:

- No document upload.
- No external API or cloud service.
- No backend server, database, authentication, or telemetry.
- No remote logging, analytics, crash reporting, or automatic update checking.

## Network behavior

The application makes no network connections at runtime. The Content Security Policy in `src-tauri/tauri.conf.json` restricts `connect-src` to the Tauri IPC bridge only (`ipc:` and `http://ipc.localhost`), and `default-src`/`script-src`/`style-src`/`font-src` to `'self'`. No CDN fonts, scripts, or images are loaded.

The only network usage in the entire project is during development/build (package installation via pnpm and Cargo).

## Filesystem access

Access is granted through Tauri's capability system (see `src-tauri/capabilities/default.json`) with minimal permissions:

- `fs:allow-read-file`, `fs:allow-write-file`, `fs:allow-stat`, plus `fs:default`.
- Scope limited to `$HOME/**`, `$DESKTOP/**`, `$DOCUMENT/**`, `$DOWNLOAD/**`.
- `dialog:default` for native open/save dialogs.
- `opener:default` for "Open output folder" (reveals the saved file in Explorer).

No shell access, no arbitrary command execution, no unrestricted IPC commands.

## Source file safety

Source PDFs are opened read-only and never modified or overwritten. Merge output is always written to a new path selected by the user through the native Save As dialog.

## Dependency security

Runtime dependencies are limited to: `@tauri-apps/api`, `@tauri-apps/plugin-dialog`, `@tauri-apps/plugin-fs`, `@tauri-apps/plugin-opener`, `pdf-lib` (pure JavaScript, no native code), plus the Tauri Rust crates. All versions are pinned through `pnpm-lock.yaml` and `Cargo.lock`.

## Known security limitations

- The application does not support encrypted/password-protected PDFs; it detects and reports them without attempting to bypass protection.
- `style-src 'unsafe-inline'` is required by Svelte's runtime style injection.
- No formal security audit has been performed.
- Offline behavior is enforced by code review (no network calls in application code); no automated network-isolation test was executed.
