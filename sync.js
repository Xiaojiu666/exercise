(function () {
  "use strict";

  function create(options) {
    const meta = options.meta || {};
    let revision = typeof meta.revision === "string" ? meta.revision : null;
    let dirty = meta.dirty === true;
    let hasSavedState = options.hasSavedState;
    let running = false;
    let changedWhileRunning = false;
    let timer;
    let conflictRevision = null;

    function persist() {
      options.persist({ revision, dirty });
      hasSavedState = true;
    }

    async function request(body) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      try {
        const headers = { "X-Lean45-Sync": "1" };
        if (body) headers["Content-Type"] = "application/json";
        if (options.accountId) headers["X-Lean45-Account"] = options.accountId;
        const response = await fetch("api/sync", {
          method: body ? "PUT" : "GET",
          headers,
          body: body && JSON.stringify(body),
          signal: controller.signal,
          mode: "same-origin",
          redirect: "error"
        });
        if (response.status === 401) throw Object.assign(new Error("Login required"), { status: 401 });
        if (response.status === 412 && options.accountId) throw Object.assign(new Error("Account changed"), { status: 412 });
        if ((response.status !== 200 && response.status !== 409) || response.headers.get("X-Lean45-Sync") !== "1") {
          throw new Error("Sync unavailable");
        }
        return { status: response.status, ...(await response.json()) };
      } finally {
        clearTimeout(timeout);
      }
    }

    function defer() {
      clearTimeout(timer);
      timer = setTimeout(() => run(), 200);
    }

    function changed(tryNow = true) {
      dirty = true;
      persist();
      if (!tryNow) return;
      if (running) changedWhileRunning = true;
      options.report("pending");
      defer();
    }

    async function run(choice) {
      if (running) return;
      running = true;
      changedWhileRunning = false;
      const expectedConflict = conflictRevision;
      try {
        const remote = await request();
        const local = options.snapshot();
        const same = JSON.stringify(remote.state) === JSON.stringify(local);
        const needsPush = dirty || (!remote.state && (hasSavedState || options.hasRecords()));
        if (choice && (expectedConflict === null || remote.revision !== expectedConflict)) {
          conflictRevision = remote.revision;
          options.report(conflictRevision ? "conflict" : "pending");
          return;
        }
        if (same) {
          if (revision !== remote.revision || dirty || !hasSavedState) {
            revision = remote.revision;
            dirty = false;
            persist();
          }
        } else if (choice === "server" || (remote.state && !dirty && (!hasSavedState || (revision && revision !== remote.revision)))) {
          if (!options.canApply()) {
            options.report(choice ? "conflict" : "deferred");
            return;
          }
          if (choice === "server") options.backup(local);
          options.apply(remote.state);
          revision = remote.revision;
          dirty = false;
          persist();
        } else if (choice === "browser" || (needsPush && (!remote.state || remote.revision === revision))) {
          changedWhileRunning = false;
          const saved = await request({ revision: remote.revision, state: local, keepPrevious: choice === "browser" });
          if (saved.status === 409) {
            conflictRevision = saved.revision;
            options.report("conflict");
            return;
          }
          revision = saved.revision;
          dirty = changedWhileRunning;
          persist();
        } else if (remote.state && remote.revision !== revision) {
          conflictRevision = remote.revision;
          options.report("conflict");
          return;
        }
        conflictRevision = null;
        options.report(dirty ? "pending" : revision ? "synced" : "empty");
      } catch (error) {
        options.report(error.status === 401 ? "signin" : error.status === 412 ? "accountChanged" : "offline");
      } finally {
        running = false;
        if (changedWhileRunning) defer();
      }
    }

    return { changed, run };
  }

  window.LeanSync = { create };
})();
