/* =========================================================
   LEAN 45 — application
   ========================================================= */
(function () {
  "use strict";

  const DATA = window.LEAN_DATA;
  const STARTER = window.LEAN_STARTER;
  const BOARD = window.LeanBoard;
  const BOARD_ITEMS = BOARD.catalog(STARTER.guides);
  const PLAN = STARTER.plan;
  const DAY_ORDER = DATA.DAY_ORDER;
  const NAV = {
    overview: ["训练周计划", "home", "周计划"],
    training: ["每日训练", "dumbbell", "训练"],
    learn: ["动作教程", "book", "教程"],
    records: ["记录与打卡", "chart", "记录"],
    plan: ["每周计划", "calendar", "计划"],
    nutrition: ["饮食记录", "food", "饮食"]
  };
  const PRIMARY_NAV = ["overview", "learn", "records"];
  const MUSCLE_LABELS = DATA.MUSCLE_LABELS || {};
  const VIDEO_LIBRARY = {
    "哑铃高脚杯深蹲": [
      { title: "哑铃高脚杯蹲 · 专业讲解", bvid: "BV1XG411D7x6", meta: "B站 · 动作讲解" }
    ],
    "高脚杯深蹲": [
      { title: "哑铃高脚杯蹲 · 专业讲解", bvid: "BV1XG411D7x6", meta: "B站 · 动作讲解" }
    ],
    "哑铃地板卧推": [
      { title: "新手哑铃平板卧推 · 安全起哑铃", bvid: "BV1ZdXwBTEry", meta: "相近动作：平板卧推", note: "地板卧推下放距离更短" }
    ],
    "单臂哑铃划船": [
      { title: "单臂撑哑铃划船 · 居家练背", bvid: "BV1RS42197BT", meta: "B站 · 完整动作示范" }
    ],
    "哑铃肩推": [
      { title: "坐姿哑铃推肩 · 手肘轨迹细节", bvid: "BV11bxfzZEoh", meta: "B站 · 动作细节" }
    ],
    "哑铃侧平举": [
      { title: "避免肩痛的哑铃侧平举教学", bvid: "BV19c5AzJEER", meta: "B站 · 肩部教学" }
    ],
    "哑铃罗马尼亚硬拉": [
      { title: "不同的硬拉怎么做 · 含罗马尼亚硬拉", bvid: "BV14r4y1J7oL", meta: "B站 · 髋铰链讲解" }
    ],
    "单腿罗马尼亚硬拉": [
      { title: "不同的硬拉怎么做 · 含罗马尼亚硬拉", bvid: "BV14r4y1J7oL", meta: "先看双腿版", note: "再过渡到单腿" }
    ],
    "保加利亚分腿蹲": [
      { title: "臀腿王牌动作 · 保加利亚蹲", bvid: "BV1SebV6tEc7", meta: "B站 · 动作讲解" }
    ],
    "臀桥": [
      { title: "臀桥四大误区 · 细节决定效果", bvid: "BV1ghUJYNEiq", meta: "B站 · 细节纠正" }
    ],
    "单腿臀桥": [
      { title: "臀桥四大误区 · 细节决定效果", bvid: "BV1ghUJYNEiq", meta: "先看双腿版", note: "再过渡到单腿" }
    ],
    "臀推": [
      { title: "王牌臀推 · 居家训练", bvid: "BV1rohn6CEiY", meta: "B站 · 动作示范" }
    ],
    "平板支撑": [
      { title: "平板支撑大全 · 动作详解与纠错", bvid: "BV1444y1V7t2", meta: "B站 · 核心教学" }
    ],
    "死虫": [
      { title: "死虫式 · 保姆级教学", url: "https://www.bilibili.com/video/av384965543/", meta: "B站 · 核心教学" }
    ],
    "哑铃耸肩": [
      { title: "哑铃耸肩 · 斜方肌教学", bvid: "BV1Kb411w73H", meta: "B站 · 中文字幕" }
    ]
  };
  const METRICS = {
    weight: { label: "体重", unit: "kg", color: "#2d6a4f", step: 0.5, decimals: 1 },
    bodyFat: { label: "体脂率", unit: "%", color: "#d8783c", step: 0.2, decimals: 1 },
    skeletal: { label: "骨骼肌率", unit: "%", color: "#3f6f54", step: 0.5, decimals: 1 },
    fatMass: { label: "脂肪量", unit: "kg", color: "#c56b4a", step: 0.5, decimals: 1 },
    muscleMass: { label: "肌肉量", unit: "kg", color: "#315f49", step: 0.5, decimals: 1 },
    bmi: { label: "BMI", unit: "", color: "#536c3e", step: 0.2, decimals: 1 },
    waist: { label: "腰围", unit: "cm", color: "#657140", step: 0.5, decimals: 1 }
  };
  const LOCAL_SERVICE = window.location.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
  const CLOUD_SERVICE = window.location.protocol === "https:" && document.querySelector('meta[name="lean45-sync-mode"][content="cloud"]') !== null;
  const EMAIL_LOGIN = CLOUD_SERVICE && document.querySelector('meta[name="lean45-auth-mode"][content="email"]') !== null;
  const ACCOUNT_ID = EMAIL_LOGIN ? document.querySelector('meta[name="lean45-account"]')?.content : "";
  const STORAGE_KEY = "lean45.state.v1" + (ACCOUNT_ID ? ".account." + ACCOUNT_ID : "");
  const SYNC_BACKUP_KEY = "lean45.sync.backup.v1" + (ACCOUNT_ID ? ".account." + ACCOUNT_ID : "");
  const SYNC_LOCATION = CLOUD_SERVICE ? "云端" : "本机";
  const DAY_CN = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const DAY_LONG = { mon: "周一", tue: "周二", wed: "周三", thu: "周四", fri: "周五", sat: "周六", sun: "周日" };
  const ICONS = {
    home: '<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-6h6v6"/>',
    food: '<path d="M6 3v6a3 3 0 0 0 6 0V3M9 3v18m10 0V3c-3 2-4 5-4 9h4"/>',
    search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4.5 4.5"/>',
    arrowUpRight: '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    arrowDownRight: '<path d="M7 7l10 10"/><path d="M17 7v10H7"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    play: '<path d="M8 5.5v13l10-6.5z" style="fill:currentColor;stroke:none"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>',
    flame: '<path d="M13 3.5c.8 3.3-1.2 4.6-2.6 6.1C9 11.2 8 12.8 8 14.6a4 4 0 0 0 8 .2c0-2.2-1-3.7-2.2-5.2-.5 1.6-1.4 2.4-2.3 2.9.6-2.5.7-5.2 1.5-9z"/>',
    dumbbell: '<path d="M6.5 7.5v9M17.5 7.5v9M3 10v4M21 10v4M6.5 12h11"/>',
    grip: '<path d="M8 12a4 4 0 0 1 8 0v3a4 4 0 0 1-8 0z"/><path d="M10 8.5V6M14 8.5V6M6 9l-2-1.5M18 9l2-1.5"/>',
    mat: '<rect x="3.5" y="6" width="17" height="12" rx="4"/><path d="M7 6v12M17 6v12M9.5 12h5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18M8 14h3M8 17h6"/>',
    chart: '<path d="M4 19V5M4 19h16M8 15l3.5-4 3 2.5L20 7"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>',
    refresh: '<path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M6.5 9a7 7 0 0 1 11.2-1.8L20 12M4 12l2.3 4.8A7 7 0 0 0 17.5 15"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronRight: '<path d="m9 6 6 6-6 6"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    gripVertical: '<circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/>',
    arrowUp: '<path d="M12 19V5m-7 7 7-7 7 7"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
    scale: '<path d="M5 20h14M7 20V8a5 5 0 0 1 10 0v12"/><path d="M9 11h6"/>',
    trendUp: '<path d="M4 17 10 11l4 4 6-7"/><path d="M14 8h6v6"/>',
    edit: '<path d="M4 20h4l10-10-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21a7 7 0 0 1 14 0"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
    spark: '<path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    external: '<path d="M14 4h6v6M20 4l-8 8"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
    fire: '<path d="M12 21c4 0 7-2.7 7-6.5 0-3-1.7-5.2-4.2-7.5.2 2-.6 3.1-1.7 4.1.2-3.2-1.2-6.2-3.6-8.1.3 4.8-4.5 6.8-4.5 11.5C5 18.3 8 21 12 21z"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16M8 7h8M8 11h6"/>'
  };

  const app = document.getElementById("app");
  const sessionRoot = document.getElementById("session-root");
  const modalRoot = document.getElementById("modal-root");
  const toastRoot = document.getElementById("toast-root");
  const $ = function (selector, root) { return (root || document).querySelector(selector); };
  const $$ = function (selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); };

  let state;
  let hadSavedState = false;
  let sync = null;
  let syncBackup = null;
  let syncStatus = LOCAL_SERVICE || CLOUD_SERVICE ? "pending" : "browser";
  let formHasDraft = false;
  let chartMetric = "weight";
  let chartRange = "7";
  let selectedDay = DAY_KEYS[new Date().getDay()];
  let sessionTimer = null;
  let sessionRunningSince = 0;
  let restTimer = null;
  let resizeTimer = null;
  let storageWarned = false;
  let learnFilter = "全部";
  let learnQuery = "";
  let boardWeekOffset = 0, boardQuery = "", boardGroup = "", boardDrag = null, boardPending = null;
  const BOARD_EDIT = "[data-board-field], [data-board-focus], #board-search";

  /* ---------------------------------------------------------
     utilities
     --------------------------------------------------------- */
  function icon(name, className) {
    const path = ICONS[name] || ICONS.info;
    return '<svg class="icon' + (className ? " " + className : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + path + "</svg>";
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function toISO(date) {
    return date.getFullYear() + "-" + pad2(date.getMonth() + 1) + "-" + pad2(date.getDate());
  }

  function parseISO(iso) {
    const parts = String(iso).split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function addDays(date, amount) {
    const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    next.setDate(next.getDate() + amount);
    return next;
  }

  function daysBetween(from, to) {
    const a = new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime();
    const b = new Date(to.getFullYear(), to.getMonth(), to.getDate()).getTime();
    return Math.round((b - a) / 86400000);
  }

  function dayKeyOf(date) {
    return DAY_KEYS[date.getDay()];
  }

  function fmtShort(iso) {
    const d = parseISO(iso);
    return (d.getMonth() + 1) + "/" + d.getDate();
  }

  function fmtLong(iso) {
    const d = parseISO(iso);
    return (d.getMonth() + 1) + "月" + d.getDate() + "日";
  }

  function fmtFull(iso) {
    const d = parseISO(iso);
    return d.getFullYear() + "." + pad2(d.getMonth() + 1) + "." + pad2(d.getDate()) + " " + DAY_CN[d.getDay()];
  }

  function fmtClock(seconds) {
    const safe = Math.max(0, Math.floor(seconds || 0));
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = safe % 60;
    return h > 0 ? h + ":" + pad2(m) + ":" + pad2(s) : pad2(m) + ":" + pad2(s);
  }

  function signed(value, decimals, unit) {
    if (value == null || Number.isNaN(Number(value))) {
      return "—";
    }
    const n = Number(value);
    const text = Math.abs(n).toFixed(decimals == null ? 1 : decimals);
    return (n > 0 ? "+" : n < 0 ? "−" : "") + text + (unit || "");
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function numOrNull(value) {
    if (value === "" || value == null) return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }

  function toast(message) {
    const node = document.createElement("div");
    node.className = "toast";
    node.innerHTML = icon("check") + "<span>" + esc(message) + "</span>";
    toastRoot.appendChild(node);
    window.setTimeout(function () {
      node.style.opacity = "0";
      node.style.transform = "translateY(6px)";
      window.setTimeout(function () { node.remove(); }, 220);
    }, 2600);
  }

  /* ---------------------------------------------------------
     state
     --------------------------------------------------------- */
  function createDefaultState(localProfile) {
    const today = new Date();
    return {
      version: 1,
      profile: Object.assign({
        name: "本人",
        height: null,
        age: null,
        targetWeight: null,
        targetBodyFat: null,
        goalStartWeight: null,
        planStart: toISO(today)
      }, localProfile && localProfile.profile),
      measurements: localProfile && Array.isArray(localProfile.measurements) ? localProfile.measurements : [],
      workouts: [],
      learned: {},
      meals: {},
      activeSession: null,
      meta: { demo: false, createdAt: new Date().toISOString() }
    };
  }

  async function loadState() {
    const fallback = createDefaultState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        if (LOCAL_SERVICE) {
          const response = await fetch("local-profile");
          if (response.status === 200 && (response.headers.get("content-type") || "").startsWith("application/json")) {
            return createDefaultState(await response.json());
          }
        }
        return fallback;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.measurements) || !parsed.profile) return fallback;
      hadSavedState = true;
      return restoreState(parsed, fallback);
    } catch (error) {
      return fallback;
    }
  }

  function restoreState(saved, fallback = createDefaultState()) {
    const merged = Object.assign({}, fallback, saved, { version: 1 });
    merged.profile = Object.assign({}, fallback.profile, saved.profile);
    merged.meta = Object.assign({}, fallback.meta, saved.meta);
    merged.workouts = Array.isArray(saved.workouts) ? saved.workouts : [];
    merged.learned = saved.learned || {};
    merged.meals = saved.meals || {};
    if (merged.activeSession && merged.activeSession.date !== toISO(new Date())) merged.activeSession = null;
    return merged;
  }

  function persistState(syncMeta) {
    if (syncMeta) state._sync = syncMeta;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      if (!storageWarned) {
        storageWarned = true;
        toast("浏览器未允许本地存储，本次更改可能不会保留");
      }
    }
  }

  function saveState(trySync = true) {
    if (sync) sync.changed(trySync);
    else persistState();
  }

  function reportSync(status) {
    if (EMAIL_LOGIN && (status === "signin" || status === "accountChanged")) {
      window.location.replace(status === "signin" ? "/login" : "/");
      return;
    }
    syncStatus = status;
    const labels = {
      browser: "仅保存在此浏览器",
      pending: "等待" + SYNC_LOCATION + "同步",
      empty: "暂无记录可同步",
      synced: SYNC_LOCATION + "已同步",
      offline: "同步暂不可用 · 已保留浏览器副本",
      signin: "登录已过期 · 已保留浏览器副本",
      conflict: "同步冲突 · 两份记录均已保留",
      deferred: SYNC_LOCATION + "有更新 · 正在编辑"
    };
    $$("[data-sync-status]").forEach(function (element) {
      element.dataset.syncStatus = status;
      if (element.textContent !== labels[status]) element.textContent = labels[status];
    });
    $$("[data-sync-choice]").forEach(function (element) { element.hidden = status !== "conflict"; });
    $$("[data-sync-backup]").forEach(function (element) { element.hidden = !syncBackup; });
    $$("[data-sync-now]").forEach(function (element) { element.hidden = status === "conflict" || (EMAIL_LOGIN && status === "signin"); });
    $$("[data-sync-login]").forEach(function (element) { element.hidden = status !== "signin"; });
  }

  function syncStrip() {
    if (!sync) return "";
    return '<section class="sync-strip" aria-label="' + SYNC_LOCATION + '同步">' +
      '<span data-sync-status role="status"></span><div class="sync-buttons">' +
      '<button type="button" class="btn ghost small" data-action="sync-now" data-sync-now>' + icon("refresh") + '立即同步</button>' +
      '<button type="button" class="btn ghost small" data-action="sync-browser" data-sync-choice hidden>使用此浏览器记录</button>' +
      '<button type="button" class="btn ghost small" data-action="sync-server" data-sync-choice hidden>使用' + SYNC_LOCATION + '同步记录</button>' +
      '<button type="button" class="btn ghost small" data-action="sync-backup" data-sync-backup hidden>' + icon("download") + '导出冲突备份</button>' +
      (EMAIL_LOGIN ? '<a class="btn ghost small" href="/login" data-sync-login hidden>重新登录</a>' : "") +
      "</div></section>";
  }

  function measurementsAsc() {
    return state.measurements.slice().sort(function (a, b) {
      return String(a.date).localeCompare(String(b.date));
    });
  }

  function latestMeasurement() {
    const arr = measurementsAsc();
    return arr.length ? arr[arr.length - 1] : null;
  }

  function previousMeasurement() {
    const arr = measurementsAsc();
    return arr.length > 1 ? arr[arr.length - 2] : null;
  }

  function firstMeasurement() {
    const arr = measurementsAsc();
    return arr.length ? arr[0] : null;
  }

  function bmiFor(weight, height = state.profile.height) {
    if (!weight || !(height > 0)) return null;
    return weight / Math.pow(height / 100, 2);
  }

  function planWeekIndex() {
    const start = parseISO(state.profile.planStart);
    const now = new Date();
    const diff = Math.max(0, daysBetween(start, now));
    return Math.floor(diff / 7) + 1;
  }

  function workoutFor(date, dayKey) {
    return state.workouts.find(function (workout) {
      return BOARD.hasWorkout(workout) && workout.date === date && (!dayKey || workout.dayKey === dayKey);
    }) || null;
  }

  function latestWorkoutOn(date) {
    return workoutFor(date);
  }

  function recentWorkoutCount() {
    const today = new Date();
    const start = addDays(today, -6);
    const seen = {};
    state.workouts.forEach(function (workout) {
      const date = parseISO(workout.date);
      if (date >= start && date <= today && BOARD.hasWorkout(workout) && (workout.board || (PLAN[workout.dayKey] && PLAN[workout.dayKey].type !== "恢复"))) {
        seen[workout.date] = true;
      }
    });
    return Object.keys(seen).length;
  }

  function activeSession() {
    return state.activeSession && state.activeSession.date === toISO(new Date()) ? state.activeSession : null;
  }

  function sortedWorkouts() {
    return state.workouts.filter(BOARD.hasWorkout).sort(function (a, b) {
      return String(b.date).localeCompare(String(a.date)) || String(b.completedAt || "").localeCompare(String(a.completedAt || ""));
    });
  }

  function chartPoints() {
    const metric = METRICS[chartMetric] ? chartMetric : "weight";
    let points = measurementsAsc().map(function (m) {
      return {
        value: metric === "bmi" ? bmiFor(m.weight) : metric === "skeletal" ? m.skeletalMuscle : m[metric],
        label: fmtShort(m.date),
        fullDate: fmtLong(m.date)
      };
    }).filter(function (point) {
      return point.value != null && Number.isFinite(Number(point.value));
    });
    if (chartRange !== "all") {
      points = points.slice(-Number(chartRange));
    }
    return points;
  }

  function sparkValues(metric) {
    return measurementsAsc().map(function (m) { return m[metric]; })
      .filter(function (v) { return v != null && Number.isFinite(Number(v)); })
      .slice(-7);
  }

  function nm(value, decimals, fallback) {
    if (value == null || Number.isNaN(Number(value))) return fallback || "—";
    return Number(value).toFixed(decimals == null ? 1 : decimals);
  }

  function planTitle(name) {
    return String(name).split(" · ").map(esc).join("<br>");
  }

  const FORM_GUIDES = {
    squat: {
      label: "深蹲类",
      steps: [
        ["起始", "双脚约与肩同宽，脚尖略外展 10–20°，重心放在全脚掌。"],
        ["下放", "屈髋屈膝向后下方坐，膝盖始终对准脚尖，背部保持中立。"],
        ["起身", "脚掌均匀发力站起并呼气；顶端保持微屈膝，不要锁死。"]
      ],
      mistakes: "膝盖内扣、脚跟离地、下放时塌腰或低头。"
    },
    hinge: {
      label: "髋铰链类",
      steps: [
        ["起始", "双脚与髋同宽，哑铃贴腿，肩胛微收，核心收紧。"],
        ["下放", "屈髋向后推臀，膝盖微屈，背部中立，哑铃贴着腿下放。"],
        ["起身", "臀腿发力站直，顶端夹臀；不要过度后仰。"]
      ],
      mistakes: "弓背、用腰硬拉、哑铃远离身体。"
    },
    lunge: {
      label: "单腿 / 弓步类",
      steps: [
        ["起始", "站姿，脚距与髋同宽，核心收紧，目光向前。"],
        ["下放", "向后或向侧迈步，前脚全掌踩稳，屈膝下蹲，前膝对准脚尖。"],
        ["起身", "前脚发力回到站姿，骨盆保持水平，不要左右晃。"]
      ],
      mistakes: "前膝内扣、步幅太小、身体过度前倾。"
    },
    push: {
      label: "水平推类",
      steps: [
        ["起始", "肩胛后缩下沉，手腕在肩下或哑铃在胸侧。"],
        ["下放", "肘部约 45°，用 3 秒下放，轻触地面或胸部。"],
        ["推起", "呼气推起，肩胛保持稳定，顶端不锁死肘关节。"]
      ],
      mistakes: "耸肩、肘部外展到 90°、腰部离地。"
    },
    pull: {
      label: "拉类",
      steps: [
        ["起始", "背部平直，肩胛稳定，手臂自然下垂或前伸。"],
        ["拉", "肘部贴近身体向后拉，肩胛后收，顶端停 1 秒。"],
        ["回放", "用 3 秒控制回放，不要耸肩或用腰甩。"]
      ],
      mistakes: "弓背、耸肩、只用手臂而不用背部。"
    },
    press: {
      label: "肩推 / 上举类",
      steps: [
        ["起始", "核心收紧、肋骨下沉，哑铃在肩侧，手腕中立。"],
        ["推", "向头顶正上方推出，肘部不要锁死，身体不要后仰。"],
        ["回放", "控制下放到肩侧，保持肩胛稳定。"]
      ],
      mistakes: "过度挺腰、耸肩、手腕折叠。"
    },
    raise: {
      label: "侧平举类",
      steps: [
        ["起始", "肘微屈，哑铃在身体两侧，肩胛自然下沉。"],
        ["抬起", "向两侧抬到肩高，肘略高于手腕，不要耸肩。"],
        ["下放", "用 2–3 秒慢慢下放，保持张力，不要甩。"]
      ],
      mistakes: "耸肩、借力甩、抬过肩太多。"
    },
    shrug: {
      label: "耸肩类",
      steps: [
        ["起始", "哑铃在身体两侧，手臂伸直，肩胛中立。"],
        ["上提", "肩胛骨垂直向上提，手臂保持伸直，顶端停 1 秒。"],
        ["下放", "控制下放，不要向前或向后转圈。"]
      ],
      mistakes: "转圈耸肩、屈肘借力、速度太快。"
    },
    triceps: {
      label: "三头伸展类",
      steps: [
        ["起始", "双手托住哑铃举过头顶，肘尖朝前，核心收紧。"],
        ["下放", "大臂保持稳定，前臂向后下放到后脑附近。"],
        ["伸直", "三头发力伸直手臂，顶端不锁死。"]
      ],
      mistakes: "肘部外展、腰部代偿、下放太快。"
    },
    curl: {
      label: "弯举类",
      steps: [
        ["起始", "肘部贴在身体两侧，手腕中立，肩膀放松。"],
        ["弯举", "二头发力把哑铃弯起，肘部不要前后移动。"],
        ["下放", "用 3 秒控制下放，最低点保持轻微张力。"]
      ],
      mistakes: "甩腰、肘部前移、手腕过度弯曲。"
    },
    core: {
      label: "核心类",
      steps: [
        ["起始", "肘在肩下或腰背贴地，肋骨下沉，核心收紧。"],
        ["保持", "夹臀、收腹、正常呼吸，身体保持一条直线。"],
        ["结束", "宁可缩短时间，也不要塌腰或憋气。"]
      ],
      mistakes: "塌腰、臀部过高、憋气、颈部代偿。"
    },
    cardio: {
      label: "心肺 / 代谢类",
      steps: [
        ["起始", "膝盖微屈，核心收紧，先以慢速找到节奏。"],
        ["执行", "保持轻快、均匀的呼吸，落地要轻，动作幅度以能控制为准。"],
        ["降速", "结束时先慢走 1–2 分钟，让心率平稳下来。"]
      ],
      mistakes: "落地过重、憋气、为了速度牺牲膝盖和腰部稳定。"
    },
    calf: {
      label: "小腿类",
      steps: [
        ["起始", "前脚掌踩稳，脚跟悬空，身体保持直立。"],
        ["提起", "慢慢踮起脚跟，顶端停 1 秒，感受小腿收缩。"],
        ["下放", "用 3 秒下放，让脚跟低于台阶，感受拉长。"]
      ],
      mistakes: "弹震、脚踝外翻、身体前后晃。"
    },
    bridge: {
      label: "臀桥 / 臀推类",
      steps: [
        ["起始", "上背靠地或沙发，双脚踩稳，脚跟靠近臀部。"],
        ["顶起", "夹紧臀部把髋抬起，肋骨下沉，不要用腰顶。"],
        ["下放", "控制下放，臀部轻触地面后再次发力。"]
      ],
      mistakes: "过度挺腰、脚离臀太远、顶端不夹臀。"
    },
    grip: {
      label: "握力类",
      steps: [
        ["起始", "握力棒放在掌心，手腕保持中立，手臂放松。"],
        ["闭合", "慢慢握到底，前臂发力，不要甩手腕。"],
        ["回放", "控制张开，每组之间充分休息。"]
      ],
      mistakes: "手腕弯曲、借力、一次练太多导致前臂过劳。"
    },
    mobility: {
      label: "活动度 / 恢复类",
      steps: [
        ["起始", "找到无痛的活动范围，身体放松，呼吸自然。"],
        ["移动", "慢速移动，配合呼气，不要弹震。"],
        ["结束", "停在轻微拉伸感即可，不追求极限幅度。"]
      ],
      mistakes: "弹震、憋气、疼痛仍然继续。"
    },
    general: {
      label: "基础动作",
      steps: [
        ["起始", "站稳或躺稳，核心收紧，关节保持自然对齐。"],
        ["执行", "控制速度，保持呼吸，不要借力。"],
        ["结束", "宁可少做几次，也不要在动作变形时硬撑。"]
      ],
      mistakes: "速度过快、动作变形、疼痛仍然继续。"
    }
  };

  function guideKeyFor(name) {
    if (/深蹲|相扑/.test(name)) return "squat";
    if (/硬拉/.test(name)) return "hinge";
    if (/箭步|分腿|弓步/.test(name)) return "lunge";
    if (/卧推|俯卧撑/.test(name)) return "push";
    if (/划船|飞鸟|超人/.test(name)) return "pull";
    if (/弯举/.test(name)) return "curl";
    if (/提踵/.test(name)) return "calf";
    if (/臀桥|臀推/.test(name)) return "bridge";
    if (/握力/.test(name)) return "grip";
    if (/开合跳|快走|踏步|登山跑/.test(name)) return "cardio";
    if (/平板|死虫/.test(name)) return "core";
    if (/拉伸|猫牛|旋转|90\/90/.test(name)) return "mobility";
    if (/侧平举/.test(name)) return "raise";
    if (/耸肩/.test(name)) return "shrug";
    if (/臂屈伸/.test(name)) return "triceps";
    if (/推举|肩推|平举/.test(name)) return "press";
    return "general";
  }

  function findExerciseById(id) {
    for (let i = 0; i < DAY_ORDER.length; i += 1) {
      const found = PLAN[DAY_ORDER[i]].exercises.find(function (exercise) {
        return exercise.id === id;
      });
      if (found) return found;
    }
    return null;
  }

  function guideLinks(exercise) {
    const cleanName = exercise.name.replace(/\s*\/\s*/g, " ");
    return {
      video: "https://search.bilibili.com/all?keyword=" + encodeURIComponent(cleanName + " 动作教学"),
      images: "https://image.baidu.com/search/index?tn=baiduimage&word=" + encodeURIComponent(cleanName + " 动作图解")
    };
  }

  function videosFor(exercise) {
    return (VIDEO_LIBRARY[exercise.name] || []).map(function (video) {
      return Object.assign({}, video, {
        href: video.url || "https://www.bilibili.com/video/" + video.bvid + "/"
      });
    });
  }

  function guideVideos(exercise) {
    const videos = videosFor(exercise);
    if (!videos.length) {
      return '<div class="guide-videos"><div class="guide-videos-head"><span class="eyebrow">VIDEO / 精选演示</span><span>暂无内置</span></div>' +
        '<p class="video-empty">这个动作暂时没有内置视频。下方「B 站视频演示」会直接打开搜索结果，不用手动输入关键词。</p></div>';
    }
    return '<div class="guide-videos"><div class="guide-videos-head"><span class="eyebrow">VIDEO / 精选演示</span><span>免搜索 · 点击播放</span></div>' +
      videos.map(function (video) {
        return '<a class="video-card" href="' + video.href + '" target="_blank" rel="noopener noreferrer" aria-label="在 B 站播放：' + esc(video.title) + '">' +
          '<span class="video-thumb">' + icon("play") + "<em>B站</em></span>" +
          '<span class="video-copy"><strong>' + esc(video.title) + '</strong><small>' + esc(video.meta || "B站 · 动作教学") + "</small>" +
            (video.note ? '<em>' + esc(video.note) + "</em>" : "") +
          "</span>" +
          '<span class="video-open">' + icon("external") + "</span>" +
        "</a>";
      }).join("") +
    "</div>";
  }

  function muscleText(keys) {
    return (keys || []).map(function (key) {
      return MUSCLE_LABELS[key] || key;
    }).join(" · ");
  }

  function primaryText(exercise) {
    return exercise.primary && exercise.primary.length ? muscleText(exercise.primary) : (exercise.target || "活动度 / 恢复");
  }

  function secondaryText(exercise) {
    return exercise.secondary && exercise.secondary.length ? muscleText(exercise.secondary) : "";
  }

  function bodyMap(exercise) {
    if (!exercise.primary || !exercise.primary.length) {
      return '<div class="body-map-empty">这个动作属于活动度 / 恢复，不针对单一肌群。重点放在呼吸、关节活动和慢速控制。</div>';
    }

    const primary = exercise.primary || [];
    const secondary = exercise.secondary || [];
    function cls(key) {
      if (primary.indexOf(key) >= 0) return "muscle is-primary";
      if (secondary.indexOf(key) >= 0) return "muscle is-secondary";
      return "muscle";
    }

    const svg = '<svg class="body-map-svg" viewBox="0 0 260 184" role="img" aria-label="' +
      esc(exercise.name + " 主要练 " + primaryText(exercise)) + '">' +
      "<defs>" +
        '<g id="lean45-body-base">' +
          '<circle cx="75" cy="23" r="10"/>' +
          '<rect x="69" y="31" width="12" height="7" rx="3"/>' +
          '<path d="M53 46 Q75 37 97 46 L93 93 Q84 101 75 101 Q66 101 57 93 Z"/>' +
          '<rect x="45" y="48" width="10" height="31" rx="5"/>' +
          '<rect x="95" y="48" width="10" height="31" rx="5"/>' +
          '<rect x="41" y="77" width="8" height="26" rx="4"/>' +
          '<rect x="101" y="77" width="8" height="26" rx="4"/>' +
          '<rect x="62" y="98" width="12" height="44" rx="6"/>' +
          '<rect x="76" y="98" width="12" height="44" rx="6"/>' +
          '<rect x="63" y="140" width="10" height="27" rx="5"/>' +
          '<rect x="77" y="140" width="10" height="27" rx="5"/>' +
        "</g>" +
      "</defs>" +
      '<g class="body-silhouette"><use href="#lean45-body-base"/></g>' +
      '<g class="body-silhouette" transform="translate(110 0)"><use href="#lean45-body-base"/></g>' +
      '<g class="body-muscles">' +
        '<path class="' + cls("chest") + '" d="M61 50 Q68 45 75 51 Q82 45 89 50 L87 62 Q75 67 63 62 Z"/>' +
        '<rect class="' + cls("abs") + '" x="68" y="65" width="14" height="25" rx="3"/>' +
        '<rect class="' + cls("obliques") + '" x="59" y="67" width="5.5" height="20" rx="2.5"/>' +
        '<rect class="' + cls("obliques") + '" x="85.5" y="67" width="5.5" height="20" rx="2.5"/>' +
        '<circle class="' + cls("frontDelts") + '" cx="55" cy="48" r="5.4"/>' +
        '<circle class="' + cls("frontDelts") + '" cx="95" cy="48" r="5.4"/>' +
        '<circle class="' + cls("sideDelts") + '" cx="50.5" cy="50" r="4.4"/>' +
        '<circle class="' + cls("sideDelts") + '" cx="99.5" cy="50" r="4.4"/>' +
        '<rect class="' + cls("biceps") + '" x="44.5" y="54" width="9" height="17" rx="4"/>' +
        '<rect class="' + cls("biceps") + '" x="96.5" y="54" width="9" height="17" rx="4"/>' +
        '<rect class="' + cls("forearms") + '" x="41" y="77" width="8" height="22" rx="4"/>' +
        '<rect class="' + cls("forearms") + '" x="101" y="77" width="8" height="22" rx="4"/>' +
        '<rect class="' + cls("hipFlexors") + '" x="64" y="93" width="8" height="7" rx="3"/>' +
        '<rect class="' + cls("hipFlexors") + '" x="78" y="93" width="8" height="7" rx="3"/>' +
        '<rect class="' + cls("adductors") + '" x="74" y="103" width="3" height="23" rx="1.5"/>' +
        '<rect class="' + cls("quads") + '" x="63" y="102" width="10" height="33" rx="5"/>' +
        '<rect class="' + cls("quads") + '" x="77" y="102" width="10" height="33" rx="5"/>' +
        '<rect class="' + cls("calves") + '" x="64" y="142" width="8" height="18" rx="4"/>' +
        '<rect class="' + cls("calves") + '" x="78" y="142" width="8" height="18" rx="4"/>' +

        '<path class="' + cls("traps") + '" d="M167 46 Q185 38 203 46 L198 58 Q185 63 172 58 Z"/>' +
        '<circle class="' + cls("rearDelts") + '" cx="164" cy="49" r="5.4"/>' +
        '<circle class="' + cls("rearDelts") + '" cx="206" cy="49" r="5.4"/>' +
        '<path class="' + cls("lats") + '" d="M167 58 Q174 54 180 62 L180 82 Q172 86 166 79 Z"/>' +
        '<path class="' + cls("lats") + '" d="M203 58 Q196 54 190 62 L190 82 Q198 86 204 79 Z"/>' +
        '<rect class="' + cls("midBack") + '" x="178" y="60" width="14" height="14" rx="4"/>' +
        '<rect class="' + cls("lowerBack") + '" x="178" y="78" width="14" height="13" rx="4"/>' +
        '<rect class="' + cls("triceps") + '" x="154" y="54" width="9" height="17" rx="4"/>' +
        '<rect class="' + cls("triceps") + '" x="207" y="54" width="9" height="17" rx="4"/>' +
        '<rect class="' + cls("forearms") + '" x="151" y="77" width="8" height="22" rx="4"/>' +
        '<rect class="' + cls("forearms") + '" x="211" y="77" width="8" height="22" rx="4"/>' +
        '<circle class="' + cls("glutes") + '" cx="176" cy="99" r="8"/>' +
        '<circle class="' + cls("glutes") + '" cx="194" cy="99" r="8"/>' +
        '<rect class="' + cls("hamstrings") + '" x="171" y="108" width="10" height="31" rx="5"/>' +
        '<rect class="' + cls("hamstrings") + '" x="189" y="108" width="10" height="31" rx="5"/>' +
        '<rect class="' + cls("calves") + '" x="173" y="142" width="8" height="18" rx="4"/>' +
        '<rect class="' + cls("calves") + '" x="189" y="142" width="8" height="18" rx="4"/>' +
      "</g>" +
      '<g class="body-labels"><text x="75" y="179" text-anchor="middle">正面</text><text x="185" y="179" text-anchor="middle">背面</text></g>' +
    "</svg>";

    return '<div class="body-map-wrap">' + svg +
      '<div class="body-map-legend">' +
        '<span><i class="legend-primary"></i>主要发力</span>' +
        '<span><i class="legend-secondary"></i>协同参与</span>' +
        '<span><i class="legend-idle"></i>未重点刺激</span>' +
      "</div>" +
    "</div>";
  }

  function getDayPlan(key) {
    return PLAN[key] || PLAN.mon;
  }

  function savedPlan(item) {
    return (item.planVersion === "starter" ? PLAN : DATA.PLAN)[item.dayKey] || getDayPlan(item.dayKey);
  }

  function guideArt(guide, index) {
    const pose = guide.poses[index];
    return '<svg class="pose-art" viewBox="0 0 144 150" aria-hidden="true"><path class="pose-floor" d="M11 138H133"/>' +
      '<path class="pose-body" d="' + pose[2] + '"/><circle class="pose-head" cx="' + pose[0] + '" cy="' + pose[1] + '" r="9"/>' +
      (pose[3] ? '<path class="pose-prop" d="' + pose[3] + '"/>' : "") + "</svg>";
  }

  function boardDates() {
    const now = new Date();
    const monday = addDays(now, boardWeekOffset * 7 - (now.getDay() + 6) % 7);
    return Array.from({ length: 7 }, (_, index) => toISO(addDays(monday, index)));
  }

  function boardEntry(date) {
    return BOARD.forDate(state.workouts, date);
  }

  function boardExercises(date) {
    return boardEntry(date)?.exercises || [];
  }

  function boardItem(slug) {
    return BOARD_ITEMS.find((item) => item.slug === slug);
  }

  function boardGuideAction(item) {
    return item?.guide ? '<button type="button" class="board-tool" title="看教程" aria-label="查看' +
      esc(item.name) + '教程" data-action="open-guide" data-id="' + esc(item.guide) + '">' + icon("book") + '</button>' : '';
  }

  function boardCatalogMarkup() {
    const list = BOARD.search(BOARD_ITEMS, boardQuery, true);
    const custom = boardQuery.trim();
    const sections = (boardGroup ? [boardGroup] : BOARD.groups).map(function (group) {
      const items = list.filter((item) => item.group === group);
      if (!items.length) return "";
      return '<section class="board-group"><h3>' + esc(group) + ' <span>' + items.length + '</span></h3><div class="board-catalog-grid">' +
        items.map(function (item) {
          const guide = item.guide && STARTER.guides[item.guide];
          const id = esc(item.slug);
          return '<article class="board-pick" data-board-pick="' + id + '" draggable="true">' +
            '<div class="board-thumb ' + (guide ? "tone-" + guide.tone : item.group === "胸部" ? "tone-mint" : "tone-lavender") +
            '">' + (guide ? guideArt(guide, 1) : icon("dumbbell")) + '<span class="board-card-grip">' + icon("gripVertical") + '</span></div>' +
            '<div class="board-pick-info"><strong>' + esc(item.name) + '</strong><div class="board-tools">' + boardGuideAction(item) +
            '<button type="button" class="board-tool board-add" data-action="board-add" data-id="' + id +
            '" title="加入日期" aria-label="安排' + esc(item.name) + '">' + icon("plus") + '</button></div></div></article>';
        }).join("") + '</div></section>';
    }).join("");
    return (sections || '<p class="board-no-results">没找到匹配动作</p>') +
      (custom && custom.length <= 48 && !list.some((item) => BOARD.sameName(item.name, custom)) ?
        '<button type="button" class="board-link" data-action="board-custom">' + icon("plus") + '添加自定义「' + esc(custom) + '」</button>' : '');
  }

  function boardRowsMarkup(date) {
    const exercises = boardExercises(date);
    if (!exercises.length) return '<div class="board-empty">' + icon("plus") + '<span>暂无动作</span></div>';
    return exercises.map(function (exercise, index) {
      const name = esc(exercise.name);
      const item = boardItem(exercise.slug) || BOARD_ITEMS.find((candidate) => BOARD.sameName(candidate.name, exercise.name));
      const time = exercise.unit === "seconds";
      const field = function (type, label, max) {
        return '<label class="board-number"><input type="number" inputmode="numeric" min="1" max="' + max +
          '" placeholder="–" aria-label="' + fmtShort(date) + ' ' + name + ' ' + label + '" data-board-field="' + type +
          '" data-date="' + date + '" data-index="' + index +
          '" value="' + (BOARD.number(exercise[type], max) || "") + '"><span>' + label + '</span></label>';
      };
      return '<article class="board-row" data-board-row="' + index + '">' +
        '<div class="board-row-head"><span class="board-grip" draggable="true" data-board-grip="' + index + '" title="拖动排序" aria-hidden="true">' + icon("gripVertical") +
        '</span><strong class="board-row-name">' + name + '</strong></div><div class="board-dose">' + field("sets", "组", 99) +
        '<span aria-hidden="true">×</span>' + field("reps", time ? "秒" : "次", time ? 7200 : 999) + '</div><div class="board-row-tools">' +
        boardGuideAction(item) + (index ? '<button type="button" class="board-tool" data-action="board-up" data-date="' + date +
          '" data-index="' + index + '" title="上移" aria-label="上移' + name + '">' + icon("arrowUp") + '</button>' : '') +
        '<button type="button" class="board-tool board-remove" data-action="board-remove" data-date="' + date + '" data-index="' + index +
        '" title="移除" aria-label="移除' + name + '">' + icon("x") + '</button></div></article>';
    }).join("");
  }

  function boardDayStats(date) {
    const workout = boardEntry(date);
    const exercises = boardExercises(date);
    const counts = BOARD.summary(exercises);
    return {
      label: exercises.length + ' 项' + (counts.sets ? ' · ' + counts.sets + ' 组' : ''),
      done: !!workout && BOARD.hasWorkout(workout),
      future: date > toISO(new Date()),
      canCheck: exercises.length > 0 && counts.actions === exercises.length
    };
  }

  function boardDayStatus(date) {
    const { label, done, future, canCheck } = boardDayStats(date);
    return '<span data-board-count>' + label + '</span>' +
      (future ? '<span class="board-planned">待训练</span>' :
        done ? '<span class="board-checked">' + icon("check") + '已打卡</span>' :
          '<button type="button" class="board-check" data-action="board-check" data-date="' + date +
          '" aria-label="' + fmtShort(date) + ' 打卡"' + (canCheck ? '' : ' disabled title="填齐每个动作的组数和次数后可打卡"') + '>打卡</button>');
  }

  function weeklyBoardPage() {
    const today = toISO(new Date());
    const dates = boardDates();
    return '<div class="board-head"><div><h1>' + (boardWeekOffset ? "训练周计划" : "本周计划") + '</h1><span class="board-range">' +
      dates[0].slice(0, 4) + ' 年 ' + fmtShort(dates[0]) + ' – ' +
      (dates[0].slice(0, 4) === dates[6].slice(0, 4) ? '' : dates[6].slice(0, 4) + ' 年 ') + fmtShort(dates[6]) + '</span></div>' +
      '<div class="board-dates"><button type="button" class="board-tool" data-action="board-previous" title="上一周" aria-label="上一周">' + icon("chevronLeft") + '</button>' +
      '<button type="button" class="board-week-reset" data-action="board-today"' + (boardWeekOffset ? '' : ' aria-current="date"') + '>本周</button>' +
      '<button type="button" class="board-tool" data-action="board-next" title="下一周" aria-label="下一周">' + icon("chevronRight") + '</button></div></div>' +
      '<div class="board-week-scroll" id="board-week-scroll" data-monday="' + dates[0] +
      '" tabindex="0" role="region" aria-label="周一到周日训练计划"><div class="board-week">' +
      dates.map(function (date) {
        const day = DAY_CN[parseISO(date).getDay()];
        return '<section class="board-day' + (date === today ? ' is-today' : '') + '" data-board-day="' + date + '" aria-labelledby="board-day-' + date + '">' +
          '<div class="board-day-head"><h2 id="board-day-' + date + '">' + day + ' <time datetime="' + date + '">' + fmtShort(date) + '</time></h2>' +
          (date === today ? '<span class="board-today-mark">今天</span>' : '') + '</div><input class="board-focus" id="board-focus-' + date +
          '" data-board-focus data-date="' + date + '" aria-label="' + day + '训练部位" placeholder="训练部位" maxlength="32" value="' +
          esc(boardEntry(date)?.boardFocus) + '"><div class="board-drop" id="board-drop-' + date + '">' + boardRowsMarkup(date) +
          '</div><div class="board-day-status" id="board-status-' + date + '">' + boardDayStatus(date) + '</div></section>';
      }).join("") + '</div></div><div class="board-foot"><span data-sync-status></span><span class="board-announcement" id="board-announcement" role="status"></span>' +
      '<a href="#records">训练历史 ' + icon("arrowRight") + '</a></div>' +
      '<section class="board-library" aria-labelledby="board-library-title"><div class="board-library-head"><h2 id="board-library-title">动作卡片 <span>' +
      BOARD_ITEMS.length + '</span></h2><label class="board-search">' + icon("search") +
      '<input id="board-search" type="search" aria-label="搜索动作" placeholder="搜索卧推、弯举、飞鸟…" maxlength="48" value="' + esc(boardQuery) + '"></label></div>' +
      '<div class="board-filters" role="group" aria-label="动作分类">' + [""].concat(BOARD.groups).map(function (group) {
        return '<button type="button" data-action="board-filter" data-group="' + esc(group) + '" aria-pressed="' +
          (boardGroup === group) + '">' + (group || "全部") + '</button>';
      }).join("") + '</div><div id="board-catalog">' + boardCatalogMarkup() + '</div></section>' +
      '<div class="board-secondary"><a href="#plan">参考训练方案</a><a href="#training">跟练</a><a href="#nutrition">饮食记录</a></div>';
  }

  function commitBoard(date, exercises, changes = {}, trySync = true) {
    const current = boardEntry(date);
    const now = new Date().toISOString();
    const index = current ? state.workouts.indexOf(current) : -1;
    const entry = BOARD.update({ ...(current || {
      id: "w-board-" + date, date, dayKey: DAY_KEYS[parseISO(date).getDay()],
      planVersion: "starter", title: "自选训练", duration: null, manual: true, boardPlanned: true
    }), ...changes }, exercises, now);
    if (!exercises.length && !(entry.duration > 0 || entry.note || entry.boardFocus)) {
      if (index === -1) return;
      state.workouts.splice(index, 1);
    }
    else {
      if (index === -1) state.workouts.unshift(entry);
      else state.workouts[index] = entry;
    }
    saveState(trySync);
    const status = document.getElementById("board-status-" + date);
    if (status) {
      const { label, done, future, canCheck } = boardDayStats(date);
      const check = status.querySelector(".board-check");
      const count = status.querySelector("[data-board-count]");
      if (check && count && !done && !future) {
        count.textContent = label;
        check.disabled = !canCheck;
        check.title = canCheck ? "标记训练完成" : "填齐每个动作的组数和次数后可打卡";
      } else status.innerHTML = boardDayStatus(date);
    }
  }

  function announceBoard(text) {
    document.getElementById("board-announcement").textContent = text;
  }

  function redrawBoardDay(date) {
    const drop = document.getElementById("board-drop-" + date);
    const scrollTop = drop.scrollTop;
    drop.innerHTML = boardRowsMarkup(date);
    drop.scrollTop = scrollTop;
  }

  function addBoardExercise(date, item, before) {
    if (!item || !boardDates().includes(date)) return false;
    const exercises = boardExercises(date).slice();
    if (BOARD.hasExercise(exercises, item)) {
      announceBoard(fmtShort(date) + " 已有「" + item.name + "」");
      return false;
    }
    const index = Number.isInteger(before) ? before : exercises.length;
    exercises.splice(index, 0, {
      name: item.name, ...(item.slug && { slug: item.slug }), unit: item.unit || "reps", sets: null, reps: null
    });
    commitBoard(date, exercises);
    redrawBoardDay(date);
    announceBoard("已加入 " + fmtShort(date) + " · " + item.name);
    const drop = document.getElementById("board-drop-" + date);
    const row = drop.querySelector('[data-board-row="' + index + '"]');
    if (row) drop.scrollTop = Math.max(drop.scrollTop, row.offsetTop + row.offsetHeight - drop.clientHeight);
    return true;
  }

  function moveBoardExercise(date, from, to) {
    const exercises = boardExercises(date).slice();
    if (!BOARD.move(exercises, from, to)) return false;
    commitBoard(date, exercises);
    redrawBoardDay(date);
    return true;
  }

  function chooseBoardDate(item, opener) {
    if (!item) return;
    boardPending = item;
    const today = toISO(new Date());
    modalRoot.innerHTML = '<dialog class="guide-dialog starter-guide board-choose" aria-labelledby="board-choose-title">' +
      '<form method="dialog"><button class="guide-close" aria-label="关闭日期选择">' + icon("x") + '</button></form>' +
      '<h2 id="board-choose-title">安排日期</h2><p>' + esc(item.name) + '</p><div class="board-choices">' + boardDates().map(function (date) {
        const exists = BOARD.hasExercise(boardExercises(date), item);
        return '<button type="button" data-action="board-place" data-date="' + date + '"' + (exists ? ' disabled' : '') +
          '><strong>' + DAY_CN[parseISO(date).getDay()] + ' · ' + fmtShort(date) + '</strong>' +
          (exists || date === today ? '<small>' + (exists ? '已安排' : '今天') + '</small>' : '') + '</button>';
      }).join("") + '</div></dialog>';
    const dialog = modalRoot.querySelector("dialog");
    dialog.addEventListener("close", function () {
      boardPending = null;
      modalRoot.innerHTML = "";
      if (opener.isConnected) opener.focus({ preventScroll: true });
    }, { once: true });
    dialog.showModal();
  }

  function readBoardField(target, trySync = true) {
    const date = target.dataset.date;
    if (!boardDates().includes(date)) return;
    const exercises = boardExercises(date).slice();
    const index = Number(target.dataset.index);
    const field = target.dataset.boardField;
    if (!exercises[index] || !["sets", "reps"].includes(field)) return;
    const value = BOARD.number(target.value, Number(target.max));
    if ((target.value && value === null) || target.validity.badInput) {
      target.value = exercises[index][field] ?? "";
      if (trySync) toast("请输入 1 到 " + target.max + " 的整数");
      return;
    }
    if (exercises[index][field] !== value) {
      exercises[index] = Object.assign({}, exercises[index], { [field]: value });
      commitBoard(date, exercises, {}, trySync);
    }
  }

  function readBoardFocus(target, trySync = true) {
    const date = target.dataset.date;
    if (!boardDates().includes(date)) return;
    const focus = target.value.trim().slice(0, 32);
    target.value = focus;
    if ((boardEntry(date)?.boardFocus || "") !== focus) commitBoard(date, boardExercises(date), { boardFocus: focus }, trySync);
  }

  function handleBoardAction(action, button) {
    const date = button.dataset.date;
    const index = Number(button.dataset.index);
    if (action === "board-add") chooseBoardDate(boardItem(button.dataset.id), button);
    else if (action === "board-custom") {
      const name = boardQuery.trim();
      if (name && name.length <= 48) chooseBoardDate({ name }, button);
    } else if (action === "board-place") {
      if (addBoardExercise(date, boardPending)) {
        modalRoot.querySelector("dialog").close();
        toast("已安排到 " + fmtShort(date));
      }
    } else if (action === "board-remove") {
      if (!boardDates().includes(date)) return;
      const exercises = boardExercises(date).slice();
      if (!exercises[index]) return;
      exercises.splice(index, 1);
      commitBoard(date, exercises);
      redrawBoardDay(date);
      (document.getElementById("board-drop-" + date).querySelector('[data-action="board-remove"][data-index="' + Math.min(index, exercises.length - 1) + '"]') ||
        document.getElementById("board-focus-" + date))?.focus({ preventScroll: true });
    } else if (action === "board-up") {
      if (boardDates().includes(date) && moveBoardExercise(date, index, index - 1)) {
        const row = document.getElementById("board-drop-" + date).querySelector('[data-board-row="' + (index - 1) + '"]');
        (row?.querySelector('[data-action="board-up"]') || row?.querySelector("input"))?.focus({ preventScroll: true });
      }
    } else if (action === "board-check") {
      if (!boardDates().includes(date) || date > toISO(new Date())) return;
      const exercises = boardExercises(date);
      if (!exercises.length || !exercises.every(BOARD.logged)) return;
      commitBoard(date, exercises, { boardPlanned: false });
      announceBoard(fmtShort(date) + " 已打卡");
      document.getElementById("board-focus-" + date)?.focus({ preventScroll: true });
    } else if (action === "board-filter") {
      boardGroup = button.dataset.group;
      app.querySelectorAll('[data-action="board-filter"]').forEach((filter) =>
        filter.setAttribute("aria-pressed", String(filter.dataset.group === boardGroup)));
      document.getElementById("board-catalog").innerHTML = boardCatalogMarkup();
    } else if (["board-today", "board-previous", "board-next"].includes(action)) {
      boardWeekOffset = action === "board-today" ? 0 : boardWeekOffset + (action === "board-next" ? 1 : -1);
      render({ preserveScroll: true });
      app.querySelector('[data-action="' + action + '"]')?.focus({ preventScroll: true });
    }
  }

  function bindBoardDrag() {
    function clearTarget() {
      app.querySelector(".board-insert-before")?.classList.remove("board-insert-before");
      app.querySelector(".board-insert-after")?.classList.remove("board-insert-after");
      app.querySelector(".board-day.is-drag-over")?.classList.remove("is-drag-over");
    }
    function reset() {
      clearTarget();
      boardDrag = null;
      document.body.classList.remove("is-board-dragging");
    }
    function dropPoint(event, date) {
      const row = event.target.closest("[data-board-row]");
      if (!row) return { row: null, position: boardExercises(date).length };
      const rect = row.getBoundingClientRect();
      const after = event.clientY > rect.top + rect.height / 2;
      return { row, after, position: Number(row.dataset.boardRow) + Number(after) };
    }
    app.addEventListener("dragstart", function (event) {
      const grip = event.target.closest("[data-board-grip]");
      const card = event.target.closest('[data-board-pick][draggable="true"]');
      const date = grip && event.target.closest("[data-board-day]")?.dataset.boardDay;
      if (!event.dataTransfer || (!date && !card)) return;
      boardDrag = date ? { from: Number(grip.dataset.boardGrip), date } : { slug: card.dataset.boardPick };
      event.dataTransfer.effectAllowed = grip ? "move" : "copy";
      event.dataTransfer.setData("text/plain", "lean45-action");
      document.body.classList.add("is-board-dragging");
    });
    app.addEventListener("dragover", function (event) {
      const drop = event.target.closest("[data-board-day]");
      const date = drop?.dataset.boardDay;
      if (!boardDrag || !date || (boardDrag.date && boardDrag.date !== date)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = boardDrag.slug ? "copy" : "move";
      clearTarget();
      drop.classList.add("is-drag-over");
      const point = dropPoint(event, date);
      point.row?.classList.add(point.after ? "board-insert-after" : "board-insert-before");
    });
    app.addEventListener("dragleave", function (event) {
      const drop = event.target.closest("[data-board-day]");
      if (drop && (!(event.relatedTarget instanceof Node) || !drop.contains(event.relatedTarget))) clearTarget();
    });
    app.addEventListener("drop", function (event) {
      const date = event.target.closest("[data-board-day]")?.dataset.boardDay;
      if (!boardDrag || !date || (boardDrag.date && boardDrag.date !== date)) return;
      event.preventDefault();
      const drag = boardDrag, point = dropPoint(event, date);
      reset();
      if (!boardDates().includes(date)) return;
      if (drag.slug) addBoardExercise(date, boardItem(drag.slug), point.position);
      else moveBoardExercise(date, drag.from, point.position - Number(point.position > drag.from));
    });
    document.addEventListener("dragend", reset);
  }

  function lessonCard(slug) {
    const guide = STARTER.guides[slug];
    return '<button class="lesson-item" type="button" data-action="open-guide" data-id="' + slug + '">' +
      '<div class="lesson-art tone-' + guide.tone + '"><span class="lesson-tag">' + (state.learned[slug] ? icon("check") + "已学" : guide.group) +
      '</span><span class="lesson-figure">' + guideArt(guide, 1) + '</span><span class="lesson-arrow">' + icon("arrowUpRight") + '</span></div>' +
      '<span class="lesson-name">' + esc(guide.name) + '</span><span class="lesson-gear">' + esc(guide.gear) + "</span></button>";
  }

  function weekStatus() {
    const now = new Date();
    const start = addDays(now, -((now.getDay() + 6) % 7));
    const dates = DAY_ORDER.map(function (key, index) {
      const date = toISO(addDays(start, index));
      return { key, date, done: !!latestWorkoutOn(date), today: date === toISO(now) };
    });
    return { dates, done: dates.filter(function (day) { return day.done; }).length };
  }

  function weekPanel() {
    const week = weekStatus();
    return '<section class="week-panel" aria-labelledby="week-title"><div class="dash-panel-head"><div><span class="dash-kicker">WEEKLY ACTIVITY</span><h2 id="week-title">本周打卡</h2></div><span class="panel-icon">' + icon("calendar") + '</span></div>' +
      '<div class="week-count"><strong>' + week.done + '</strong><span> / 7 天</span></div>' +
      '<div class="week-line" role="progressbar" aria-label="本周打卡天数" aria-valuemin="0" aria-valuemax="7" aria-valuenow="' + week.done + '"><span style="width:' + (100 * week.done / 7) + '%"></span></div>' +
      '<div class="week-mini">' + week.dates.map(function (day) {
        return '<span><small>' + DAY_LONG[day.key].slice(1) + '</small><i class="' + (day.done ? "done" : day.today ? "today" : "") + '" aria-label="' + (day.done ? "已打卡" : "未打卡") + '">' + (day.done ? icon("check") : (day.today ? "今" : "·")) + '</i></span>';
      }).join("") + '</div><a class="dash-link" href="#plan">查看每周安排 ' + icon("arrowRight") + '</a></section>';
  }

  function workspaceOverview() {
    const key = todayKey();
    const plan = getDayPlan(key);
    const session = activeSession();
    const done = latestWorkoutOn(toISO(new Date()));
    const latest = latestMeasurement();
    const next = session ? savedPlan(session) : plan;
    const featured = plan.exercises.filter(function (item) { return item.slug !== "march"; }).slice(0, 3);
    if (featured.length < 3) featured.unshift(plan.exercises[0]);
    return '<div class="dash-intro"><div><span class="dash-kicker"><i></i> HOME TRAINING JOURNAL</span><h1>今日训练总览</h1><p>居家减脂增肌 · 按自己的节奏，坚持练习。</p></div>' +
      '<a class="btn ghost" href="#records">' + icon("plus") + '记录身体数据</a></div>' +
      '<div class="dash-grid"><section class="today-banner" aria-labelledby="today-title"><div class="today-content">' +
      '<span class="today-label"><i></i>' + (session ? "训练进行中" : done ? "今日已打卡" : "今日训练") + ' <span aria-hidden="true">/</span> ' + DAY_LONG[key] + '</span>' +
      '<h2 id="today-title">' + esc(next.short) + '</h2><p>' + esc(next.desc) + '</p>' +
      '<div class="today-details"><span>' + icon("clock") + '约 ' + next.duration + ' 分钟</span><span>' + icon("dumbbell") + esc(next.type) + '</span></div>' +
      '<div class="today-actions"><button type="button" class="btn lime" data-action="start-session" data-day="' + next.key + '">' + icon("play") + (session ? "继续训练" : "开始训练") + '</button>' +
      '<button type="button" class="btn today-secondary" data-action="open-day" data-day="' + key + '">查看动作 ' + icon("arrowRight") + '</button></div></div></section>' + weekPanel() +
      '<section class="dash-lessons"><div class="dash-panel-head"><div><span class="dash-kicker">MOVEMENT GUIDE</span><h2>今天先学这些动作</h2></div><a class="dash-link" href="#learn">全部教程 ' + icon("arrowRight") + '</a></div><div class="lesson-grid">' +
      featured.map(function (item) { return lessonCard(item.slug); }).join("") + '</div></section>' +
      '<section class="body-panel" aria-labelledby="body-title"><div class="dash-panel-head"><div><span class="dash-kicker">BODY LOG</span><h2 id="body-title">最近体测</h2></div><span class="panel-icon">' + icon("chart") + '</span></div>' +
      '<div class="body-reading"><strong>' + (latest ? latest.weight.toFixed(2) : "—") + '</strong><span> kg</span></div>' +
      '<div class="body-other"><span>体脂率 <strong>' + (latest && latest.bodyFat != null ? nm(latest.bodyFat, 1) + "%" : "—") + '</strong></span><span>BMI <strong>' + nm(latest ? bmiFor(latest.weight) : null, 1) + '</strong></span></div>' +
      '<a class="dash-link" href="#records">' + (latest ? fmtShort(latest.date) + ' 记录 · 查看趋势' : '添加首条记录') + ' ' + icon("arrowRight") + '</a></section></div>' +
      '<section class="dash-shortcuts"><button class="btn ghost" type="button" data-action="quick-log">' + icon("check") + '补记一次训练</button><a class="btn ghost" href="#nutrition">' + icon("food") + '记录今天的饮食</a></section>';
  }

  function lessonResults() {
    const words = learnQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const entries = Object.keys(STARTER.guides).filter(function (slug) {
      const guide = STARTER.guides[slug];
      const category = learnFilter === "全部" ||
        (learnFilter === "已学" && state.learned[slug]) ||
        (learnFilter === "新增" && STARTER.added.includes(slug)) ||
        guide.group === learnFilter;
      const preview = [guide.name, guide.en, guide.group, guide.gear, guide.aliases].join(" ").toLowerCase();
      return category && words.every(function (word) { return preview.includes(word); });
    });
    const cards = entries.length ? entries.map(lessonCard).join("") : '<div class="lesson-empty">' + icon("search") + '<p>' +
      (learnFilter === "已学" && !words.length ? "还没有已学动作。" : "没有符合条件的动作。") + '</p></div>';
    return '<p class="lesson-match" role="status">' + entries.length + ' 个动作</p><div class="lesson-grid library-grid">' + cards + '</div>';
  }

  function learnPage() {
    const count = Object.keys(STARTER.guides).filter(function (slug) { return state.learned[slug]; }).length;
    return pageHeading("MOVEMENT LIBRARY", "动作教程", "从徒手版本开始，动作做稳了再加重量。", '<span class="library-progress">' + icon("check") + '已学 ' + count + ' / ' + Object.keys(STARTER.guides).length + '</span>') +
      '<div class="lesson-toolbar"><div class="lesson-filters" role="group" aria-label="按类型筛选">' +
      ["全部", "新增", "下肢", "上肢", "核心", "有氧恢复", "热身", "放松", "已学"].map(function (filter) {
        const label = filter === "新增" ? "新增 " + STARTER.added.length : filter;
        return '<button type="button" data-action="lesson-filter" data-value="' + filter + '" aria-pressed="' + (filter === learnFilter) + '">' + label + '</button>';
      }).join("") + '</div><label class="lesson-search">' + icon("search") + '<input type="search" id="lesson-search" aria-label="搜索动作" placeholder="搜索动作" value="' + esc(learnQuery) + '"></label></div>' +
      '<div id="lesson-results">' + lessonResults() + '</div>';
  }

  function routineTutorials(slugs) {
    return '<div class="routine-tutorials">' + slugs.map(function (slug) {
      const guide = STARTER.guides[slug];
      return guide ? '<button type="button" data-action="open-guide" data-id="' + slug + '">' + icon("book") + esc(guide.name) + '</button>' : "";
    }).join("") + '</div>';
  }

  function openStarterGuide(slug) {
    const guide = STARTER.guides[slug];
    const links = [guide.video, guide.source].filter(Boolean);
    const opener = document.activeElement;
    modalRoot.innerHTML = '<dialog class="guide-dialog starter-guide" aria-labelledby="starter-title"><form method="dialog"><button class="guide-close" aria-label="关闭动作教学" autofocus>' + icon("x") + '</button></form>' +
      '<span class="dash-kicker">MOVEMENT GUIDE / ' + guide.group + '</span><h2 id="starter-title">' + esc(guide.name) + '</h2><p class="starter-guide-gear">' + esc(guide.gear) + '</p>' +
      '<div class="guide-poses tone-' + guide.tone + '">' + guide.positions.map(function (position, index) {
        return '<figure>' + guideArt(guide, index) + '<figcaption><strong>0' + (index + 1) + '</strong> ' + esc(position) + '</figcaption></figure>';
      }).join("") + '</div><ol class="starter-steps">' + guide.steps.map(function (step) { return '<li>' + esc(step) + '</li>'; }).join("") + '</ol>' +
      '<div class="starter-tips"><div><strong>常见错误</strong><p>' + esc(guide.mistake) + '</p></div><div><strong>更容易的做法</strong><p>' + esc(guide.alt) + '</p></div></div>' +
      '<div class="starter-guide-actions">' + links.map(function (link) {
        return '<a class="btn ghost" href="' + esc(link[1]) + '" target="_blank" rel="noopener noreferrer">' + icon("external") + esc(link[0]) + '</a>';
      }).join("") + '<button class="btn dark" type="button" data-learn-toggle>' + icon("check") + (state.learned[slug] ? "取消已学" : "标记已学") + '</button></div></dialog>';
    const dialog = modalRoot.querySelector("dialog");
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    let changed = false;
    dialog.querySelector("[data-learn-toggle]").addEventListener("click", function (event) {
      if (state.learned[slug]) delete state.learned[slug];
      else state.learned[slug] = true;
      changed = true;
      saveState();
      event.currentTarget.innerHTML = icon("check") + (state.learned[slug] ? "取消已学" : "标记已学");
      toast(state.learned[slug] ? "已标记为学过" : "已取消标记");
    });
    dialog.addEventListener("close", function () {
      modalRoot.innerHTML = "";
      document.body.style.overflow = previousOverflow;
      if (changed && !sessionRoot.firstChild && ["learn", "overview"].includes(currentPage())) {
        render({ preserveScroll: true });
        const newOpener = app.querySelector('[data-id="' + slug + '"]');
        (newOpener || app).focus({ preventScroll: true });
      } else if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    }, { once: true });
    dialog.showModal();
  }

  function todayKey() {
    return dayKeyOf(new Date());
  }

  function weekDateForDay(key) {
    const now = new Date();
    const offset = (DAY_KEYS.indexOf(key) - now.getDay() + 7) % 7;
    return addDays(now, offset);
  }

  /* ---------------------------------------------------------
     shared markup
     --------------------------------------------------------- */
  function pageHeading(eyebrow, title, description, actions) {
    return '<div class="page-heading">' +
      '<div><span class="eyebrow"><span class="dot"></span>' + esc(eyebrow) + "</span>" +
      "<h1>" + esc(title) + "</h1>" +
      (description ? "<p>" + esc(description) + "</p>" : "") +
      "</div>" +
      (actions ? '<div class="heading-actions">' + actions + "</div>" : "") +
      "</div>";
  }

  function metricTabs() {
    return '<div class="chart-tabs" role="tablist" aria-label="指标">' +
      Object.keys(METRICS).map(function (key) {
        return '<button type="button" role="tab" aria-selected="' + (chartMetric === key) + '" class="' +
          (chartMetric === key ? "active" : "") + '" data-action="set-metric" data-value="' + key + '">' +
          METRICS[key].label + "</button>";
      }).join("") +
      "</div>";
  }

  function rangeTabs() {
    return '<div class="chart-range" role="group" aria-label="时间范围">' +
      [["7", "7次"], ["30", "30次"], ["all", "全部"]].map(function (item) {
        return '<button type="button" class="' + (chartRange === item[0] ? "active" : "") +
          '" data-action="set-range" data-value="' + item[0] + '">' + item[1] + "</button>";
      }).join("") +
      "</div>";
  }

  function trendCard(extraClass) {
    const metric = METRICS[chartMetric];
    const points = chartPoints();
    const first = points.length ? Number(points[0].value) : null;
    const last = points.length ? Number(points[points.length - 1].value) : null;
    const diff = first != null && last != null ? last - first : null;
    return '<section class="card ' + (extraClass || "trend-card") + '">' +
      '<div class="card-head">' +
        '<div><span class="eyebrow">BODY TRENDS</span><h2>身体趋势</h2>' +
        '<div class="sub">' + esc(metric.label) + " · 单位 " + esc(metric.unit) + "</div></div>" +
        '<div class="chart-tools">' + metricTabs() + rangeTabs() + "</div>" +
      "</div>" +
      '<div class="chart-wrap" id="trend-chart" aria-label="' + esc(metric.label) + '趋势图"></div>' +
      '<div class="chart-foot">' +
        '<span class="legend"><i></i> 最新 <strong>' + (last == null ? "—" : last.toFixed(metric.decimals) + " " + metric.unit) + "</strong></span>" +
        "<span>区间变化 <strong>" + (diff == null ? "—" : signed(diff, metric.decimals, metric.unit)) + "</strong> · " + points.length + " 次记录</span>" +
        "<span>身体记录 · 可编辑</span>" +
      "</div>" +
      "</section>";
  }

  function metricCard(name, value, unit, statusText, statusClass, foot, spark, decimals) {
    return '<article class="metric-card card">' +
      '<div class="metric-head"><span class="metric-name">' + esc(name) + "</span>" +
      '<span class="metric-status ' + statusClass + '">' + esc(statusText) + "</span></div>" +
      '<div class="metric-value">' + value + "<span class=\"unit\">" + esc(unit) + "</span></div>" +
      '<div class="metric-foot">' + foot + "</div>" +
      (spark ? spark : "") +
      "</article>";
  }

  function getInsights() {
    const latest = latestMeasurement();
    const previous = previousMeasurement();
    const first = firstMeasurement();
    if (!latest) return [];
    const dWeight = previous ? latest.weight - previous.weight : 0;
    const days = previous ? Math.max(1, daysBetween(parseISO(previous.date), parseISO(latest.date))) : 0;
    const dMuscle = first && latest.skeletalMuscle != null && first.skeletalMuscle != null
      ? latest.skeletalMuscle - first.skeletalMuscle : null;
    const dFatMass = first && latest.fatMass != null && first.fatMass != null
      ? latest.fatMass - first.fatMass : null;

    const insights = [];
    if (dWeight > 0.6) {
      insights.push({
        title: dWeight.toFixed(2) + "kg 更像短期波动",
        text: days + " 天内增加 " + dWeight.toFixed(2) + "kg，脂肪增长不会这么快。先看 7 日均值，连续 3 天晨起空腹称重，再判断是否吃多。",
        tag: "先别焦虑"
      });
    } else if (dWeight < -0.2) {
      insights.push({
        title: "体重开始向下",
        text: "较上次下降 " + Math.abs(dWeight).toFixed(2) + "kg。保持当前热量缺口，不要为了更快而砍掉晚餐。",
        tag: "节奏正确"
      });
    } else {
      insights.push({
        title: "体重基本持平",
        text: "短期持平很正常。用 7 日均值和腰围判断趋势，每周下降 0.3–0.6kg 就是好节奏。",
        tag: "看周均值"
      });
    }

    insights.push({
      title: "肌肉率在升，脂肪量也在升",
      text: "骨骼肌率从 " + nm(first && first.skeletalMuscle, 1) + "% 到 " + nm(latest.skeletalMuscle, 1) + "%，脂肪量 " +
        (dFatMass == null ? "—" : signed(dFatMass, 1, "kg")) + "。这是轻微热量盈余的信号：蛋白质守住，晚餐主食先减 1/4。",
      tag: "重组期"
    });

    insights.push({
      title: "固定 8kg 的破局",
      text: "第 3 周起用 3 秒离心、底部停顿、单侧动作；腿部可以背包装书加负荷。不要只靠增加次数。",
      tag: "渐进超负荷"
    });

    insights.push({
      title: "3 项异常需要看原报告",
      text: "体脂秤读数仅用于观察趋势，不能用单次读数作判断。",
      tag: "数据提示"
    });

    return insights;
  }

  /* ---------------------------------------------------------
     overview page
     --------------------------------------------------------- */
  function overviewPage() {
    const latest = latestMeasurement();
    const previous = previousMeasurement();
    if (!latest) {
      return pageHeading("OVERVIEW", "身体总览", "先添加一条身体记录，趋势就会出现在这里。",
        '<a class="btn dark" href="#records">' + icon("plus") + "添加记录</a>") +
        '<div class="card" style="padding:40px;text-align:center;color:var(--muted)">还没有身体数据。</div>';
    }

    const bmi = bmiFor(latest.weight);
    const dWeight = previous ? latest.weight - previous.weight : 0;
    const goalStart = state.profile.goalStartWeight || latest.weight;
    const target = state.profile.targetWeight || 74;
    const remaining = latest.weight - target;
    const goalProgress = clamp(((goalStart - latest.weight) / Math.max(0.1, goalStart - target)) * 100, 0, 100);
    const todayPlan = getDayPlan(todayKey());
    const todayDone = latestWorkoutOn(toISO(new Date()));
    const active = activeSession();
    const weekDone = recentWorkoutCount();
    const muscleChange = previous && latest.skeletalMuscle != null && previous.skeletalMuscle != null
      ? latest.skeletalMuscle - previous.skeletalMuscle : null;
    const fatChange = latest.fatMass != null && firstMeasurement() && firstMeasurement().fatMass != null
      ? latest.fatMass - firstMeasurement().fatMass : null;
    const weightSpark = window.LeanCharts ? window.LeanCharts.sparkline(sparkValues("weight")) : "";
    const bmiSpark = window.LeanCharts ? window.LeanCharts.sparkline(measurementsAsc().map(function (m) {
      return bmiFor(m.weight);
    }).filter(function (v) { return v != null; }).slice(-7)) : "";
    const fatSpark = window.LeanCharts ? window.LeanCharts.sparkline(sparkValues("bodyFat")) : "";
    const muscleSpark = window.LeanCharts ? window.LeanCharts.sparkline(sparkValues("skeletal")) : "";
    const fatMassSpark = window.LeanCharts ? window.LeanCharts.sparkline(sparkValues("fatMass")) : "";
    const insights = getInsights();

    const todayStatus = todayDone ? "已完成" : active && active.dayKey === todayPlan.key ? "进行中" : "计划中";
    const todayButton = todayDone ? "再练一次" : active && active.dayKey === todayPlan.key ? "继续训练" : "开始训练";
    const todayPreview = todayPlan.exercises.slice(0, 3).map(function (exercise) {
      return "<li><span>" + esc(exercise.name) + "</span></li>";
    }).join("");

    const weekTiles = [];
    for (let i = 0; i < 7; i += 1) {
      const date = addDays(new Date(), i);
      const iso = toISO(date);
      const key = dayKeyOf(date);
      const plan = getDayPlan(key);
      const done = !!workoutFor(iso, key);
      const classes = ["day-tile"];
      if (iso === toISO(new Date())) classes.push("is-today");
      if (done) classes.push("is-done");
      weekTiles.push('<button type="button" class="' + classes.join(" ") + '" data-action="open-day" data-day="' + key + '">' +
        '<span class="tile-day"><span>' + DAY_LONG[key] + (iso === toISO(new Date()) ? " · 今天" : "") + "</span><span class=\"tile-date\">" + fmtShort(iso) + "</span></span>" +
        "<h3>" + esc(plan.short) + "</h3>" +
        '<span class="tile-meta">' + plan.duration + " 分钟 · " + esc(plan.type) + "</span>" +
        (done ? '<span class="tile-check">' + icon("check") + "</span>" : "") +
        "</button>");
    }

    return pageHeading("OVERVIEW", "把身体，练成作品。", "所有数据只保存在这台设备。今天先把训练完成，再谈体重。",
      '<a class="btn ghost" href="#records">' + icon("plus") + "记录体重</a>" +
      '<a class="btn dark" href="#training">' + icon("play") + "去训练</a>") +

      '<section class="overview-hero">' +
        '<div class="weight-card">' +
          '<span class="weight-ghost" aria-hidden="true">' + latest.weight.toFixed(0) + "</span>" +
          '<div class="weight-top">' +
            '<span class="eyebrow on-dark"><span class="dot"></span> 当前身体状态</span>' +
            '<span class="updated">最近记录<br>' + fmtShort(latest.date) + " · 最新读数</span>" +
          "</div>" +
          '<div class="weight-main">' +
            '<div class="weight-label">体重 / BODY WEIGHT</div>' +
            '<div class="weight-value">' + latest.weight.toFixed(2) + '<span class="unit">kg</span></div>' +
            '<div class="weight-delta">' +
              '<span class="delta-badge ' + (dWeight <= 0 ? "down" : "") + '">' +
                (dWeight > 0 ? "↑ " : dWeight < 0 ? "↓ " : "→ ") + Math.abs(dWeight).toFixed(2) + " kg" +
              "</span>" +
              '<span class="delta-note">较上次 ' + (previous ? fmtShort(previous.date) : "—") + " · 单次读数</span>" +
            "</div>" +
          "</div>" +
          '<div class="weight-stats">' +
            '<div class="weight-stat"><div class="label">BMI</div><div class="value">' + nm(bmi, 1) + '<small>' + (bmi >= 24 ? "偏高" : "标准") + "</small></div></div>" +
            '<div class="weight-stat"><div class="label">体脂率</div><div class="value">' + nm(latest.bodyFat, 1) + '<small>%</small></div></div>' +
            '<div class="weight-stat"><div class="label">骨骼肌率</div><div class="value">' + nm(latest.skeletalMuscle, 1) + '<small>%</small></div></div>' +
          "</div>" +
          '<div class="weight-goal">' +
            '<div class="goal-line"><span>12 周目标 <strong>' + target.toFixed(1) + ' kg</strong> / 体脂 ' + state.profile.targetBodyFat + '%</span>' +
            "<span>还差 <strong>" + (remaining > 0 ? remaining.toFixed(2) : "0.00") + " kg</strong></span></div>" +
            '<div class="goal-track"><span style="width:' + goalProgress.toFixed(1) + '%"></span></div>' +
          "</div>" +
        "</div>" +

        '<aside class="today-card" data-day="' + esc(todayPlan.code.split(" ")[0]) + '">' +
          '<div class="today-top"><span class="eyebrow">TODAY / ' + DAY_LONG[todayKey()] + '</span>' +
            '<span class="status">' + todayStatus + "</span></div>" +
          "<h2>" + planTitle(todayPlan.name) + "</h2>" +
          '<div class="today-meta"><span>' + icon("clock") + todayPlan.duration + " 分钟</span><span>" + icon("flame") + todayPlan.kcal + " kcal</span><span>RPE " + esc(todayPlan.rpe) + "</span></div>" +
          '<ul class="today-preview">' + todayPreview + "</ul>" +
          (todayDone ? '<div class="today-done">' + icon("check") + "今天已完成" +
            (todayDone.duration > 0 ? " · " + Math.max(1, Math.round(todayDone.duration / 60)) + " 分钟" : "") +
            (Number.isFinite(todayDone.sets) ? " · " + todayDone.sets + " 组" : "") + "</div>" : "") +
          '<button type="button" class="btn dark wide" data-action="start-session" data-day="' + todayPlan.key + '">' +
            icon("play") + todayButton + "</button>" +
        "</aside>" +
      "</section>" +

      '<section class="metric-grid">' +
        metricCard("BMI", nm(bmi, 1), "", bmi >= 24 ? "偏高" : "标准", bmi >= 24 ? "warn" : "good",
          "目标 <strong>≤ 24</strong> · 按 " + state.profile.height + "cm 计算", bmiSpark) +
        metricCard("体脂率", nm(latest.bodyFat, 1), "%", Number(latest.bodyFat) >= 20 ? "偏高" : "达标", Number(latest.bodyFat) >= 20 ? "warn" : "good",
          "目标 <strong>17%</strong> · 减脂期", fatSpark) +
        metricCard("骨骼肌率", nm(latest.skeletalMuscle, 1), "%", muscleChange != null && muscleChange > 0 ? "上升" : "观察", muscleChange != null && muscleChange > 0 ? "good" : "warn",
          "较上次 <strong>" + (muscleChange == null ? "—" : signed(muscleChange, 1, "pp")) + "</strong> · 保住肌肉", muscleSpark) +
        metricCard("脂肪量", nm(latest.fatMass, 1), "kg", "需关注", "hot",
          "较 7 次前 <strong>" + (fatChange == null ? "—" : signed(fatChange, 1, "kg")) + "</strong> · 体脂秤估算", fatMassSpark) +
      "</section>" +

      '<section class="overview-lower">' +
        trendCard() +
        '<aside class="insight-card card">' +
          '<div class="card-head" style="margin-bottom:4px"><div><span class="eyebrow">COACH NOTES</span><h2>教练解读</h2></div>' +
            '<span class="pill dark">' + getInsights().length + " 条</span></div>" +
          '<div class="insight-list">' +
            insights.map(function (item, index) {
              return '<div class="insight-item"><span class="insight-num">0' + (index + 1) + "</span><div><h3>" + esc(item.title) +
                "</h3><p>" + esc(item.text) + '</p><span class="tag">' + esc(item.tag) + "</span></div></div>";
            }).join("") +
          "</div>" +
          '<div class="insight-focus"><span class="eyebrow">THIS WEEK / 只盯三件事</span>' +
            "<p>蛋白质 <strong>140g</strong> · 力量 <strong>5 次</strong> · 日均 <strong>7,000 步</strong></p></div>" +
        "</aside>" +
      "</section>" +

      '<section class="week-card card">' +
        '<div class="week-head"><div><span class="eyebrow">RHYTHM</span><h2>接下来 7 天</h2></div>' +
          "<p>近 7 天已完成 <strong>" + weekDone + "/6</strong> 次训练 · 恢复日也算执行</p></div>" +
        '<div class="week-grid">' + weekTiles.join("") + "</div>" +
      "</section>";
  }

  /* ---------------------------------------------------------
     training page
     --------------------------------------------------------- */
  function daySelector() {
    return '<div class="day-selector" role="tablist" aria-label="选择训练日">' +
      DAY_ORDER.map(function (key) {
        const plan = getDayPlan(key);
        const classes = ["day-pick"];
        if (key === selectedDay) classes.push("is-active");
        if (key === todayKey()) classes.push("is-today");
        return '<button type="button" role="tab" aria-selected="' + (key === selectedDay) + '" class="' + classes.join(" ") +
          '" data-action="select-day" data-day="' + key + '"><span class="dp-day">' + DAY_LONG[key] + "</span><strong>" +
          esc(plan.short) + "</strong><small>" + plan.duration + " 分钟</small></button>";
      }).join("") +
      "</div>";
  }

  function workspaceTraining() {
    const plan = getDayPlan(selectedDay);
    const active = activeSession();
    const resume = active && active.dayKey === selectedDay;
    const done = workoutFor(toISO(new Date()), selectedDay);
    return pageHeading("DAILY WORKOUT", "每日训练", "每次预留 45–50 分钟；状态一般时，做短一点也算。",
      '<button class="btn ghost" type="button" data-action="quick-log">' + icon("check") + '补记训练</button>') +
      daySelector() + '<section class="training-summary"><div><span class="dash-kicker">' + DAY_LONG[selectedDay] + ' / ' + (done ? "已打卡" : plan.type) + '</span><h2>' + esc(plan.short) + '</h2><p>' + esc(plan.desc) + '</p></div>' +
      '<button class="btn lime" type="button" data-action="start-session" data-day="' + plan.key + '">' + icon("play") + (resume ? "继续训练" : "开始训练") + '</button></section>' +
      '<div class="training-timeline"><div><strong>' + plan.times[0] + ' 分钟 · 热身</strong><span>慢走、活动肩髋踝，空手练一下今天的动作。</span>' + routineTutorials(["shoulderRoll", "ankleRock"]) +
      '</div><div><strong>' + plan.times[1] + ' 分钟 · 主练</strong><span>按下面顺序做，动作稳比做满更重要。</span></div><div><strong>' + plan.times[2] + ' 分钟 · 放松</strong><span>慢走、轻拉伸，恢复平稳呼吸。</span>' + routineTutorials(["calfStretch", "figureFour"]) + '</div></div>' +
      '<p class="training-note">' + icon("info") + esc(plan.note) + '</p>' +
      plan.blocks.map(function (block) {
        return '<section class="training-block"><div class="dash-panel-head"><div><span class="dash-kicker">BLOCK ' + block.letter + '</span><h2>' + block.title + '</h2></div><span class="exercise-count">' + block.exercises.length + ' 个动作</span></div>' +
          block.exercises.map(function (exercise) {
            const guide = STARTER.guides[exercise.slug];
            return '<article class="training-row"><span class="training-number">' + pad2(exercise.num) + '</span><div class="training-row-main"><h3>' + esc(exercise.name) + (exercise.slug === "grip" ? ' <small>可选</small>' : '') + '</h3><p>' + esc(exercise.cue) + '</p></div>' +
              '<div class="training-dose"><strong>' + exercise.sets + ' 组 × ' + esc(exercise.reps) + '</strong><span>' + (exercise.rest ? '组间休息 ' + exercise.rest + ' 秒' : '按舒适速度') + '</span></div>' +
              '<button class="btn ghost" type="button" data-action="open-guide" data-id="' + exercise.slug + '" aria-label="学习' + esc(guide.name) + '">' + icon("book") + '教程</button></article>';
          }).join("") + '</section>';
      }).join("");
  }

  function workspacePlan() {
    const week = weekStatus();
    return pageHeading("WEEKLY PROGRAM", "每周计划", "周二、周四、周日练全身力量；其他天安排室内有氧或轻恢复。") +
      '<div class="schedule-list">' + week.dates.map(function (day) {
        const plan = PLAN[day.key];
        return '<button type="button" class="schedule-row' + (day.today ? ' is-today' : '') + '" data-action="open-day" data-day="' + day.key + '"><span class="schedule-date">' + DAY_LONG[day.key] + '<small>' + fmtShort(day.date) + '</small></span><span class="schedule-name"><strong>' + esc(plan.short) + '</strong><small>' + esc(plan.focus) + '</small></span>' +
          '<span class="schedule-meta">' + (day.done ? icon("check") + '已打卡' : plan.type) + ' · ' + plan.duration + ' 分钟</span>' + icon("chevronRight") + '</button>';
      }).join("") + '</div><section class="progression"><div class="dash-panel-head"><div><span class="dash-kicker">FIRST FOUR WEEKS</span><h2>前四周怎么进阶</h2></div></div><div class="progression-grid">' +
      [["01", "先学动作", "每个力量动作先做 1–2 组。8 kg 太重就徒手、用水瓶，或改做教程里的替代动作。"],
        ["02", "先稳定次数", "能稳稳做完、第二天恢复良好，再逐步做到计划组数。每组留 2–4 次余力。"],
        ["03", "每次只加一点", "组数稳定后，可每组多 1–2 次，或放慢下放速度；不同时加量。"],
        ["04", "按恢复调整", "如果累积疲劳，把组数减一些或休息一天；状态好就维持，不用勉强加量。"]].map(function (item) {
        return '<article><span>' + item[0] + '</span><h3>' + item[1] + '</h3><p>' + item[2] + '</p></article>';
      }).join("") + '</div></section>';
  }

  function workspaceNutrition() {
    const today = toISO(new Date());
    return pageHeading("MEAL LOG", "饮食记录", "先记录实际吃了什么，再按饥饿感、训练状态和几周趋势调整。") +
      '<div class="meal-layout"><section class="form-card card"><div class="form-head"><div><span class="dash-kicker">TODAY’S MEALS</span><h2>三餐与加餐</h2></div></div>' +
      '<form id="meal-form" class="record-form"><div class="field full"><label for="meal-date">日期</label><input id="meal-date" name="date" type="date" value="' + today + '" max="' + today + '" required></div>' +
      [["breakfast", "早餐", "例如：两块鸡小胸、一杯咖啡"], ["lunch", "午餐", "例如：米饭、炒青菜、清蒸鱼"], ["dinner", "晚餐", "例如：米饭、家常豆腐、炒时蔬"], ["extra", "加餐 / 备注", "水果、酸奶、饮料或训练后的感受"]].map(function (field) {
        return '<div class="field full"><label for="meal-' + field[0] + '">' + field[1] + '</label><textarea id="meal-' + field[0] + '" name="' + field[0] + '" maxlength="250" placeholder="' + field[2] + '">' + esc((state.meals[today] || {})[field[0]] || "") + '</textarea></div>';
      }).join("") + '<div class="form-actions"><button type="submit" class="btn dark">' + icon("check") + '保存饮食</button></div></form></section>' +
      '<aside class="meal-notes"><span class="dash-kicker">KEEP IT SIMPLE</span><h2>家常饭怎么搭</h2><h3>早餐</h3><p>鸡小胸和咖啡可以保留。容易饿或早上要训练，可以搭份水果、燕麦或全麦面包。</p>' +
      '<h3>午餐和晚餐</h3><p>米饭不用取消。家常菜里留意有没有蔬菜和蛋白质来源，比如鱼、蛋、瘦肉或豆腐。</p><h3>看趋势再调整</h3><p>暂不预设热量和体脂目标。先观察几周，再结合体重、腰围和训练状态调整份量。</p>' +
      '<h3>最近饮食记录</h3><div class="meal-history">' + (Object.keys(state.meals).sort().reverse().slice(0, 10).map(function (date) {
        return '<button class="btn ghost small" type="button" data-action="meal-date" data-date="' + esc(date) + '">' + fmtLong(date) + '</button>';
      }).join("") || '<p>暂时没有记录。</p>') + '</div></aside></div>';
  }

  function fillMeals(date) {
    const form = document.getElementById("meal-form");
    if (!form) return;
    form.elements.date.value = date;
    ["breakfast", "lunch", "dinner", "extra"].forEach(function (field) {
      form.elements[field].value = (state.meals[date] || {})[field] || "";
    });
  }

  function quickLog() {
    const today = toISO(new Date());
    modalRoot.innerHTML = '<dialog class="guide-dialog starter-guide quick-dialog" aria-labelledby="quick-title"><form method="dialog"><button class="guide-close" aria-label="关闭补记">' + icon("x") + '</button></form>' +
      '<span class="dash-kicker">TRAINING LOG</span><h2 id="quick-title">补记一次训练</h2><form class="record-form" id="quick-log-form">' +
      '<div class="field full"><label for="quick-date">训练日期</label><input type="date" id="quick-date" name="date" max="' + today + '" value="' + today + '" required></div>' +
      '<div class="field"><label for="quick-type">训练类型</label><select name="dayKey" id="quick-type">' + DAY_ORDER.map(function (key) {
        return '<option value="' + key + '"' + (key === todayKey() ? ' selected' : '') + '>' + esc(PLAN[key].short) + '</option>';
      }).join("") + '</select></div><div class="field"><label for="quick-duration">实际分钟数</label><input type="number" id="quick-duration" name="minutes" min="1" max="300" step="1" required></div>' +
      '<div class="field full"><label for="quick-note">训练备注（可选）</label><textarea name="note" id="quick-note" maxlength="180" placeholder="例如：深蹲用徒手，做了 2 组"></textarea></div>' +
      '<div class="form-actions"><button type="submit" class="btn dark">' + icon("check") + '保存打卡</button></div></form></dialog>';
    const dialog = modalRoot.querySelector("dialog");
    dialog.addEventListener("close", function () { modalRoot.innerHTML = ""; }, { once: true });
    dialog.showModal();
  }

  function trainingPage() {
    const plan = getDayPlan(selectedDay);
    const isToday = selectedDay === todayKey();
    const done = isToday ? workoutFor(toISO(new Date()), selectedDay) : null;
    const active = activeSession();
    const startLabel = active && active.dayKey === selectedDay ? "继续训练" : done ? "再练一次" : "开始训练";
    const status = done ? "已完成" : isToday ? "今日计划" : "预览模式";
    const warmupMinutes = Math.max(4, Math.round(plan.duration * 0.12));
    const cooldownMinutes = plan.type === "恢复" ? 5 : 5;
    const mainMinutes = Math.max(10, plan.duration - warmupMinutes - cooldownMinutes);

    return pageHeading("TRAINING", "今天，练什么？", "一周 6 练 + 1 次恢复。每次 45–60 分钟，固定器械也能持续进步。",
      '<a class="btn ghost" href="#plan">' + icon("calendar") + "查看周计划</a>") +
      daySelector() +

      '<section class="session-layout">' +
        '<div class="session-hero card">' +
          '<span class="session-code">' + esc(plan.code) + "</span>" +
          '<div class="session-hero-top"><span class="eyebrow on-dark"><span class="dot"></span>' + (isToday ? "TODAY" : "PREVIEW") + " / " + DAY_LONG[selectedDay] + "</span>" +
            '<span class="pill ' + (done ? "lime" : "") + '">' + status + "</span></div>" +
          "<h2>" + planTitle(plan.name) + "</h2>" +
          '<p class="session-desc">' + esc(plan.desc) + "</p>" +
          '<div class="session-focus-list"><span class="session-focus-label">FOCUS / 今日焦点</span>' + plan.focus.split(" / ").map(function (item, index) {
            return '<span class="session-focus-item"><em>0' + (index + 1) + "</em>" + esc(item) + "</span>";
          }).join("") + "</div>" +
          '<div class="session-specs">' +
            '<span class="spec"><strong>' + plan.duration + "</strong> 分钟</span>" +
            '<span class="spec"><strong>' + plan.totalSets + "</strong> 组</span>" +
            '<span class="spec"><strong>' + plan.kcal + "</strong> kcal</span>" +
            '<span class="spec"><strong>' + esc(plan.rpe) + "</strong> RPE</span>" +
          "</div>" +
          '<div class="session-hero-actions">' +
            '<button type="button" class="btn lime" data-action="start-session" data-day="' + plan.key + '">' + icon("play") + startLabel + "</button>" +
            '<span class="note">' + esc(plan.equipment) + "</span>" +
          "</div>" +
        "</div>" +

        '<aside class="structure-card card">' +
          '<span class="eyebrow">SESSION FLOW</span>' +
          "<h3>训练结构</h3>" +
          '<div class="timeline">' +
            '<div class="timeline-item"><span class="timeline-dot"></span><div class="timeline-copy"><strong>热身</strong><span>快走 + 关节活动 + 轻激活</span></div><span class="timeline-time">' + warmupMinutes + "′</span></div>" +
            '<div class="timeline-item"><span class="timeline-dot"></span><div class="timeline-copy"><strong>' + (plan.type === "恢复" ? "有氧 / 活动度" : "主训练") + "</strong><span>" + (plan.type === "恢复" ? "低强度，能正常说话" : plan.focus + " · 保留 2 次余力") + '</span></div><span class="timeline-time">' + mainMinutes + "′</span></div>" +
            '<div class="timeline-item"><span class="timeline-dot"></span><div class="timeline-copy"><strong>冷身</strong><span>慢走 + 目标肌群拉伸</span></div><span class="timeline-time">' + cooldownMinutes + "′</span></div>" +
          "</div>" +
          '<div class="coach-note"><strong>教练提示：</strong>' + esc(plan.note) + "</div>" +
        "</aside>" +
      "</section>" +

      plan.blocks.map(function (block, blockIndex) {
        return '<section class="exercise-section">' +
          '<div class="block-head"><span class="block-letter">' + esc(block.letter) + "</span><h2>" + esc(block.title) +
            '</h2><span class="count">' + block.exercises.length + " 个动作</span></div>" +
          '<div class="exercise-list">' +
            block.exercises.map(function (exercise) {
              const globalIndex = plan.exercises.indexOf(exercise) + 1;
              return '<article class="exercise-row">' +
                '<span class="ex-num">' + pad2(globalIndex) + "</span>" +
                '<div class="ex-body"><div class="ex-title"><h3>' + esc(exercise.name) + "</h3></div>" +
                  '<div class="ex-muscles">' +
                    '<span class="muscle-pill ' + (exercise.primary.length ? "primary" : "mobility") + '"><em>' + (exercise.primary.length ? "主要" : "部位") + "</em>" + esc(primaryText(exercise)) + "</span>" +
                    (secondaryText(exercise) ? '<span class="muscle-pill secondary"><em>协同</em>' + esc(secondaryText(exercise)) + "</span>" : "") +
                  "</div>" +
                  '<p class="ex-cue">' + esc(exercise.cue) + "</p>" +
                  '<div class="ex-meta"><span>休息 ' + (exercise.rest ? exercise.rest + " 秒" : "无") + "</span><span>节奏 " + esc(exercise.tempo) + "</span><span>RPE " + esc(exercise.rpe) + "</span></div>" +
                  '<div class="ex-alt"><strong>替代：</strong>' + esc(exercise.alt) + "</div>" +
                  '<button type="button" class="guide-link" data-action="open-guide" data-id="' + exercise.id + '" aria-label="查看 ' + esc(exercise.name) + ' 的动作教学">' + icon(videosFor(exercise).length ? "play" : "book") + (videosFor(exercise).length ? "视频演示 · 动作拆解" : "动作教学 · 演示与拆解") + "</button>" +
                "</div>" +
                '<div class="ex-scheme"><div class="sets">' + exercise.sets + '<span>组</span></div><div class="reps">' + esc(exercise.reps) + '</div><div class="rest">休息 ' + (exercise.rest || 0) + "s</div></div>" +
              "</article>";
            }).join("") +
          "</div>" +
        "</section>";
      }).join("") +

      '<div class="card" style="margin-top:16px;padding:19px 21px;display:flex;align-items:center;gap:12px;flex-wrap:wrap">' +
        '<span class="pill lime">' + icon("spark") + "今天的关键</span>" +
        '<span style="font-size:12.5px;color:var(--muted);line-height:1.65;flex:1;min-width:240px">' +
          (plan.type === "恢复"
            ? "恢复日不要加练。完成 25–30 分钟快走和活动度，晚上睡够 7 小时。"
            : "每组结束保留 2 次余力。动作质量 > 次数；8kg 不够重时，先放慢离心，而不是甩起来。") +
        "</span>" +
        '<a class="btn dark small" href="#plan">' + icon("target") + "渐进规则</a>" +
      "</div>";
  }

  /* ---------------------------------------------------------
     records page
     --------------------------------------------------------- */
  function historyRows() {
    const asc = measurementsAsc();
    return asc.map(function (m, index) {
      return Object.assign({}, m, { delta: index ? m.weight - asc[index - 1].weight : null });
    }).reverse().slice(0, 8);
  }

  function recordForm(latest) {
    latest = state.measurements.find(function (item) { return item.date === toISO(new Date()); }) || null;
    return '<section class="form-card card" id="measure-form-card">' +
      '<div class="form-head"><div><span class="eyebrow">NEW ENTRY</span><h2>记录身体数据</h2>' +
        '<p class="form-sub">建议晨起空腹、排便后测；同一台秤，减少误差。</p></div></div>' +
      '<form id="measure-form" class="record-form" autocomplete="off">' +
        '<div class="field full"><label for="record-date">日期</label><input id="record-date" name="date" type="date" max="' + toISO(new Date()) + '" value="' + toISO(new Date()) + '" required></div>' +
        '<div class="field"><label for="measure-weight">体重 <span>kg</span></label><div class="input-wrap"><input id="measure-weight" class="has-unit" name="weight" type="number" step="0.01" min="35" max="220" value="' + (latest ? latest.weight.toFixed(2) : "") + '" required><span class="unit">kg</span></div></div>' +
        '<div class="field"><label for="measure-bodyfat">体脂率 <span>%</span></label><div class="input-wrap"><input class="has-unit" id="measure-bodyfat" name="bodyFat" type="number" step="0.1" min="3" max="65" value="' + (latest && latest.bodyFat != null ? latest.bodyFat : "") + '"><span class="unit">%</span></div></div>' +
        '<div class="field"><label for="measure-muscle">骨骼肌率 <span>%</span></label><div class="input-wrap"><input class="has-unit" id="measure-muscle" name="skeletalMuscle" type="number" step="0.1" min="15" max="70" value="' + (latest && latest.skeletalMuscle != null ? latest.skeletalMuscle : "") + '"><span class="unit">%</span></div></div>' +
        '<div class="field"><label for="measure-fatmass">脂肪量 <span>kg</span></label><div class="input-wrap"><input class="has-unit" id="measure-fatmass" name="fatMass" type="number" step="0.1" min="1" max="100" value="' + (latest && latest.fatMass != null ? latest.fatMass : "") + '"><span class="unit">kg</span></div></div>' +
        '<div class="field"><label for="measure-waist">腰围 <span>cm，可选</span></label><div class="input-wrap"><input class="has-unit" id="measure-waist" name="waist" type="number" step="0.5" min="40" max="200" value="' + (latest && latest.waist != null ? latest.waist : "") + '"><span class="unit">cm</span></div></div>' +
        '<div class="field"><label for="measure-mass">肌肉量 <span>kg，可选</span></label><div class="input-wrap"><input class="has-unit" id="measure-mass" name="muscleMass" type="number" step="0.1" min="1" max="180" value="' + (latest && latest.muscleMass != null ? latest.muscleMass : "") + '"><span class="unit">kg</span></div></div>' +
        '<div class="field"><label for="measure-height">身高 <span>cm，可选</span></label><div class="input-wrap"><input class="has-unit" id="measure-height" name="height" type="number" step="0.1" min="80" max="250" value="' + (Number(state.profile.height) || "") + '"><span class="unit">cm</span></div></div>' +
        '<div class="field full"><label for="measure-note">备注 <span>可选</span></label><textarea id="measure-note" name="note" maxlength="120" placeholder="睡眠、饮食、训练状态……">' + esc(latest && latest.note || "") + '</textarea></div>' +
        '<div class="bmi-preview"><span>当前 BMI</span><strong id="bmi-preview-value">' + nm(bmiFor(latest ? latest.weight : null), 1) + '</strong><span>按身高与体重计算</span></div>' +
        '<div class="form-actions"><button class="btn dark" type="submit">' + icon("check") + '保存记录</button><button class="btn ghost" type="button" data-action="reset-form">重置</button></div>' +
      "</form>" +
      '<div class="fine-print" style="margin-top:16px">体脂秤读数用于观察趋势，不作为诊断。</div>' +
    "</section>";
  }

  function calendarCard() {
    const today = new Date();
    const start = addDays(today, -27);
    const leading = (start.getDay() + 6) % 7;
    const measureDates = {};
    state.measurements.forEach(function (m) { measureDates[m.date] = true; });
    const workoutDates = {};
    state.workouts.filter(BOARD.hasWorkout).forEach(function (w) { workoutDates[w.date] = true; });
    const cells = [];
    for (let i = 0; i < leading; i += 1) cells.push('<span class="cal-day out"></span>');
    let workouts = 0;
    for (let i = 0; i < 28; i += 1) {
      const date = addDays(start, i);
      const iso = toISO(date);
      const hasWorkout = !!workoutDates[iso];
      if (hasWorkout) workouts += 1;
      const classes = ["cal-day"];
      if (hasWorkout) classes.push("has-workout");
      if (measureDates[iso]) classes.push("has-measure");
      if (iso === toISO(today)) classes.push("today");
      cells.push('<div class="' + classes.join(" ") + '">' + date.getDate() +
        (hasWorkout || measureDates[iso] ? '<span class="cal-mark"></span>' : "") + "</div>");
    }
    while (cells.length % 7 !== 0) cells.push('<span class="cal-day out"></span>');

    return '<section class="calendar-card card">' +
      '<div class="calendar-head"><div><span class="eyebrow">CONSISTENCY</span><h2>过去 4 周</h2>' +
        '<p class="sub">' + workouts + " 天有训练记录 · 训练完成会自动标记</p></div>" +
        '<div class="calendar-legend"><span><i class="legend-dot done"></i>训练</span><span><i class="legend-dot"></i>身体记录</span><span><i class="legend-dot today"></i>今天</span></div>' +
      "</div>" +
      '<div class="calendar-weekdays"><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span><span>日</span></div>' +
      '<div class="calendar-grid">' + cells.join("") + "</div>" +
    "</section>";
  }

  function workoutHistoryCard() {
    const workouts = sortedWorkouts().slice(0, 8);
    return '<section class="workout-card card">' +
      '<div class="history-head"><div><span class="eyebrow">SESSIONS</span><h2>训练记录</h2>' +
        '<p class="sub">完成训练后自动出现在这里，也可以按天回看。</p></div>' +
        '<span class="pill">' + state.workouts.filter(BOARD.hasWorkout).length + " 次</span></div>" +
      (workouts.length ? '<div class="workout-list">' + workouts.map(function (workout) {
        const plan = savedPlan(workout);
        const exercises = Array.isArray(workout.exercises) ? workout.exercises.filter(BOARD.logged) : [];
        const details = [
          workout.duration > 0 ? Math.max(1, Math.round(workout.duration / 60)) + " 分钟" : "",
          workout.note || ""
        ].filter(Boolean).join(" · ");
        return '<div class="workout-item">' +
          '<span class="w-date"><strong>' + fmtShort(workout.date) + "</strong><span>" + DAY_CN[parseISO(workout.date).getDay()] + "</span></span>" +
          '<div class="w-main"><strong>' + esc(workout.title || plan.name) + "</strong>" +
          (details ? "<span>" + esc(details) + "</span>" : "") +
          (exercises.length ? '<details class="w-exercises"><summary>' + exercises.length + ' 个动作</summary><ul>' +
            exercises.map(function (exercise) {
              return "<li><span>" + esc(exercise.name) + "</span><span>" + esc(exercise.reps) + (exercise.unit === "seconds" ? " 秒" : " 次") + " × " + esc(exercise.sets) + " 组</span></li>";
            }).join("") + "</ul></details>" : "") + "</div>" +
          '<span class="w-meta">' + (exercises.length ? '<strong>' + esc(workout.sets) + '</strong> 组' : workout.manual ? "手动补记" : '<strong>' + workout.sets + "</strong> / " + workout.totalSets + " 组") + "</span>" +
          '<button type="button" class="row-del" aria-label="删除这次训练" data-action="delete-workout" data-id="' + esc(workout.id) + '">' + icon("trash") + "</button>" +
        "</div>";
      }).join("") + "</div>" : '<div class="empty-history">还没有训练记录。<br>去「训练」完成第一次，日历会自动点亮。</div>') +
    "</section>";
  }

  function recordsPage() {
    const latest = latestMeasurement();
    const previous = previousMeasurement();
    const first = firstMeasurement();
    if (!latest) {
      return pageHeading("TRACKING", "记录与打卡", "先添加一条身体数据。",
        '<button class="btn ghost" data-action="quick-log" type="button">' + icon("check") + '补记训练</button><button class="btn ghost" type="button" data-action="export-data">' + icon("download") + "导出 JSON</button>") +
        syncStrip() + recordForm(null) + calendarCard() + workoutHistoryCard();
    }
    const bmi = bmiFor(latest.weight);
    const dPrev = previous ? latest.weight - previous.weight : null;
    const dFirst = first && previous ? latest.weight - first.weight : null;
    const rows = historyRows();

    return pageHeading("TRACKING", "记录与打卡", "看几周的变化，不用纠结一次体脂秤读数。",
      '<button class="btn ghost" type="button" data-action="quick-log">' + icon("check") + '补记训练</button><button class="btn dark" type="button" data-action="scroll-form">' + icon("plus") + "记录体测</button>") +
      syncStrip() +
      '<section class="summary-strip">' +
        '<article class="summary-card card"><span class="label">当前体重</span><div class="value">' + latest.weight.toFixed(2) + '<small>kg</small></div><div class="desc">较上次 <strong>' + (dPrev == null ? "—" : signed(dPrev, 2, "kg")) + "</strong></div></article>" +
        '<article class="summary-card card"><span class="label">体脂率</span><div class="value">' + nm(latest.bodyFat, 1) + '<small>%</small></div><div class="desc">体脂秤估算</div></article>' +
        '<article class="summary-card card"><span class="label">体重累计变化</span><div class="value">' + (dFirst == null ? "—" : signed(dFirst, 2)) + '<small>kg</small></div><div class="desc">从 ' + fmtShort(first.date) + " 到现在 · BMI " + nm(bmi, 1) + "</div></article>" +
      "</section>" +

      '<section class="card records-chart">' +
        '<div class="card-head"><div><span class="eyebrow">BODY TRENDS</span><h2>数据趋势</h2><div class="sub">' + esc(METRICS[chartMetric].label) + (METRICS[chartMetric].unit ? " · 单位 " + esc(METRICS[chartMetric].unit) : "") + "</div></div>" +
          '<div class="chart-tools">' + metricTabs() + rangeTabs() + "</div></div>" +
        '<div class="chart-wrap" id="trend-chart"></div>' +
        '<div class="chart-foot"><span class="legend"><i></i> 点击图表查看每次读数</span><span>体脂秤数据受水分和测量条件影响</span></div>' +
      "</section>" +

      '<section class="record-layout">' +
        recordForm(latest) +
        '<section class="history-card card">' +
          '<div class="history-head"><div><span class="eyebrow">LOGBOOK</span><h2>最近记录</h2><p class="sub">最多显示 8 条 · 变化按相邻记录计算</p></div>' +
            '<span class="pill">' + state.measurements.length + " 条</span></div>" +
          '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>体重</th><th>变化</th><th>体脂</th><th>骨骼肌率</th><th></th></tr></thead><tbody>' +
            rows.map(function (row) {
              return "<tr><td class=\"dt\">" + fmtShort(row.date) + "</td><td class=\"wt\">" + row.weight.toFixed(2) +
                "</td><td class=\"delta " + (row.delta > 0 ? "up" : row.delta < 0 ? "down" : "") + "\">" +
                (row.delta == null ? "—" : signed(row.delta, 2)) + "</td><td>" + nm(row.bodyFat, 1) + "%</td><td>" + nm(row.skeletalMuscle, 1) +
                '%</td><td><button type="button" class="row-del" aria-label="编辑 ' + esc(fmtLong(row.date)) + ' 的记录" data-action="edit-measurement" data-date="' + esc(row.date) + '">' + icon("edit") + '</button><button type="button" class="row-del" aria-label="删除 ' + esc(fmtLong(row.date)) + ' 的记录" data-action="delete-measurement" data-id="' + esc(row.id) + '">' + icon("trash") + "</button></td></tr>";
            }).join("") +
          "</tbody></table></div>" +
          '<div class="data-tools">' +
            '<button class="btn ghost" type="button" data-action="export-data">' + icon("download") + "导出 JSON</button>" +
            '<span class="data-note">数据只存本机浏览器</span>' +
          "</div>" +
        "</section>" +
      "</section>" +

      calendarCard() +
      workoutHistoryCard();
  }

  /* ---------------------------------------------------------
     plan page
     --------------------------------------------------------- */
  function planPage() {
    const weekGrid = DAY_ORDER.map(function (key) {
      const plan = getDayPlan(key);
      const classes = ["plan-day"];
      if (key === todayKey()) classes.push("today");
      if (plan.type === "恢复") classes.push("recovery");
      return '<button type="button" class="' + classes.join(" ") + '" data-action="open-day" data-day="' + key + '">' +
        '<span class="pd-top"><span class="pd-code">' + DAY_LONG[key] + " / " + esc(plan.code) + "</span>" +
        (key === todayKey() ? '<span class="pill lime">今天</span>' : '<span class="pill">' + esc(plan.type) + "</span>") + "</span>" +
        "<h3>" + esc(plan.short) + "</h3>" +
        '<span class="pd-focus">' + esc(plan.focus) + "</span>" +
        '<span class="pd-duration"><strong>' + plan.duration + "</strong> 分钟 · " + plan.totalSets + " 组</span>" +
      "</button>";
    }).join("");

    return pageHeading("PROGRAM", "一周 6 练，1 次恢复。", "主项 5 次力量 + 1 次代谢，周三低强度恢复。8kg 哑铃也能练出进步。",
      '<button class="btn dark" type="button" data-action="open-day" data-day="' + todayKey() + '">' + icon("play") + "开始今天</button>") +

      '<section class="plan-week">' + weekGrid + "</section>" +

      '<section class="section">' +
        '<div class="section-head"><div><span class="eyebrow">4-WEEK BLOCK</span><h2>四周渐进表</h2></div>' +
          "<p>每次只改一个变量。第 4 周减载，不是偷懒，是让下一轮更强。</p></div>" +
        '<div class="card block-table">' +
          '<div class="block-row head"><span>周期</span><span>容量</span><span>强度</span><span>组间休息 / 重点</span></div>' +
          DATA.WEEK_BLOCKS.map(function (week) {
            return '<div class="block-row"><div class="block-week"><strong>' + esc(week.week) + "</strong><span>" + esc(week.tag) + "</span></div>" +
              '<div class="block-cell" data-label="容量"><strong>' + esc(week.volume) + "</strong></div>" +
              '<div class="block-cell" data-label="强度"><strong>' + esc(week.effort) + "</strong></div>" +
              '<div class="block-cell" data-label="组间休息 / 重点"><strong>' + esc(week.rest) + "</strong>" + esc(week.note) + "</div></div>";
          }).join("") +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="section-head"><div><span class="eyebrow">PRINCIPLES</span><h2>比加重量更重要的四件事</h2></div>' +
          "<p>你的限制不是 8kg，而是动作质量、恢复和可持续性。</p></div>" +
        '<div class="principle-grid">' +
          DATA.PRINCIPLES.map(function (item) {
            return '<article class="principle card"><span class="num">' + esc(item.num) + "</span><h3>" + esc(item.title) + "</h3><p>" + esc(item.text) + "</p></article>";
          }).join("") +
        "</div>" +
      "</section>" +

      '<section class="section two-col">' +
        '<article class="routine-card card"><span class="eyebrow">WARM-UP</span><h3>每次训练前 · 6 分钟</h3>' +
          '<ul class="routine-list"><li><span>原地快走 / 踏步</span><span>2 分钟</span></li><li><span>肩、髋、踝绕环</span><span>各 10 次</span></li><li><span>自重深蹲 + 臀桥</span><span>各 12 次</span></li><li><span>今天主项的空杆 / 轻重热身</span><span>1×12</span></li></ul>' +
          '<div class="coach-note" style="margin-top:14px"><strong>不用拉很久。</strong>动态活动为主，静态拉伸放到训练后。</div></article>' +
        '<article class="routine-card card"><span class="eyebrow">COOL-DOWN</span><h3>训练后 · 5 分钟</h3>' +
          '<ul class="routine-list"><li><span>慢走，让心率下来</span><span>2 分钟</span></li><li><span>今天练到的肌群拉伸</span><span>2×30 秒</span></li><li><span>腹式呼吸</span><span>1 分钟</span></li><li><span>补水 300–500ml</span><span>按需</span></li></ul>' +
          '<div class="coach-note" style="margin-top:14px"><strong>不要练完立刻躺下。</strong>给身体一个从训练到日常的过渡。</div></article>' +
      "</section>" +

      '<section class="section">' +
        '<div class="section-head"><div><span class="eyebrow">EQUIPMENT</span><h2>把手里的东西用到极致</h2></div>' +
          "<p>4–6 周后如果 8kg 明显偏轻，优先加 tempo 和单侧，再考虑升级器械。</p></div>" +
        '<div class="equipment-grid">' +
          DATA.EQUIPMENT.map(function (item) {
            return '<article class="equipment card"><span class="eq-icon">' + icon(item.icon) + '</span><span class="eq-weight">' + esc(item.weight) + "</span><h3>" + esc(item.title) + "</h3><p>" + esc(item.text) + "</p></article>";
          }).join("") +
        "</div>" +
      "</section>" +

      '<div class="card" style="margin-top:16px;padding:20px 22px;display:flex;gap:12px;align-items:flex-start">' +
        '<span class="pill lime">' + icon("info") + "升级顺序</span>" +
        '<p style="font-size:12.5px;line-height:1.7;color:var(--muted);margin:0">可调哑铃（2×15–20kg）或 16–20kg 壶铃 &gt; 弹力带（补拉的动作）&gt; 引体向上杆。不要一次全买；先把现有计划稳定执行 4 周。</p>' +
      "</div>";
  }

  /* ---------------------------------------------------------
     nutrition page
     --------------------------------------------------------- */
  function nutritionPage() {
    const latest = latestMeasurement() || { weight: 75 };
    const weight = Number(latest.weight) || 75;
    const profile = state.profile;
    const bmr = Math.round(10 * weight + 6.25 * profile.height - 5 * profile.age + 5);
    const tdee = Math.round(bmr * 1.4);
    const target = 2000;
    const protein = Math.round(weight * 1.8);
    const fat = 62;
    const carbs = Math.max(80, Math.round((target - protein * 4 - fat * 9) / 4));
    const macroCals = protein * 4 + fat * 9 + carbs * 4;
    const proteinPct = Math.round((protein * 4 / macroCals) * 100);
    const carbPct = Math.round((carbs * 4 / macroCals) * 100);
    const fatPct = 100 - proteinPct - carbPct;

    return pageHeading("NUTRITION", "吃得够，才减得掉。", "目标不是饿瘦，而是在 300–500 kcal 缺口下，把蛋白质和训练都保住。",
      '<a class="btn ghost" href="#records">' + icon("scale") + "更新体重</a>") +

      '<section class="nutrition-hero">' +
        '<div class="calorie-card card">' +
          '<span class="eyebrow on-dark"><span class="dot"></span> DAILY TARGET</span>' +
          '<div class="calorie-main"><div class="calorie-number">' + target + '</div><div class="calorie-unit">kcal / 日<br>减脂目标</div>' +
            '<div class="range">维持约 <strong>' + tdee + '</strong> kcal<br>缺口 ' + Math.max(0, tdee - target) + " kcal</div></div>" +
          '<div class="macro-grid">' +
            '<div class="macro"><div class="macro-head"><span>蛋白质</span><strong>' + protein + 'g</strong><small>' + proteinPct + "%</small></div><div class=\"macro-track\"><span style=\"width:" + proteinPct + '%"></span></div></div>' +
            '<div class="macro"><div class="macro-head"><span>碳水</span><strong>' + carbs + 'g</strong><small>' + carbPct + "%</small></div><div class=\"macro-track\"><span style=\"width:" + carbPct + '%"></span></div></div>' +
            '<div class="macro"><div class="macro-head"><span>脂肪</span><strong>' + fat + 'g</strong><small>' + fatPct + "%</small></div><div class=\"macro-track\"><span style=\"width:" + fatPct + '%"></span></div></div>' +
          "</div>" +
        "</div>" +
        '<aside class="formula-card card">' +
          '<span class="eyebrow">THE MATH</span><h3>你的数字</h3>' +
          '<ul class="formula-list">' +
            "<li><span>基础代谢 BMR</span><strong>" + bmr + " kcal</strong></li>" +
            "<li><span>活动系数</span><strong>1.4</strong></li>" +
            "<li><span>维持热量 TDEE</span><strong>" + tdee + " kcal</strong></li>" +
            "<li><span>蛋白质</span><strong>" + protein + "g / 1.8g·kg</strong></li>" +
            "<li><span>目标体重</span><strong>" + profile.targetWeight + " kg</strong></li>" +
          "</ul>" +
          '<div class="coach-note"><strong>怎么校准：</strong>按 2000 kcal 吃 2 周。若 7 日均值每周下降 &lt;0.3kg，减 100–150 kcal 或加 2,000 步；若下降 &gt;0.8kg，加 100 kcal。</div>' +
        "</aside>" +
      "</section>" +

      '<section class="section">' +
        '<div class="section-head"><div><span class="eyebrow">BREAKFAST FIX</span><h2>先把早餐补完整</h2></div>' +
          "<p>两块鸡小胸 + 咖啡只有约 25g 蛋白质，碳水和总热量都偏低，上午容易饿。</p></div>" +
        '<div class="breakfast-compare">' +
          '<article class="breakfast-card now card"><div class="bc-label"><span class="eyebrow">现在</span><span class="pill">约 180 kcal</span></div>' +
            '<h3>鸡胸 + 咖啡</h3><p>蛋白质够，但缺少碳水和持续能量。训练日的上午容易注意力下降，午餐更容易吃多。</p><span class="kcal">蛋白质 ≈ 25g</span></article>' +
          '<div class="compare-arrow">' + icon("arrowRight") + "</div>" +
          '<article class="breakfast-card fix card"><div class="bc-label"><span class="eyebrow">建议</span><span class="pill green">约 540 kcal</span></div>' +
            '<h3>鸡胸 + 燕麦牛奶 + 水果</h3><p>加 50g 燕麦、200ml 牛奶和一个水果。蛋白质到 40g，碳水和纤维也够了。</p><span class="kcal">蛋白质 ≈ 40g</span></article>' +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="section-head"><div><span class="eyebrow">MEAL TIMELINE</span><h2>一天怎么吃</h2></div>' +
          "<p>不追求精确到克。先固定三餐结构，再用体重趋势微调。</p></div>" +
        '<div class="meal-grid">' +
          DATA.NUTRITION.meals.map(function (meal) {
            return '<article class="meal-card card"><div class="meal-time"><span>' + esc(meal.time) + "</span><span>" + esc(meal.kcal) + "</span></div><h3>" + esc(meal.title) + "</h3><ul>" +
              meal.items.map(function (item) { return "<li>" + esc(item) + "</li>"; }).join("") +
              "</ul></article>";
          }).join("") +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="section-head"><div><span class="eyebrow">HOME COOKING</span><h2>家常菜，怎么吃</h2></div>' +
          "<p>不用单独做减脂餐。把顺序、油量和主食份量控制住，就能吃家里的饭。</p></div>" +
        '<div class="rules-grid">' +
          '<article class="rule-card card"><span class="rule-index">01 / ORDER</span><h3>先菜，再肉，最后饭</h3><p>每餐先吃两拳头蔬菜，再吃蛋白质，最后吃主食。饱腹感更稳，主食自然少吃 1/4。</p></article>' +
          '<article class="rule-card card"><span class="rule-index">02 / OIL</span><h3>油是最大的隐藏变量</h3><p>10g 油约 90 kcal。用不粘锅、喷油或量勺；一盘家常菜的油，可能抵掉半小时训练。</p></article>' +
          '<article class="rule-card card"><span class="rule-index">03 / WEEKEND</span><h3>周末不补偿</h3><p>周一到周五守住，周末吃一顿喜欢的可以，但不要“练了就能多吃”。看 7 日均值，不看单餐。</p></article>' +
        "</div>" +
      "</section>" +

      '<section class="section">' +
        '<div class="section-head"><div><span class="eyebrow">GROCERY</span><h2>一周采购清单</h2></div>' +
          "<p>先买齐蛋白质和蔬菜，主食和零食自然不容易失控。</p></div>" +
        '<div class="grocery-card card"><div class="grocery-groups">' +
          DATA.NUTRITION.groceries.map(function (group) {
            return '<div class="grocery-group"><h3>' + esc(group.title) + '</h3><div class="grocery-chips">' +
              group.items.map(function (item) { return "<span>" + esc(item) + "</span>"; }).join("") + "</div></div>";
          }).join("") +
        "</div></div>" +
      "</section>" +

      '<div class="fine-print">体脂秤的体脂率、肌肉量是估算，受水分、进食和测量时间影响。</div>';
  }

  /* ---------------------------------------------------------
     session mode
     --------------------------------------------------------- */
  function ensureSessionShape(session, plan) {
    if (!session.sets || typeof session.sets !== "object") session.sets = {};
    plan.exercises.forEach(function (exercise) {
      if (!Array.isArray(session.sets[exercise.id]) || session.sets[exercise.id].length !== exercise.sets) {
        session.sets[exercise.id] = new Array(exercise.sets).fill(false);
      }
    });
    if (!session.activeEx || !plan.exercises.some(function (exercise) { return exercise.id === session.activeEx; })) {
      session.activeEx = plan.exercises[0].id;
    }
    if (!session.startedAt) session.startedAt = Date.now();
    if (!session.restEnd) session.restEnd = 0;
    return session;
  }

  function doneSetCount(session, plan) {
    return plan.exercises.reduce(function (sum, exercise) {
      return sum + (session.sets[exercise.id] || []).filter(Boolean).length;
    }, 0);
  }

  function allSetsDone(session, plan) {
    return doneSetCount(session, plan) >= plan.totalSets;
  }

  function startSession(dayKey) {
    const plan = getDayPlan(dayKey);
    let existing = activeSession();
    if (existing && existing.dayKey !== dayKey) {
      confirmDialog({
        title: "切换今天的训练？",
        message: "你有一个未完成的「" + getDayPlan(existing.dayKey).name + "」。切换后，当前进度会被覆盖。",
        confirmText: "切换",
        danger: true
      }).then(function (ok) {
        if (ok) createSession(dayKey);
      });
      return;
    }
    if (existing) {
      openSession();
      return;
    }
    createSession(dayKey);
  }

  function createSession(dayKey) {
    const plan = getDayPlan(dayKey);
    state.activeSession = {
      dayKey: dayKey,
      planVersion: "starter",
      date: toISO(new Date()),
      startedAt: Date.now(),
      elapsedMs: 0,
      activeEx: plan.exercises[0].id,
      sets: {},
      restEnd: 0
    };
    ensureSessionShape(state.activeSession, plan);
    saveState();
    openSession();
    toast("训练开始，进度会自动保存");
  }

  function openSession() {
    if (!state.activeSession) return;
    ensureSessionShape(state.activeSession, savedPlan(state.activeSession));
    if (state.activeSession.elapsedMs == null) state.activeSession.elapsedMs = Math.max(0, Date.now() - state.activeSession.startedAt);
    sessionRunningSince = Date.now();
    app.setAttribute("inert", "");
    renderSession("top", true);
    document.body.style.overflow = "hidden";
    startSessionClock();
  }

  function closeSession() {
    if (state.activeSession) state.activeSession.elapsedMs = sessionElapsed(state.activeSession) * 1000;
    sessionRunningSince = 0;
    clearInterval(sessionTimer);
    clearInterval(restTimer);
    sessionTimer = null;
    restTimer = null;
    sessionRoot.innerHTML = "";
    document.body.style.overflow = "";
    app.removeAttribute("inert");
    if (state.activeSession) {
      state.activeSession.restEnd = Math.max(0, state.activeSession.restEnd || 0);
      saveState();
      toast("训练进度已保存");
    }
    render();
  }

  function sessionMarkup(session, plan, entering) {
    const activeExercise = plan.exercises.find(function (exercise) { return exercise.id === session.activeEx; }) || plan.exercises[0];
    const sets = session.sets[activeExercise.id] || [];
    const done = doneSetCount(session, plan);
    const progress = plan.totalSets ? (done / plan.totalSets) * 100 : 0;
    const currentIndex = plan.exercises.indexOf(activeExercise);
    const followingExercise = plan.exercises[currentIndex + 1] || null;
    const incompleteAfter = plan.exercises.slice(currentIndex + 1).some(function (exercise) {
      return (session.sets[exercise.id] || []).some(function (value) { return !value; });
    });
    const currentDone = sets.every(Boolean);
    const complete = allSetsDone(session, plan);
    const primaryLabel = complete ? "完成训练" : currentDone && incompleteAfter ? "下一动作" : currentDone ? "完成训练" : "下一动作";
    const primaryAction = complete ? "finish-session" : "next-ex";
    const restLeft = session.restEnd ? Math.max(0, Math.ceil((session.restEnd - Date.now()) / 1000)) : 0;

    const nav = plan.exercises.map(function (exercise) {
      const exerciseDone = (session.sets[exercise.id] || []).every(Boolean);
      return '<button type="button" class="' + (exercise.id === activeExercise.id ? "active " : "") + (exerciseDone ? "complete" : "") +
        '" data-action="select-ex" data-id="' + exercise.id + '"><span class="sn-num">' + pad2(exercise.num) + '</span><span class="sn-name">' + esc(exercise.name) + '</span><span class="sn-state"></span></button>';
    }).join("");

    const setButtons = sets.map(function (isDone, index) {
      return '<button type="button" class="set-btn ' + (isDone ? "done" : "") + '" aria-pressed="' + isDone +
        '" data-action="toggle-set" data-id="' + activeExercise.id + '" data-index="' + index + '">' +
        '<span class="set-label">第 ' + (index + 1) + " 组</span>" +
        '<span class="set-reps">' + esc(activeExercise.reps) + "</span>" +
        '<span class="set-check">' + icon("check") + "</span></button>";
    }).join("");

    return '<div class="session-overlay' + (entering ? " is-entering" : "") + '" role="dialog" aria-modal="true" aria-label="' + esc(plan.name) + ' 训练">' +
      '<header class="session-top">' +
        '<div class="session-brand"><i></i> LEAN 45 / ' + esc(plan.code) + "</div>" +
        '<div class="session-clock" id="session-clock">' + fmtClock(sessionElapsed(session)) + "</div>" +
        '<button type="button" class="session-close" data-action="close-session" aria-label="退出训练">' + icon("x") + "</button>" +
      "</header>" +
      '<div class="session-progress"><span style="width:' + progress.toFixed(1) + '%"></span></div>' +
      '<div class="session-body">' +
        '<aside class="session-side"><span class="side-label">TODAY / ' + done + " of " + plan.totalSets + " 组</span>" +
          '<nav class="session-nav" aria-label="动作列表">' + nav + "</nav>" +
          '<div class="side-tip">每完成 1 组点一下。组间休息会自动计时；退出后进度仍然保留。</div>' +
        "</aside>" +
        '<main class="focus-card" data-index="' + pad2(activeExercise.num) + '">' +
          '<div class="focus-head"><div><span class="eyebrow on-dark"><span class="dot"></span> 动作 ' + activeExercise.num + " / " + plan.exercises.length + "</span>" +
            "<h2>" + esc(activeExercise.name) + "</h2>" +
            '<div class="focus-muscles"><span class="focus-muscle primary">主要 · ' + esc(primaryText(activeExercise)) + "</span>" +
              (secondaryText(activeExercise) ? '<span class="focus-muscle">协同 · ' + esc(secondaryText(activeExercise)) + "</span>" : "") +
            "</div></div>" +
            '<div class="focus-spec"><div class="big">' + activeExercise.sets + "<small>组</small></div><div class=\"big\">" + esc(activeExercise.reps) + "<small>次数</small></div></div>" +
          "</div>" +
          '<div class="focus-meta">' +
            "<span>组间休息 <strong>" + (activeExercise.rest || 0) + " 秒</strong></span>" +
            "<span>节奏 <strong>" + esc(activeExercise.tempo) + "</strong></span>" +
            "<span>强度 <strong>RPE " + esc(activeExercise.rpe) + "</strong></span>" +
          "</div>" +
          '<p class="focus-cue"><strong>动作要点：</strong>' + esc(activeExercise.cue) + "</p>" +
          '<button type="button" class="focus-guide" data-action="open-guide" data-id="' + (activeExercise.slug || activeExercise.id) + '">' + icon("book") + "查看分步动作教程" + icon("arrowRight") + "</button>" +
          '<div class="set-section"><div class="set-section-head"><span>SET TRACKER / 完成一组点一下</span><em>' + done + " / " + plan.totalSets + " 组已完成</em></div>" +
            '<div class="set-grid">' + setButtons + "</div>" +
          "</div>" +
          '<div class="focus-actions">' +
            '<button type="button" class="btn lime" data-action="' + primaryAction + '">' + icon(complete ? "check" : "arrowRight") + primaryLabel + "</button>" +
            '<button type="button" class="btn ghost" data-action="finish-session">结束训练</button>' +
          "</div>" +
          '<div class="focus-next"><span>UP NEXT / 接下来</span><strong>' + (followingExercise ? esc(followingExercise.name) : "完成训练，收工") + "</strong><em>" +
            (followingExercise ? followingExercise.sets + " 组 × " + esc(followingExercise.reps) : "记得拉伸和补水") + "</em></div>" +
          '<p style="position:relative;z-index:1;margin-top:12px;color:rgba(245,243,233,.34);font-size:10.5px">替代动作：' + esc(activeExercise.alt) + "</p>" +
        "</main>" +
      "</div>" +
      (restLeft > 0 ? '<div class="rest-bar" role="timer" aria-live="off"><div class="rest-copy"><span>REST / 组间休息</span><strong id="rest-count">' + fmtClock(restLeft) + '</strong></div><div class="rest-actions"><button type="button" data-action="rest-add">+15s</button><button type="button" data-action="rest-skip">跳过</button></div></div>' : "") +
    "</div>";
  }

  function renderSession(scrollMode, entering) {
    const session = state.activeSession;
    if (!session) return;
    const plan = savedPlan(session);
    const overlay = $(".session-overlay");
    const previousScroll = overlay ? overlay.scrollTop : 0;
    sessionRoot.innerHTML = sessionMarkup(session, plan, !!entering);
    const nextOverlay = $(".session-overlay");
    if (nextOverlay) {
      nextOverlay.scrollTop = scrollMode === "top" ? 0 : previousScroll;
    }
    startSessionClock();
    startRestClock();
  }

  function sessionElapsed(session) {
    return ((session.elapsedMs || 0) + (sessionRunningSince ? Math.max(0, Date.now() - sessionRunningSince) : 0)) / 1000;
  }

  function startSessionClock() {
    clearInterval(sessionTimer);
    sessionTimer = setInterval(function () {
      const session = state.activeSession;
      const el = document.getElementById("session-clock");
      if (!session || !el) {
        clearInterval(sessionTimer);
        return;
      }
      el.textContent = fmtClock(sessionElapsed(session));
    }, 500);
  }

  function startRestClock() {
    clearInterval(restTimer);
    const session = state.activeSession;
    if (!session || !session.restEnd) return;
    restTimer = setInterval(function () {
      const current = state.activeSession;
      const el = document.getElementById("rest-count");
      const left = current && current.restEnd ? Math.ceil((current.restEnd - Date.now()) / 1000) : 0;
      if (el) {
        if (left > 0) el.textContent = fmtClock(left);
      }
      if (left <= 0) {
        clearInterval(restTimer);
        restTimer = null;
        if (current) current.restEnd = 0;
        saveState();
        if (navigator.vibrate) navigator.vibrate([70, 50, 70]);
        renderSession("preserve");
      }
    }, 350);
  }

  function toggleSet(id, index) {
    const session = state.activeSession;
    if (!session) return;
    const plan = savedPlan(session);
    const exercise = plan.exercises.find(function (item) { return item.id === id; });
    if (!exercise || !session.sets[id]) return;
    const wasDone = session.sets[id][index];
    session.sets[id][index] = !wasDone;
    if (!wasDone && exercise.rest > 0) {
      session.restEnd = Date.now() + exercise.rest * 1000;
    }
    if (wasDone) {
      session.restEnd = 0;
    }
    saveState();
    renderSession("preserve");
  }

  function selectExercise(id) {
    if (!state.activeSession) return;
    state.activeSession.activeEx = id;
    state.activeSession.restEnd = 0;
    saveState();
    renderSession("top");
  }

  function nextExercise() {
    const session = state.activeSession;
    if (!session) return;
    const plan = savedPlan(session);
    const index = plan.exercises.findIndex(function (exercise) { return exercise.id === session.activeEx; });
    let next = plan.exercises.slice(index + 1).find(function (exercise) {
      return (session.sets[exercise.id] || []).some(function (value) { return !value; });
    });
    if (!next) {
      next = plan.exercises.find(function (exercise) {
        return (session.sets[exercise.id] || []).some(function (value) { return !value; });
      });
    }
    if (!next) {
      toast("所有组都完成了，点「完成训练」结束");
      return;
    }
    session.activeEx = next.id;
    session.restEnd = 0;
    saveState();
    renderSession("top");
  }

  function finishSession() {
    const session = state.activeSession;
    if (!session) return;
    const plan = savedPlan(session);
    if (!doneSetCount(session, plan)) {
      toast("请先勾选至少一组。已经练完但没计时，可以退出后补记。");
      return;
    }
    const pending = plan.totalSets - doneSetCount(session, plan);
    if (pending > 0) {
      confirmDialog({
        title: "还有 " + pending + " 组未完成",
        message: "现在结束也会保存这次训练。建议至少完成主项，再决定要不要收尾。",
        confirmText: "仍然结束",
        danger: true
      }).then(function (ok) {
        if (ok) completeSession();
      });
      return;
    }
    completeSession();
  }

  function completeSession() {
    const session = state.activeSession;
    if (!session) return;
    const plan = savedPlan(session);
    const duration = Math.max(1, Math.round(sessionElapsed(session)));
    sessionRunningSince = 0;
    const record = {
      id: "w-" + Date.now(),
      date: toISO(new Date()),
      dayKey: session.dayKey,
      planVersion: session.planVersion,
      duration: duration,
      sets: doneSetCount(session, plan),
      totalSets: plan.totalSets,
      completedAt: new Date().toISOString()
    };
    state.workouts.unshift(record);
    state.activeSession = null;
    saveState();
    clearInterval(sessionTimer);
    clearInterval(restTimer);
    sessionTimer = null;
    restTimer = null;
    sessionRoot.innerHTML = summaryMarkup(record, plan);
    document.body.style.overflow = "hidden";
    render();
  }

  function summaryMarkup(record, plan) {
    return '<div class="session-overlay">' +
      '<div class="session-done">' +
        '<div class="done-mark">' + icon("check") + "</div>" +
        '<span class="eyebrow on-dark"><span class="dot"></span> SESSION COMPLETE</span>' +
        "<h1>练完了。</h1>" +
        "<p>" + esc(plan.name) + " · " + fmtFull(record.date) + "</p>" +
        '<div class="done-stats">' +
          '<div class="done-stat"><strong>' + Math.max(1, Math.round(record.duration / 60)) + "</strong><span>分钟</span></div>" +
          '<div class="done-stat"><strong>' + record.sets + "</strong><span>完成组数 / " + record.totalSets + "</span></div>" +
        "</div>" +
        '<p style="margin-top:-15px;margin-bottom:25px;font-size:13px">已保存本次训练并打卡。</p>' +
        '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">' +
          '<button type="button" class="btn lime" data-action="summary-overview">' + icon("arrowRight") + "回到总览</button>" +
          '<button type="button" class="btn ghost" style="border-color:rgba(255,255,255,.18);color:rgba(245,243,233,.7)" data-action="summary-records">查看记录</button>' +
        "</div>" +
      "</div>" +
    "</div>";
  }

  function openGuide(id) {
    if (Object.prototype.hasOwnProperty.call(STARTER.guides, id)) return openStarterGuide(id);
    const exercise = findExerciseById(id);
    if (!exercise) return;
    const guide = FORM_GUIDES[guideKeyFor(exercise.name)] || FORM_GUIDES.general;
    const links = guideLinks(exercise);
    const previousOverflow = document.body.style.overflow;
    let closed = false;

    function closeGuide() {
      if (closed) return;
      closed = true;
      document.removeEventListener("keydown", onKeyDown);
      modalRoot.innerHTML = "";
      document.body.style.overflow = previousOverflow;
    }

    function onKeyDown(event) {
      if (event.key === "Escape") closeGuide();
    }

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    modalRoot.innerHTML = '<div class="modal-backdrop">' +
      '<div class="guide-dialog" role="dialog" aria-modal="true" aria-labelledby="guide-title">' +
        '<button type="button" class="guide-close" data-guide-close aria-label="关闭动作教学">' + icon("x") + "</button>" +
        '<span class="eyebrow"><span class="dot"></span> MOVEMENT GUIDE / ' + esc(guide.label) + "</span>" +
        '<h2 id="guide-title">' + esc(exercise.name) + "</h2>" +
        '<div class="guide-meta"><span class="pill">' + exercise.sets + " 组 × " + esc(exercise.reps) + "</span>" +
          '<span class="pill">RPE ' + esc(exercise.rpe) + "</span>" +
          '<span class="pill">' + esc(guide.label) + "</span></div>" +
        '<p class="guide-cue"><strong>动作要点：</strong>' + esc(exercise.cue) + "</p>" +
        guideVideos(exercise) +
        '<div class="guide-muscles">' +
          '<span class="eyebrow">TARGET / 训练部位</span>' +
          '<div class="guide-muscle-chips">' +
            '<span class="muscle-pill ' + (exercise.primary.length ? "primary" : "mobility") + '"><em>' + (exercise.primary.length ? "主要" : "部位") + "</em>" + esc(primaryText(exercise)) + "</span>" +
            (secondaryText(exercise) ? '<span class="muscle-pill secondary"><em>协同</em>' + esc(secondaryText(exercise)) + "</span>" : "") +
          "</div>" +
          bodyMap(exercise) +
        "</div>" +
        '<div class="guide-steps">' + guide.steps.map(function (step, index) {
          return '<div class="guide-step"><span class="guide-step-num">' + pad2(index + 1) + "</span>" +
            '<div><strong>' + esc(step[0]) + "</strong><p>" + esc(step[1]) + "</p></div></div>";
        }).join("") + "</div>" +
        '<div class="guide-mistake"><strong>常见错误</strong><p>' + esc(guide.mistakes) + "</p></div>" +
        '<div class="guide-alt"><strong>做不了 / 不舒服时：</strong>' + esc(exercise.alt) + "</div>" +
        '<div class="guide-links">' +
          '<a class="btn dark" href="' + links.video + '" target="_blank" rel="noopener noreferrer">' + icon("play") + (videosFor(exercise).length ? "B 站搜更多" : "B 站视频演示") + icon("external") + "</a>" +
          '<a class="btn ghost" href="' + links.images + '" target="_blank" rel="noopener noreferrer">' + icon("book") + "百度图片拆解" + icon("external") + "</a>" +
        "</div>" +
        '<p class="guide-note">精选演示和搜索链接都来自 B 站 / 百度图片，不在本站控制范围内。视频失效时用「B 站搜更多」。先空手练熟，再加哑铃。</p>' +
      "</div>" +
    "</div>";

    const closeButton = modalRoot.querySelector("[data-guide-close]");
    if (closeButton) closeButton.addEventListener("click", closeGuide);
    const backdrop = modalRoot.querySelector(".modal-backdrop");
    if (backdrop) {
      backdrop.addEventListener("click", function (event) {
        if (event.target === backdrop) closeGuide();
      });
    }
  }

  function confirmDialog(options) {
    const opts = options || {};
    return new Promise(function (resolve) {
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      modalRoot.innerHTML = '<div class="modal-backdrop"><div class="dialog" role="alertdialog" aria-modal="true">' +
        "<h3>" + esc(opts.title || "确认") + "</h3>" +
        "<p>" + esc(opts.message || "") + "</p>" +
        '<div class="dialog-actions">' +
          '<button type="button" class="btn ghost" data-dialog-cancel>' + esc(opts.cancelText || "取消") + "</button>" +
          '<button type="button" class="btn ' + (opts.danger ? "danger" : "dark") + '" data-dialog-confirm>' + esc(opts.confirmText || "确认") + "</button>" +
        "</div>" +
      "</div></div>";
      const done = function (value) {
        modalRoot.innerHTML = "";
        document.body.style.overflow = previousOverflow;
        resolve(value);
      };
      const cancel = modalRoot.querySelector("[data-dialog-cancel]");
      const confirm = modalRoot.querySelector("[data-dialog-confirm]");
      if (cancel) cancel.addEventListener("click", function () { done(false); });
      if (confirm) confirm.addEventListener("click", function () { done(true); });
      const backdrop = modalRoot.querySelector(".modal-backdrop");
      if (backdrop) {
        backdrop.addEventListener("click", function (event) {
          if (event.target === backdrop) done(false);
        });
      }
    });
  }

  /* ---------------------------------------------------------
     events
     --------------------------------------------------------- */
  function go(hash) {
    if (window.location.hash === "#" + hash) {
      render({ scrollTop: true });
      return;
    }
    window.location.hash = "#" + hash;
  }

  function scrollToForm() {
    const card = document.getElementById("measure-form-card");
    if (card) {
      card.scrollIntoView({ behavior: "smooth", block: "start" });
      const weight = document.getElementById("measure-weight");
      if (weight) window.setTimeout(function () { weight.focus({ preventScroll: true }); }, 380);
    }
  }

  function exportData(source = state, suffix = "") {
    const payload = {
      app: "LEAN 45",
      exportedAt: new Date().toISOString(),
      profile: source.profile,
      measurements: source.measurements,
      workouts: source.workouts,
      learned: source.learned,
      meals: source.meals,
      activeSession: source.activeSession
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    const today = new Date();
    anchor.href = url;
    anchor.download = "lean45-" + today.getFullYear() + pad2(today.getMonth() + 1) + pad2(today.getDate()) + suffix + ".json";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    toast("已导出 JSON 备份");
  }

  async function deleteMeasurement(id) {
    if (state.measurements.length <= 1) {
      toast("至少保留一条身体记录");
      return;
    }
    const row = state.measurements.find(function (m) { return m.id === id; });
    const ok = await confirmDialog({
      title: "删除这条记录？",
      message: row ? fmtLong(row.date) + " · " + row.weight.toFixed(2) + "kg。删除后趋势图会重新计算。" : "删除后无法恢复。",
      confirmText: "删除",
      danger: true
    });
    if (!ok) return;
    state.measurements = state.measurements.filter(function (m) { return m.id !== id; });
    saveState();
    render();
    toast("记录已删除");
  }

  async function deleteWorkout(id) {
    const workout = state.workouts.find(function (item) { return item.id === id; });
    const ok = await confirmDialog({
      title: "删除这次训练？",
      message: workout ? fmtLong(workout.date) + " 的「" + savedPlan(workout).name + "」。删除后无法恢复。" : "删除后无法恢复。",
      confirmText: "删除",
      danger: true
    });
    if (!ok) return;
    state.workouts = state.workouts.filter(function (item) { return item.id !== id; });
    saveState();
    render();
    toast("训练记录已删除");
  }

  async function resetDemo() {
    const ok = await confirmDialog({
      title: "清空记录？",
      message: "会清空所有本站记录。这个操作无法撤销。",
      confirmText: "清空",
      danger: true
    });
    if (!ok) return;
    state = createDefaultState();
    selectedDay = todayKey();
    saveState();
    render({ scrollTop: true });
    toast("已清空记录");
  }

  function fillMeasurement(date) {
    const form = document.getElementById("measure-form");
    if (!form) return;
    const record = state.measurements.find(function (item) { return item.date === date; }) || {};
    form.elements.date.value = date;
    ["weight", "bodyFat", "skeletalMuscle", "fatMass", "muscleMass", "waist", "note"].forEach(function (field) {
      form.elements[field].value = record[field] == null ? "" : record[field];
    });
    updateBmiPreview();
  }

  function resetForm() {
    formHasDraft = false;
    const date = document.getElementById("record-date");
    const height = document.getElementById("measure-height");
    if (height) height.value = state.profile.height ?? "";
    if (date) fillMeasurement(date.value || toISO(new Date()));
  }

  function updateBmiPreview() {
    const weightInput = document.getElementById("measure-weight");
    const heightInput = document.getElementById("measure-height");
    const preview = document.getElementById("bmi-preview-value");
    if (!weightInput || !preview) return;
    const weight = numOrNull(weightInput.value);
    preview.textContent = nm(bmiFor(weight, heightInput ? numOrNull(heightInput.value) : state.profile.height), 1);
  }

  function handleSubmit(event) {
    if (event.target.id === "quick-log-form") {
      event.preventDefault();
      const data = new FormData(event.target);
      const date = String(data.get("date") || "");
      const dayKey = String(data.get("dayKey") || "");
      const minutes = Number(data.get("minutes"));
      if (!date || date > toISO(new Date()) || !DAY_ORDER.includes(dayKey) || !Number.isInteger(minutes) || minutes < 1 || minutes > 300) return;
      state.workouts.unshift({ id: "w-manual-" + Date.now(), date, dayKey, planVersion: "starter", duration: minutes * 60, manual: true, note: String(data.get("note") || "").trim(), completedAt: new Date().toISOString() });
      saveState();
      event.target.closest("dialog").close();
      render({ preserveScroll: true });
      toast("训练已补记");
      return;
    }
    if (event.target.id === "meal-form") {
      event.preventDefault();
      const data = new FormData(event.target);
      const date = String(data.get("date") || "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > toISO(new Date())) return;
      const meal = {};
      ["breakfast", "lunch", "dinner", "extra"].forEach(function (field) { meal[field] = String(data.get(field) || "").trim(); });
      if (!Object.values(meal).some(Boolean)) {
        toast("至少写一餐或一条备注");
        return;
      }
      state.meals[date] = meal;
      saveState();
      render({ preserveScroll: true });
      fillMeals(date);
      toast("饮食已保存");
      return;
    }
    if (event.target.id !== "measure-form") return;
    event.preventDefault();
    const form = event.target;
    const data = new FormData(form);
    const date = String(data.get("date") || "");
    const weight = numOrNull(data.get("weight"));
    const height = numOrNull(data.get("height"));
    const bodyFat = numOrNull(data.get("bodyFat"));
    const skeletalMuscle = numOrNull(data.get("skeletalMuscle"));
    const fatMass = numOrNull(data.get("fatMass"));
    const muscleMass = numOrNull(data.get("muscleMass"));
    const waist = numOrNull(data.get("waist"));
    const note = String(data.get("note") || "").trim();

    if (!date || !weight) {
      toast("请填写日期和体重");
      return;
    }
    if (weight < 35 || weight > 220) {
      toast("体重数值看起来不太对");
      return;
    }
    if (height != null && (height < 80 || height > 250)) {
      toast("身高数值看起来不太对");
      return;
    }
    if (date > toISO(new Date())) {
      toast("不能记录未来的日期");
      return;
    }
    if (bodyFat != null && (bodyFat < 3 || bodyFat > 65)) {
      toast("体脂率应在 3–65% 之间");
      return;
    }
    if (skeletalMuscle != null && (skeletalMuscle < 15 || skeletalMuscle > 70)) {
      toast("骨骼肌率应在 15–70% 之间");
      return;
    }

    const existing = state.measurements.find(function (m) { return m.date === date; });
    const derivedFatMass = fatMass != null ? fatMass : bodyFat != null ? Number((weight * bodyFat / 100).toFixed(1)) : null;
    const record = {
      id: existing ? existing.id : "m-" + Date.now(),
      date: date,
      weight: Number(weight.toFixed(2)),
      bodyFat: bodyFat,
      skeletalMuscle: skeletalMuscle,
      fatMass: derivedFatMass,
      muscleMass: muscleMass,
      subcutaneousFat: existing ? existing.subcutaneousFat : null,
      waist: waist,
      note: note
    };
    if (existing) {
      state.measurements = state.measurements.map(function (m) { return m.id === existing.id ? record : m; });
      toast("已更新 " + fmtLong(date) + " 的记录");
    } else {
      state.measurements.push(record);
      toast("记录已保存");
    }
    state.profile.height = height;
    saveState();
    render({ preserveScroll: true });
    fillMeasurement(date);
    window.setTimeout(function () {
      const card = document.getElementById("measure-form-card");
      if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  function handleAction(event) {
    const target = event.target.closest("[data-action]");
    if (!target) return;
    const action = target.getAttribute("data-action");
    if (!action) return;
    if (action.startsWith("board-")) {
      handleBoardAction(action, target);
      return;
    }
    if (action === "quick-log") {
      quickLog();
      return;
    }
    if (action === "meal-date") {
      fillMeals(target.getAttribute("data-date"));
      return;
    }
    if (action === "lesson-filter") {
      learnFilter = target.getAttribute("data-value");
      render({ preserveScroll: true });
      app.querySelector('[data-action="lesson-filter"][aria-pressed="true"]').focus({ preventScroll: true });
      return;
    }

    if (action === "set-metric") {
      chartMetric = target.getAttribute("data-value") || "weight";
      render({ preserveScroll: true });
      return;
    }
    if (action === "set-range") {
      chartRange = target.getAttribute("data-value") || "7";
      render({ preserveScroll: true });
      return;
    }
    if (action === "open-day") {
      selectedDay = target.getAttribute("data-day") || todayKey();
      go("training");
      return;
    }
    if (action === "select-day") {
      selectedDay = target.getAttribute("data-day") || todayKey();
      render({ preserveScroll: true });
      return;
    }
    if (action === "start-session") {
      startSession(target.getAttribute("data-day") || selectedDay);
      return;
    }
    if (action === "open-guide") {
      openGuide(target.getAttribute("data-id"));
      return;
    }
    if (action === "close-session") {
      closeSession();
      return;
    }
    if (action === "toggle-set") {
      toggleSet(target.getAttribute("data-id"), Number(target.getAttribute("data-index")));
      return;
    }
    if (action === "select-ex") {
      selectExercise(target.getAttribute("data-id"));
      return;
    }
    if (action === "next-ex") {
      nextExercise();
      return;
    }
    if (action === "finish-session") {
      finishSession();
      return;
    }
    if (action === "rest-skip") {
      if (state.activeSession) {
        state.activeSession.restEnd = 0;
        saveState();
        renderSession("preserve");
      }
      return;
    }
    if (action === "rest-add") {
      if (state.activeSession) {
        state.activeSession.restEnd = (state.activeSession.restEnd || Date.now()) + 15000;
        saveState();
        renderSession("preserve");
      }
      return;
    }
    if (action === "summary-overview") {
      sessionRoot.innerHTML = "";
      document.body.style.overflow = "";
      app.removeAttribute("inert");
      go("overview");
      return;
    }
    if (action === "summary-records") {
      sessionRoot.innerHTML = "";
      document.body.style.overflow = "";
      app.removeAttribute("inert");
      go("records");
      return;
    }
    if (action === "scroll-form") {
      scrollToForm();
      return;
    }
    if (action === "edit-measurement") {
      fillMeasurement(target.getAttribute("data-date"));
      scrollToForm();
      return;
    }
    if (action === "delete-measurement") {
      deleteMeasurement(target.getAttribute("data-id"));
      return;
    }
    if (action === "delete-workout") {
      deleteWorkout(target.getAttribute("data-id"));
      return;
    }
    if (action === "export-data") {
      exportData();
      return;
    }
    if (action === "sync-now" && sync) {
      void sync.run();
      return;
    }
    if (action === "sync-backup" && syncBackup) {
      exportData(syncBackup, "-conflict");
      return;
    }
    if ((action === "sync-browser" || action === "sync-server") && sync) {
      const keepBrowser = action === "sync-browser";
      void confirmDialog({
        title: keepBrowser ? "使用此浏览器的记录？" : "使用" + SYNC_LOCATION + "同步的记录？",
        message: keepBrowser ? "将替换" + SYNC_LOCATION + "的同步副本，同时保留上一版。" : "将替换此浏览器的记录，并可从「导出冲突备份」取回当前版本。",
        confirmText: "使用这份记录"
      }).then(function (ok) {
        if (ok) void sync.run(keepBrowser ? "browser" : "server");
      });
      return;
    }
    if (action === "reset-demo") {
      resetDemo();
      return;
    }
    if (action === "reset-form") {
      resetForm();
    }
  }

  /* ---------------------------------------------------------
     render
     --------------------------------------------------------- */
  function currentPage() {
    const hash = window.location.hash.replace("#", "");
    return Object.prototype.hasOwnProperty.call(NAV, hash) ? hash : "overview";
  }

  function updateChrome(page) {
    const now = new Date();
    const headerDate = document.getElementById("header-date");
    if (headerDate) headerDate.innerHTML = icon("calendar") + fmtFull(toISO(now));
    document.getElementById("page-crumb").textContent = NAV[page][0];
    $$("[data-nav]").forEach(function (link) {
      const active = link.getAttribute("data-nav") === page;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    document.title = NAV[page][0] + " · LEAN 45";
  }

  function render(options) {
    const opts = options || {};
    const page = currentPage();
    const scrollY = window.scrollY;
    const oldWeek = app.querySelector("#board-week-scroll");
    let markup = "";
    if (page === "overview") markup = weeklyBoardPage();
    if (page === "training") markup = workspaceTraining();
    if (page === "learn") markup = learnPage();
    if (page === "records") markup = recordsPage();
    if (page === "plan") markup = workspacePlan();
    if (page === "nutrition") markup = workspaceNutrition();
    app.innerHTML = markup;
    formHasDraft = false;
    reportSync(syncStatus);
    updateChrome(page);
    document.body.setAttribute("data-page", page);

    window.requestAnimationFrame(function () {
      const week = app.querySelector("#board-week-scroll");
      if (week) {
        if (oldWeek?.dataset.monday === week.dataset.monday) week.scrollLeft = oldWeek.scrollLeft;
        else {
          const today = week.querySelector(".board-day.is-today");
          if (today) week.scrollLeft = today.getBoundingClientRect().left - week.getBoundingClientRect().left;
        }
      }
      if (opts.scrollTop) {
        window.scrollTo(0, 0);
      } else if (opts.preserveScroll) {
        window.scrollTo(0, scrollY);
      }
      const chart = document.getElementById("trend-chart");
      if (chart && window.LeanCharts) {
        window.LeanCharts.lineChart(chart, chartPoints(), METRICS[chartMetric]);
      }
      const daySelector = document.querySelector(".day-selector");
      const activeDay = daySelector ? daySelector.querySelector(".day-pick.is-active") : null;
      if (daySelector && activeDay) {
        const selectorRect = daySelector.getBoundingClientRect();
        const activeRect = activeDay.getBoundingClientRect();
        const targetLeft = daySelector.scrollLeft + (activeRect.left - selectorRect.left) -
          (selectorRect.width - activeRect.width) / 2;
        daySelector.scrollLeft = Math.max(0, targetLeft);
      }
    });
  }

  async function init() {
    if (EMAIL_LOGIN && !/^[0-9a-f-]{36}$/.test(ACCOUNT_ID || "")) return;
    state = await loadState();
    if ((LOCAL_SERVICE || CLOUD_SERVICE) && window.LeanSync) {
      try { syncBackup = JSON.parse(window.localStorage.getItem(SYNC_BACKUP_KEY)); } catch {}
      sync = window.LeanSync.create({
        accountId: ACCOUNT_ID,
        meta: state._sync,
        hasSavedState: hadSavedState,
        snapshot: function () {
          const { _sync, ...snapshot } = state;
          return snapshot;
        },
        hasRecords: function () { return state.measurements.length > 0 || state.workouts.length > 0; },
        canApply: function () { return !boardDrag && !document.activeElement?.matches(BOARD_EDIT) &&
          !formHasDraft && !modalRoot.firstChild && !sessionRoot.firstChild; },
        persist: persistState,
        apply: function (snapshot) {
          state = restoreState(snapshot);
          render({ preserveScroll: true });
        },
        backup: function (snapshot) {
          window.localStorage.setItem(SYNC_BACKUP_KEY, JSON.stringify(snapshot));
          syncBackup = snapshot;
        },
        report: reportSync
      });
    }
    selectedDay = todayKey();
    ["workspace-nav", "bottom-nav"].forEach(function (id, index) {
      document.getElementById(id).innerHTML = PRIMARY_NAV.map(function (route) {
        const item = NAV[route];
        return '<a href="#' + route + '" data-nav="' + route + '">' + icon(item[1]) + '<span>' + item[index === 0 ? 0 : 2] + '</span></a>';
      }).join("");
    });
    document.getElementById("rail-gear").innerHTML = [["dumbbell", "8 kg 哑铃 × 2"], ["mat", "瑜伽垫"], ["grip", "30 kg 握力棒"]].map(function (item) {
      return '<span>' + icon(item[0]) + item[1] + '</span>';
    }).join("");
    render({ scrollTop: true });

    window.addEventListener("hashchange", function () {
      render({ scrollTop: true });
    });

    document.addEventListener("click", handleAction);
    document.addEventListener("submit", handleSubmit);
    bindBoardDrag();
    document.addEventListener("input", function (event) {
      if (event.target.id === "board-search") {
        boardQuery = event.target.value;
        document.getElementById("board-catalog").innerHTML = boardCatalogMarkup();
      }
      if (event.target.closest("#measure-form, #meal-form")) formHasDraft = true;
      if (event.target && ["measure-weight", "measure-height"].includes(event.target.id)) {
        updateBmiPreview();
      }
      if (event.target && event.target.id === "lesson-search") {
        learnQuery = event.target.value;
        document.getElementById("lesson-results").innerHTML = lessonResults();
      }
    });
    document.addEventListener("change", function (event) {
      const target = event.target;
      if (target.matches("[data-board-field]")) readBoardField(target);
      if (target.matches("[data-board-focus]")) readBoardFocus(target);
      if (event.target.id === "meal-date") fillMeals(event.target.value);
      if (event.target.id === "record-date") fillMeasurement(event.target.value);
    });

    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        const chart = document.getElementById("trend-chart");
        if (chart && window.LeanCharts) {
          window.LeanCharts.lineChart(chart, chartPoints(), METRICS[chartMetric]);
        }
      }, 180);
    });

    window.addEventListener("beforeunload", function () {
      if (document.activeElement?.matches("[data-board-field]")) readBoardField(document.activeElement, false);
      if (document.activeElement?.matches("[data-board-focus]")) readBoardFocus(document.activeElement, false);
      if (state && state.activeSession) {
        state.activeSession.elapsedMs = sessionElapsed(state.activeSession) * 1000;
        saveState(false);
      }
    });
    if (sync) {
      const refreshSync = function () {
        if (!document.hidden) void sync.run();
      };
      window.addEventListener("focus", refreshSync);
      window.addEventListener("pageshow", function (event) { if (event.persisted) refreshSync(); });
      document.addEventListener("visibilitychange", refreshSync);
      app.addEventListener("focusout", function (event) {
        if (syncStatus === "deferred" && event.target.matches(BOARD_EDIT)) window.setTimeout(refreshSync, 0);
      });
      window.setInterval(refreshSync, 20000);
      void sync.run();
    }
  }

  init();
})();
