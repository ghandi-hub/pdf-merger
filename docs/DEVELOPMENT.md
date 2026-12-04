# Development

## Prerequisites

- Windows 10/11 x64
- Node.js 20+ and pnpm 10+
- Rust (stable, `x86_64-pc-windows-msvc` target)
- Visual Studio Build Tools 2022 with the "Desktop development with C++" workload (MSVC linker)
- WebView2 Runtime (preinstalled on Windows 11)

## Setup

```powershell
pnpm install
```

## Development commands

```powershell
# Run the desktop app in dev mode (starts Vite + Tauri)
pnpm tauri dev

# Type checking + Svelte diagnostics
pnpm check

# Frontend production build only
pnpm build

# Unit + integration tests (Vitest)
pnpm test

# Production desktop build (installer)
pnpm tauri build
```

## Conventions

- Svelte 5 runes (`$state`, `$derived`) instead of legacy stores.
- Strict TypeScript; services are plain modules, no classes.
- UI text in English; all assets bundled locally (no CDNs).
- Filesystem access only through `src/lib/services/file.service.ts`.
- Errors are normalized through `toAppError()` before display.
