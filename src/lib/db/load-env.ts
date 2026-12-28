import fs from "node:fs";
import path from "node:path";

function stripWrappingQuotes(value: string): string {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

/**
 * Loads environment variables from `.env.local` and `.env` in `baseDir`
 * for standalone CLI scripts (e.g. `npm run admin:create`, `npm run seed`)
 * without overwriting variables already set in `process.env`.
 * Never logs or prints variable values.
 */
export function loadLocalEnv(baseDir = process.cwd()): string[] {
  const loadedFiles: string[] = [];
  const candidates = [".env.local", ".env"];

  for (const filename of candidates) {
    const filePath = path.join(baseDir, filename);
    if (!fs.existsSync(filePath)) continue;

    const raw = fs.readFileSync(filePath, "utf8");
    const lines = raw.split(/\r?\n/);

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;

      const normalized = trimmed.startsWith("export ")
        ? trimmed.slice("export ".length).trim()
        : trimmed;
      const eqIndex = normalized.indexOf("=");
      if (eqIndex <= 0) continue;

      const key = normalized.slice(0, eqIndex).trim();
      const rawValue = normalized.slice(eqIndex + 1).trim();
      if (!key) continue;

      if (process.env[key] === undefined) {
        process.env[key] = stripWrappingQuotes(rawValue);
      }
    }

    loadedFiles.push(filename);
  }

  return loadedFiles;
}
