import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";

export const MAX_BYTES = 2 * 1024 * 1024;
export const EMPTY = Object.freeze({ revision: null, state: null });

function isObject(value) {
  return value && typeof value === "object" && !Array.isArray(value);
}

export function validState(state) {
  return isObject(state) && state.version === 1 &&
    isObject(state.profile) && typeof state.profile.planStart === "string" &&
    Array.isArray(state.measurements) && Array.isArray(state.workouts) &&
    isObject(state.learned) && isObject(state.meals) &&
    (state.activeSession === null || isObject(state.activeSession));
}

async function readPayload(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > MAX_BYTES) {
      req.resume();
      return { error: 413 };
    }
    chunks.push(chunk);
  }
  try {
    return { payload: JSON.parse(Buffer.concat(chunks).toString("utf8")) };
  } catch {
    return { error: 400 };
  }
}

async function replaceFile(file, record) {
  const temp = file + "." + randomUUID() + ".tmp";
  try {
    await fs.writeFile(temp, JSON.stringify(record), { mode: 0o600, flag: "wx" });
    await fs.rename(temp, file);
  } finally {
    await fs.rm(temp, { force: true }).catch(() => {});
  }
}

export function createSyncStore(file) {
  let writes = Promise.resolve();

  async function read() {
    try {
      const record = JSON.parse(await fs.readFile(file, "utf8"));
      if (typeof record?.revision !== "string" || !validState(record.state)) {
        throw new Error("Invalid sync file");
      }
      return record;
    } catch (error) {
      if (error.code === "ENOENT") return EMPTY;
      throw error;
    }
  }

  async function write(payload) {
    const current = await read();
    if (JSON.stringify(current.state) === JSON.stringify(payload.state)) {
      return { status: 200, body: { revision: current.revision } };
    }
    if (current.revision !== payload.revision) {
      return { status: 409, body: { revision: current.revision } };
    }
    if (payload.keepPrevious === true && current.revision !== null) {
      await replaceFile(file + ".previous", current);
    }
    const record = { revision: randomUUID(), state: payload.state };
    await replaceFile(file, record);
    return { status: 200, body: { revision: record.revision } };
  }

  return createSyncHandler(read, (_scope, payload) => {
    const result = writes.then(() => write(payload));
    writes = result.catch(() => {});
    return result;
  });
}

export function createSyncHandler(read, write) {
  return async function handleSync(req, scope) {
    if (req.method === "GET") {
      return { status: 200, body: await read(scope) };
    }
    if (req.method !== "PUT") return { status: 405, body: {} };
    if (!/^application\/json(?:;|$)/i.test(req.headers["content-type"] || "")) {
      return { status: 415, body: {} };
    }
    if (Number(req.headers["content-length"]) > MAX_BYTES) {
      req.resume();
      return { status: 413, body: {} };
    }
    const { payload, error } = await readPayload(req);
    if (error) return { status: error, body: {} };
    if (!isObject(payload) || !(payload.revision === null || typeof payload.revision === "string") ||
        !validState(payload.state)) {
      return { status: 400, body: {} };
    }
    return write(scope, payload);
  };
}
