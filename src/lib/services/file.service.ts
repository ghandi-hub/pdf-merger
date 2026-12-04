import { open, save } from "@tauri-apps/plugin-dialog";
import { readFile, stat, writeFile } from "@tauri-apps/plugin-fs";

const PDF_FILTER = {
  name: "PDF documents",
  extensions: ["pdf"],
};

/** Open the native multi-select file picker. Returns absolute paths or null when cancelled. */
export async function pickPdfFiles(): Promise<string[] | null> {
  const selection = await open({
    multiple: true,
    directory: false,
    filters: [PDF_FILTER],
    title: "Select PDF documents",
  });
  if (!selection) return null;
  return Array.isArray(selection) ? selection : [selection];
}

/** Open the native Save As dialog. Returns the target path or null when cancelled. */
export async function pickSavePath(): Promise<string | null> {
  const target = await save({
    defaultPath: "merged-document.pdf",
    filters: [PDF_FILTER],
    title: "Save merged PDF",
  });
  return target ?? null;
}

/** Read a file's full contents. */
export async function readPdfFile(path: string): Promise<Uint8Array> {
  return readFile(path);
}

/** Get file size in bytes. */
export async function getFileSize(path: string): Promise<number> {
  const info = await stat(path);
  return info.size;
}

/** Write merged bytes to the chosen destination. */
export async function writePdfFile(path: string, bytes: Uint8Array): Promise<void> {
  await writeFile(path, bytes);
}
