import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const files = ["data.js", "guide-library.js", "starter.js", "workout-board.js", "app.js"];
const scripts = await Promise.all(files.map(async (file) => new vm.Script(
  await readFile(new URL("../" + file, import.meta.url), "utf8"), { filename: file }
)));

async function runApp(storage = new Map()) {
  class TestDate extends Date {
    constructor(...args) { super(...(args.length ? args : [2026, 10, 30, 12])); }
  }
  function surface() {
    const listeners = new Map();
    return {
      listeners, addEventListener: (name, listener) => listeners.set(name, listener),
      matches: () => false, closest: () => null, focus: () => {},
      querySelector: () => null, querySelectorAll: () => [],
      setAttribute: () => {}, classList: { add() {}, remove() {} }
    };
  }
  const nodes = new Map();
  const dialog = surface();
  dialog.showModal = () => {};
  dialog.close = () => dialog.listeners.get("close")();
  const dialogRoot = surface();
  dialogRoot.querySelector = (selector) => selector === "dialog" ? dialog : null;
  const document = {
    ...surface(), body: surface(),
    createElement: () => surface(),
    getElementById(id) {
      if (id === "modal-root") return dialogRoot;
      if (!nodes.has(id)) nodes.set(id, surface());
      return nodes.get(id);
    }
  };
  document.getElementById("toast-root").appendChild = () => {};
  const window = {
    ...surface(), location: { protocol: "file:", hash: "", hostname: "" },
    localStorage: { getItem: (key) => storage.get(key), setItem: (key, value) => storage.set(key, value) },
    requestAnimationFrame: (callback) => callback(),
    scrollTo() {}, setTimeout() {}
  };
  const context = vm.createContext({ document, window, Date: TestDate });
  scripts.forEach((script) => script.runInContext(context));
  await Promise.resolve();
  return {
    board: window.LeanBoard, guides: window.LEAN_STARTER.guides,
    node: document.getElementById, state: () => JSON.parse(storage.get("lean45.state.v1")),
    click(action, dataset = {}) {
      const target = { dataset, getAttribute: () => action };
      document.listeners.get("click")({ target: { closest: () => target } });
    },
    change(target) { document.listeners.get("change")({ target }); },
    query(value) { document.listeners.get("input")({ target: { id: "board-search", value, closest: () => null } }); },
    drag(slug, date, before) {
      const app = document.getElementById("app");
      const drop = { dataset: { boardDay: date } };
      const dataTransfer = { setData() {} };
      app.listeners.get("dragstart")({ dataTransfer, target: { closest: (selector) =>
        selector.startsWith("[data-board-pick]") ? { dataset: { boardPick: slug } } : null } });
      app.listeners.get("drop")({ preventDefault() {}, clientY: 10, target: {
        closest: (selector) => selector === "[data-board-day]" ? drop : before == null ? null :
          { dataset: { boardRow: String(before) }, getBoundingClientRect: () => ({ top: 5, height: 30 }) }
      } });
    },
    route(hash) {
      window.location.hash = hash;
      window.listeners.get("hashchange")();
    }
  };
}

