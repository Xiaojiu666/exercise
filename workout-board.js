(function () {
  "use strict";

  const extras = [
    ["neutralPress", "对握肩宽卧推", "胸部", "中立握 哑铃 对握卧推"],
    ["floorFly", "地板哑铃飞鸟", "胸部", "哑铃地板飞鸟 仰卧飞鸟 夹胸"],
    ["diamondPress", "哑铃钻石卧推", "胸部", "窄距 挤压 夹胸"],
    ["regularPush", "俯卧撑", "胸部", "标准俯卧撑 push up"],
    ["raiseFly", "哑铃抬臂夹胸", "胸部", "抬臂 夹胸"],
    ["standingCurl", "站姿哑铃弯举", "手臂", "哑铃弯举 站姿 二头"],
    ["dragCurl", "哑铃滑动弯举", "手臂", "滑动 拖拽 弯举 drag curl"],
    ["rotatingCurl", "哑铃旋转弯举", "手臂", "旋转弯矩 旋后 弯举"]
  ];
  const featured = ["press", "regularPush", "floorFly", "standingCurl", "row", "squat"];
  const seconds = new Set(["plank", "sidePlank", "march"]);
  const groups = ["胸部", "背肩", "手臂", "臀腿", "核心", "有氧与恢复"];
  const key = (value) => String(value || "").normalize("NFKC").toLowerCase().replace(/[\s·\-–/／]+/g, "");
  const canonical = (value) => key(value) === "地板哑铃卧推" ? "哑铃地板卧推" : key(value);
  const sameName = (a, b) => canonical(a) === canonical(b);

  function catalog(guides) {
    const category = (slug, guide) => {
      if (guide.group === "下肢") return "臀腿";
      if (guide.group === "核心") return "核心";
      if (["有氧恢复", "热身", "放松"].includes(guide.group)) return "有氧与恢复";
      if (guide.muscles?.includes("chest") || slug === "kneePush") return "胸部";
      if (["grip", "hammerCurl"].includes(slug)) return "手臂";
      return "背肩";
    };
    const items = Object.entries(guides).map(([slug, guide]) => ({
      slug, name: guide.name, group: category(slug, guide), guide: slug,
      unit: seconds.has(slug) ? "seconds" : "reps",
      terms: [guide.name, guide.en, guide.group, category(slug, guide), guide.aliases, slug === "press" ? "地板哑铃卧推 练胸" : ""]
    }));
    for (const [slug, name, group, aliases] of extras) items.push({ slug, name, group, unit: "reps", terms: [name, group, aliases] });
    return items;
  }

  function search(items, input, all = false) {
    const words = String(input || "").trim().split(/\s+/).map(key).filter(Boolean);
    if (!words.length) return all ? items : featured.map((slug) => items.find((item) => item.slug === slug)).filter(Boolean);
    return items.filter((item) => words.every((word) => item.terms.some((term) => key(term).includes(word))))
      .sort((a, b) => Number(sameName(b.name, input)) - Number(sameName(a.name, input)));
  }

  function hasExercise(exercises, item) {
    return exercises.some((exercise) => (item.slug && exercise.slug === item.slug) || sameName(exercise.name, item.name));
  }

  function number(value, max) {
    const n = Number(value);
    return Number.isInteger(n) && n > 0 && n <= max ? n : null;
  }

  function logged(exercise) {
    return number(exercise?.sets, 99) !== null && number(exercise?.reps, exercise?.unit === "seconds" ? 7200 : 999) !== null;
  }

  function summary(exercises) {
    return exercises.reduce((total, exercise) => {
      if (logged(exercise)) {
        total.actions += 1;
        total.sets += Number(exercise.sets);
      }
      return total;
    }, { actions: 0, sets: 0 });
  }

  function hasWorkout(workout) {
    return !workout.board || workout.duration > 0 ||
      (workout.boardPlanned !== true && Array.isArray(workout.exercises) && workout.exercises.some(logged));
  }

  function forDate(workouts, date) {
    return workouts.find((workout) => workout.date === date && workout.board) ||
      workouts.find((workout) => workout.date === date && Array.isArray(workout.exercises) && workout.exercises.length) || null;
  }

  function move(list, from, to) {
    if (![from, to].every((index) => Number.isInteger(index) && index >= 0 && index < list.length) || from === to) return false;
    list.splice(to, 0, list.splice(from, 1)[0]);
    return true;
  }

  function update(workout, exercises, now) {
    const counts = summary(exercises);
    return {
      ...workout, board: true, exercises, sets: counts.sets, totalSets: counts.sets,
      completedAt: workout.duration > 0 ? (workout.completedAt || now) :
        counts.sets && workout.boardPlanned !== true ? (workout.completedAt || now) : null
    };
  }

  window.LeanBoard = { groups, catalog, search, sameName, hasExercise, number, logged, summary, hasWorkout, forDate, move, update };
})();
