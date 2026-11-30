import { readFile } from "node:fs/promises";
import path from "node:path";
import { normalizeEmail, openAccountStore } from "../account-store.mjs";

try {
  const [input] = process.argv.slice(2);
  const email = normalizeEmail(input);
  const legacy = process.env.LEAN45_SYNC_FILE;
  if (!email || !legacy || !path.isAbsolute(legacy)) {
    throw new Error("Usage: set LEAN45_SYNC_FILE to the absolute legacy JSON path, then supply the owner's email");
  }
  const record = JSON.parse(await readFile(legacy, "utf8"));
  const store = openAccountStore(path.join(path.dirname(legacy), ".lean45-accounts.sqlite"));
  try {
    console.log("Legacy snapshot:", store.importLegacy(email, record));
  } finally {
    store.close();
  }
} catch (error) {
  console.error("Import stopped:", error.message);
  process.exitCode = 1;
}