test("the weekly board targets dates, persists focus and doses, and only records checked workouts", async () => {
  const storage = new Map();
  const app = await runApp(storage);
  const monday = "2026-11-30", sunday = "2026-12-06";
  const workouts = () => app.state().workouts;
  const on = (date) => workouts().find((workout) => workout.date === date);
  assert.match(app.node("app").innerHTML, /本周计划.*周一.*周日.*动作卡片/);
  assert.equal((app.node("app").innerHTML.match(/data-board-day=/g) || []).length, 7);
  assert.equal((app.node("workspace-nav").innerHTML.match(/data-nav=/g) || []).length, 3);
  app.click("board-filter", { group: "臀腿" });
  assert.match(app.node("board-catalog").innerHTML, /高脚杯深蹲/);
  assert.doesNotMatch(app.node("board-catalog").innerHTML, /哑铃地板卧推/);
  app.click("board-filter", { group: "" });
  app.query("飞鸟");
  assert.match(app.node("board-catalog").innerHTML, /地板哑铃飞鸟/);
  app.change({
    matches: (selector) => selector === "[data-board-focus]", dataset: { date: sunday }, value: " 胸和手臂 "
  });
  assert.equal(on(sunday).boardFocus, "胸和手臂");
  assert.equal(app.board.hasWorkout(on(sunday)), false);
  app.click("board-add", { id: "floorFly" });
  assert.match(app.node("modal-root").innerHTML, /安排日期.*周一.*周日/);
  app.click("board-place", { date: monday });
  app.drag("floorFly", monday);
  assert.equal(on(monday).exercises.length, 1);
  assert.match(app.node("board-drop-" + monday).innerHTML, /地板哑铃飞鸟/);
  app.drag("floorFly", sunday);
  app.drag("standingCurl", monday, 0);
  assert.equal(on(monday).exercises[0].name, "站姿哑铃弯举");
  app.click("board-up", { date: monday, index: "1" });
  assert.equal(on(monday).exercises[0].slug, "floorFly");
  const dose = (date, boardField, value, max) => ({
    matches: (selector) => selector === "[data-board-field]",
    dataset: { date, index: "0", boardField }, value, max, validity: { badInput: false }
  });
  for (const date of [monday, sunday]) {
    app.change(dose(date, "sets", "4", "99"));
    app.change(dose(date, "reps", "15", "999"));
    assert.equal(on(date).totalSets, 4);
    assert.equal(app.board.hasWorkout(on(date)), false);
  }
  assert.match(app.node("board-status-" + monday).innerHTML, /2 项 · 4 组/);
  app.click("board-check", { date: sunday });
  assert.equal(app.board.hasWorkout(on(sunday)), false);
  app.click("board-check", { date: monday });
  assert.equal(app.board.hasWorkout(on(monday)), false);
  app.click("board-remove", { date: monday, index: "1" });
  app.click("board-check", { date: monday });
  assert.equal(app.board.hasWorkout(on(monday)), true);
  app.query("自定义测试动作");
  app.click("board-custom");
  app.click("board-place", { date: sunday });
  assert.equal(on(sunday).exercises.length, 2);
  const fresh = await runApp(storage);
  assert.match(fresh.node("app").innerHTML, /value="胸和手臂".*地板哑铃飞鸟.*value="4".*value="15".*自定义测试动作/);
  fresh.route("#records");
  assert.match(fresh.node("app").innerHTML, /地板哑铃飞鸟.*15 次 × 4 组/);
  assert.doesNotMatch(fresh.node("app").innerHTML, /自定义测试动作/);
  fresh.route("#overview");
  fresh.click("board-previous");
  assert.match(fresh.node("app").innerHTML, /data-board-day="2026-11-23"/);
  fresh.click("board-today");
  assert.match(fresh.node("app").innerHTML, /data-board-day="2026-11-30"/);
  fresh.click("board-next");
  assert.match(fresh.node("app").innerHTML, /data-board-day="2026-12-07"/);
  assert.equal(on(sunday).date, sunday);
});

test("previous structured records keep their identity and are found using aliases", async () => {
  const { board, guides } = await runApp();
  const date = "2026-11-30";
  const existing = { id: "existing", date, duration: null, exercises: [{ name: "地板哑铃卧推", sets: 4, reps: 15 }] };
  const catalog = board.catalog(guides);
  const press = board.search(catalog, "地板哑铃卧推")[0];
  assert.equal(press.slug, "press");
  assert.equal(board.hasExercise(existing.exercises, press), true);
  assert.equal(board.search(catalog, "旋转弯矩")[0].slug, "rotatingCurl");
  assert.equal(board.forDate([existing], date).id, "existing");
  const updated = board.update(existing, existing.exercises, "2026-11-30T15:00:00Z");
  assert.equal(updated.id, "existing");
  assert.equal(updated.sets, 4);
  assert.equal(board.hasWorkout(updated), true);
});
