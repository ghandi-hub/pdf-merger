/** Format a byte count as a human readable size, e.g. 2.4 MB. */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex++;
  }
  if (unitIndex === 0) return `${Math.round(value)} B`;
  return `${value.toFixed(1)} ${units[unitIndex]}`;
}
