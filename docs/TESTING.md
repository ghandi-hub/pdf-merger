# Testing

## Test strategy

- **Unit tests** (Vitest): file size formatting, extension checks, duplicate path detection, PDF signature validation, error mapping.
- **Integration tests** (Vitest, real pdf-lib engine): merging two/three PDFs, page count and ordering preservation, multi-page ordering, invalid input handling, empty input, source-file immutability, and text extraction verification with pdfjs-dist.
- **UI tests**: manual verification in the running desktop app (see checklist below).
- **Build tests**: `pnpm check` (TypeScript + Svelte diagnostics), `pnpm build`, `pnpm tauri build`.

## Test commands

```powershell
pnpm test        # all unit + integration tests
pnpm check       # type checking and Svelte diagnostics
pnpm build       # frontend production build
pnpm tauri build # full desktop production build
```

## Test fixtures

Integration tests generate PDF fixtures on the fly with pdf-lib (`tests/integration/fixtures.ts`): single- and multi-page PDFs containing recognizable text ("ALPHA-DOC", "BETA-DOC", "GAMMA-DOC") with distinct page dimensions. Merged output text is extracted with pdfjs-dist and compared page by page.

## Verified test results (2026-12-04)

- `pnpm check`: 0 errors, 0 warnings.
- `pnpm test`: 5 files, 31 tests, all passing.
  - Unit: file-size (6), validation (9), error-handler (7)
  - Integration: merge engine (9), merged text ordering (2)
- `pnpm build`: succeeded (static frontend bundle).

## UI verification checklist (manual)

Verified by launching the app (`pnpm tauri dev`) and exercising the workflow:

- Initial empty state renders.
- Browse files opens the native multi-select PDF picker.
- OS drag-and-drop onto the window adds files; non-PDF drops are skipped with a message.
- Files appear with order number, name, size; numbering updates after remove/reorder.
- Drag-to-reorder reorders the list; order matches merge input.
- Merge button disabled with fewer than two files and while busy.
- Merge produces a valid merged PDF saved via the Save As dialog.
- Clear all asks for confirmation; original files on disk are untouched.
- Invalid/encrypted PDFs show understandable error messages.

## Known untested scenarios

- No automated UI tests (Playwright against a Tauri window requires WebDriver setup; not configured).
- Encrypted PDF handling is covered by unit-level detection logic but not with a real password-protected fixture.
- Very large PDFs (hundreds of MB) were not benchmarked; the merge runs in the webview main thread and may block the UI on extremely large documents.
