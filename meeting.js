"use strict";

// Google Meet·Zoom 미팅 예약: 버튼을 누르면 달력과 그날 시간표가 바로 열린다.
// 시작과 끝을 누르거나(터치·키보드) 끌어서(마우스) 고르고, 이름·이메일을 적어 요청한다.
// 요청은 확정 대기 상태가 되고, 소유자가 확정하면 Google 캘린더 초대와 Meet 링크가 메일로 간다.
(() => {
  const triggers = [...document.querySelectorAll("[data-meeting-open]")];
  let trigger = triggers[0];
  const dialog = document.getElementById("meeting-dialog");
  if (!trigger || !dialog || typeof dialog.showModal !== "function") return;

  const script = document.currentScript;
  const configUrl = new URL("meeting-config.json", script ? script.src : location.href);
  const lang = document.documentElement.lang === "ko" ? "ko" : "en";
  const OWNER_TZ = "Asia/Seoul";
  const OWNER_EMAIL = "33modeling@gmail.com";
  const MIN = 60000;
  const SLOT = 30 * MIN;
  const STEP = 15 * MIN;
  const STORE_KEY = "meet-booking:requests";

  const STRINGS = {
    ko: {
      eyebrow: "Google Meet · 김민수",
      title: "미팅 예약",
      sub: "날짜를 고르고 시간표에서 시작과 끝을 누르세요. 마우스로는 끌어서 고를 수도 있습니다.",
      close: "예약 창 닫기",
      monthTitle: (y, m) => `${y}년 ${m}월`,
      weekdays: ["일", "월", "화", "수", "목", "금", "토"],
      prevMonth: "이전 달", nextMonth: "다음 달", today: "오늘",
      prevDay: "전날", nextDay: "다음 날",
      dateList: "날짜", timeList: "시간",
      tzLabel: "시간대", tzOwner: "서울", tzMine: "내 시간",
      legendFree: "가능", legendBusy: "일정 있음", legendPick: "고른 시간",
      hintStart: "시작 시간을 누르세요",
      hintEnd: "끝 시간을 누르세요 · 같은 칸을 다시 누르면 그 칸만 고릅니다",
      hintDone: "바꾸려면 새 시작 시간을 누르세요",
      loading: "일정 확인 중…", loadFail: "일정을 불러오지 못했습니다", retry: "다시 시도",
      busy: "일정 있음", past: "지난 시간",
      slotFree: (a, b) => `${a}부터 ${b}까지, 가능`,
      slotBusy: (a, b) => `${a}부터 ${b}까지, 일정 있음`,
      slotPast: (a, b) => `${a}부터 ${b}까지, 지난 시간`,
      slotPicked: "고른 시간",
      clamped: "중간에 일정이 있어 그 앞까지만 골랐습니다",
      slotTaken: "이미 일정이 있는 시간입니다",
      picked: (text) => `고른 시간: ${text}`,
      pickLabel: "고른 시간", pickNone: "아직 고르지 않았습니다",
      start: "시작", end: "끝", inTz: (label) => `${label} 기준`,
      name: "이름", email: "이메일", memo: "메모", optional: "선택",
      memoHint: "논의하고 싶은 내용을 적어 주세요",
      submit: "예약 요청", sending: "보내는 중…",
      fineprint: "요청하면 확정 대기 상태가 됩니다. 확정되면 Google 캘린더 초대와 Meet 링크가 메일로 갑니다.",
      offline: "예약 서버에 연결하지 못해 메일로 요청을 보냅니다.",
      mailSend: "메일로 요청 보내기",
      needTime: "시간표에서 시간을 먼저 골라 주세요",
      needName: "이름을 적어 주세요",
      badEmail: "이메일 주소를 확인해 주세요",
      badMemo: "메모를 조금 줄여 주세요",
      conflict: "방금 그 시간에 다른 일정이 생겼습니다. 다른 시간을 골라 주세요.",
      pastErr: "이미 지난 시간입니다. 다른 시간을 골라 주세요.",
      rate: "요청이 많아 잠시 막혔습니다. 잠시 뒤 다시 시도해 주세요.",
      pendingCap: "이 메일로 확정 대기 중인 요청이 많습니다. 확정된 뒤 다시 요청해 주세요.",
      network: "요청을 보내지 못했습니다. 다시 시도하거나 메일로 보내 주세요.",
      next: "다음",
      barNone: "시작과 끝 시간을 누르세요",
      status: { pending: "요청 접수 (확정 대기)", confirming: "확정 처리 중", confirmed: "확정", rejected: "거절", expired: "기한 지남" },
      resultBody: (email) => `확정되면 Google 캘린더 초대와 Meet 링크가 ${email} 주소로 갑니다.`,
      viewStatus: "상태 보기", another: "다른 시간 요청", mine: "내 요청", join: "Meet 참여",
      mailSubject: "Google Meet 미팅 요청",
      mailBody: (when, name, memo) => `안녕하세요. 아래 시간에 Google Meet 미팅을 요청합니다.\n\n시간: ${when}\n이름: ${name}\n메모: ${memo || "(없음)"}\n`,
    },
    en: {
      eyebrow: "Google Meet · Minsoo Kim",
      title: "Book a meeting",
      sub: "Pick a date, then tap a start and an end on the time grid. With a mouse you can also drag.",
      close: "Close booking window",
      monthTitle: (y, m) => new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(y, m - 1, 1)),
      weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      prevMonth: "Previous month", nextMonth: "Next month", today: "Today",
      prevDay: "Previous day", nextDay: "Next day",
      dateList: "Dates", timeList: "Times",
      tzLabel: "Time zone", tzOwner: "Seoul", tzMine: "My time",
      legendFree: "Open", legendBusy: "Busy", legendPick: "Your pick",
      hintStart: "Tap a start time",
      hintEnd: "Tap an end time · tap the same row again to keep just that row",
      hintDone: "Tap a new start time to change it",
      loading: "Checking calendar…", loadFail: "Could not load the calendar", retry: "Try again",
      busy: "Busy", past: "Past",
      slotFree: (a, b) => `${a} to ${b}, open`,
      slotBusy: (a, b) => `${a} to ${b}, busy`,
      slotPast: (a, b) => `${a} to ${b}, past`,
      slotPicked: "selected",
      clamped: "Stopped before an existing event",
      slotTaken: "That time is already busy",
      picked: (text) => `Selected: ${text}`,
      pickLabel: "Your time", pickNone: "Nothing selected yet",
      start: "Start", end: "End", inTz: (label) => `${label}`,
      name: "Name", email: "Email", memo: "Note", optional: "optional",
      memoHint: "What would you like to discuss?",
      submit: "Request meeting", sending: "Sending…",
      fineprint: "Your request waits for confirmation. Once confirmed, a Google Calendar invitation with the Meet link arrives by email.",
      offline: "The booking server is unreachable, so the request goes by email.",
      mailSend: "Send request by email",
      needTime: "Pick a time on the grid first",
      needName: "Please enter your name",
      badEmail: "Please check the email address",
      badMemo: "Please shorten the note",
      conflict: "That time was just taken. Please pick another time.",
      pastErr: "That time has passed. Please pick another time.",
      rate: "Too many requests for now. Please try again a little later.",
      pendingCap: "This email already has several requests waiting. Please wait until they are confirmed.",
      network: "The request could not be sent. Try again or send it by email.",
      next: "Next",
      barNone: "Tap a start and an end time",
      status: { pending: "Request received (awaiting confirmation)", confirming: "Confirming", confirmed: "Confirmed", rejected: "Declined", expired: "Expired" },
      resultBody: (email) => `Once confirmed, a Google Calendar invitation with the Meet link goes to ${email}.`,
      viewStatus: "View status", another: "Request another time", mine: "My requests", join: "Join Meet",
      mailSubject: "Google Meet meeting request",
      mailBody: (when, name, memo) => `Hello, I would like to request a Google Meet at the time below.\n\nTime: ${when}\nName: ${name}\nNote: ${memo || "(none)"}\n`,
    },
  };
  const T = STRINGS[lang];

  // ── 시간대 계산 ─────────────────────────────────────
  const formatters = new Map();
  const partsOf = (tz, ms) => {
    if (!formatters.has(tz)) {
      formatters.set(tz, new Intl.DateTimeFormat("en-US", {
        timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", second: "2-digit", weekday: "short",
      }));
    }
    const out = {};
    for (const p of formatters.get(tz).formatToParts(new Date(ms))) out[p.type] = p.value;
    return {
      y: +out.year, m: +out.month, d: +out.day, h: +out.hour % 24, min: +out.minute, s: +out.second,
      w: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(out.weekday),
    };
  };
  const offsetOf = (tz, ms) => {
    const p = partsOf(tz, ms);
    return Date.UTC(p.y, p.m - 1, p.d, p.h, p.min, p.s) - Math.floor(ms / 1000) * 1000;
  };
  const zonedToUtc = (tz, y, m, d, h = 0, min = 0) => {
    const guess = Date.UTC(y, m - 1, d, h, min);
    const first = guess - offsetOf(tz, guess);
    const second = guess - offsetOf(tz, first);
    return first === second ? first : Math.min(first, second);
  };
  const addDays = ({ y, m, d }, n) => {
    const t = new Date(Date.UTC(y, m - 1, d + n));
    return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
  };
  const dayRange = (tz, date) => {
    const next = addDays(date, 1);
    return [zonedToUtc(tz, date.y, date.m, date.d), zonedToUtc(tz, next.y, next.m, next.d)];
  };
  const cmpDate = (a, b) => (a.y - b.y) || (a.m - b.m) || (a.d - b.d);
  const dateKey = ({ y, m, d }) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const pad = (n) => String(n).padStart(2, "0");
  const hm = (tz, ms, dayStart, dayEnd) => {
    if (dayEnd && ms === dayEnd && ms !== dayStart) return "24:00";
    const p = partsOf(tz, ms);
    return `${pad(p.h)}:${pad(p.min)}`;
  };
  const tzName = (tz) => (tz === OWNER_TZ ? T.tzOwner : tz.split("/").pop().replace(/_/g, " "));
  const gmt = (tz, ms) => {
    const off = offsetOf(tz, ms) / MIN;
    const abs = Math.abs(off);
    return `GMT${off >= 0 ? "+" : "−"}${Math.floor(abs / 60)}${abs % 60 ? ":" + pad(abs % 60) : ""}`;
  };
  const tzLabel = (tz, ms) => `${tzName(tz)} (${gmt(tz, ms)})`;
  const dateText = (p, withYear = true) => lang === "ko"
    ? `${withYear ? p.y + "년 " : ""}${p.m}월 ${p.d}일 (${T.weekdays[p.w]})`
    : `${T.weekdays[p.w]}, ${new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(Date.UTC(p.y, p.m - 1, 1))} ${p.d}${withYear ? ", " + p.y : ""}`;
  const rangeText = (tz, start, end) => {
    const a = partsOf(tz, start);
    const last = partsOf(tz, end - 1);
    const z = partsOf(tz, end);
    const same = a.y === last.y && a.m === last.m && a.d === last.d;
    if (same) {
      const endText = z.h === 0 && z.min === 0 && z.d !== a.d ? "24:00" : `${pad(z.h)}:${pad(z.min)}`;
      return `${dateText(a)} ${pad(a.h)}:${pad(a.min)}–${endText}`;
    }
    return `${dateText(a)} ${pad(a.h)}:${pad(a.min)} – ${dateText(z, false)} ${pad(z.h)}:${pad(z.min)}`;
  };
  const merge = (list) => {
    const sorted = list.filter((x) => x[1] > x[0]).map((x) => [x[0], x[1]]).sort((a, b) => a[0] - b[0]);
    const out = [];
    for (const cur of sorted) {
      const last = out[out.length - 1];
      if (last && cur[0] <= last[1]) last[1] = Math.max(last[1], cur[1]); else out.push(cur);
    }
    return out;
  };

  let visitorTz = OWNER_TZ;
  try {
    const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone || OWNER_TZ;
    visitorTz = detectedTz === "Asia/Pyongyang" ? OWNER_TZ : detectedTz;
    partsOf(visitorTz, Date.now());
  } catch { visitorTz = OWNER_TZ; }

  // ── 상태 ────────────────────────────────────────────
  const state = {
    built: false, tz: OWNER_TZ, view: null, date: null, sel: null, anchor: null, drag: null, suppressClick: false,
    apiBase: null, configPromise: null, offline: false, skew: 0, cache: new Map(), loading: false, loadError: false,
    openedAt: 0, sending: false, focusSlot: null, mine: [], platform: "meet",
  };
  // 문구 속 "Google Meet"·"Meet" 를 고른 방식 이름으로 바꾼다.
  const pt = (text, platform = state.platform) => platform === "zoom" ? String(text).replace(/Google Meet/g, "Zoom").replace(/\bMeet\b/g, "Zoom") : String(text);
  const now = () => Date.now() + state.skew;
  const todayIn = (tz) => { const p = partsOf(tz, now()); return { y: p.y, m: p.m, d: p.d }; };

  const els = {};
  const h = (tag, attrs = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat()) if (c != null) node.append(c);
    return node;
  };
  const icon = (d) => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = d;
    return svg;
  };
  const CHEVRON_L = '<path d="m14.5 6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
  const CHEVRON_R = '<path d="m9.5 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';

  // ── 저장(이 브라우저에서 보낸 요청) ───────────────────
  const loadMine = () => {
    try {
      const list = JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
      return Array.isArray(list) ? list.filter((r) => r && r.id && r.token && r.end > now() - 30 * 86400000).slice(0, 5) : [];
    } catch { return []; }
  };
  const saveMine = () => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state.mine.map(({ id, token, start, end, statusUrl, email, platform }) => ({ id, token, start, end, statusUrl, email, platform })))); } catch { /* 저장 불가 브라우저 */ }
  };

  // ── 화면 만들기 ──────────────────────────────────────
  function build() {
    state.built = true;
    dialog.classList.add("mb-dialog");
    dialog.setAttribute("aria-labelledby", "mb-title");
    dialog.setAttribute("aria-describedby", "mb-sub");
    dialog.replaceChildren();

    els.monthTitle = h("h3", { class: "mb-month-title", id: "mb-month-title", "aria-live": "polite" });
    els.prevMonth = h("button", { type: "button", class: "mb-icon-btn", "aria-label": T.prevMonth, onclick: () => shiftMonth(-1) }, icon(CHEVRON_L));
    els.nextMonth = h("button", { type: "button", class: "mb-icon-btn", "aria-label": T.nextMonth, onclick: () => shiftMonth(1) }, icon(CHEVRON_R));
    els.days = h("div", { class: "mb-days", role: "group", "aria-labelledby": "mb-month-title", onkeydown: onDayKey, onclick: onDayClick });
    els.todayBtn = h("button", { type: "button", class: "mb-text-btn", text: T.today, onclick: () => selectDate(todayIn(state.tz), { focus: true }) });

    els.tz = h("div", { class: "mb-tz", role: "group", "aria-label": T.tzLabel });
    els.dayTitle = h("h3", { class: "mb-day-title", id: "mb-day-title" });
    els.prevDay = h("button", { type: "button", class: "mb-icon-btn", "aria-label": T.prevDay, onclick: () => selectDate(addDays(state.date, -1)) }, icon(CHEVRON_L));
    els.nextDay = h("button", { type: "button", class: "mb-icon-btn", "aria-label": T.nextDay, onclick: () => selectDate(addDays(state.date, 1)) }, icon(CHEVRON_R));
    els.load = h("span", { class: "mb-load", role: "status" });
    els.hint = h("p", { class: "mb-hint", id: "mb-hint", "aria-live": "polite" });
    els.grid = h("div", { class: "mb-grid", role: "group", "aria-labelledby": "mb-day-title", "aria-describedby": "mb-hint" });
    els.scroll = h("div", { class: "mb-scroll" }, els.grid);
    els.grid.addEventListener("click", onSlotClick);
    els.grid.addEventListener("keydown", onSlotKey);
    els.grid.addEventListener("pointerdown", onPointerDown);

    els.mine = h("section", { class: "mb-mine", hidden: true, "aria-labelledby": "mb-mine-title" }, h("h3", { id: "mb-mine-title", text: T.mine }), h("ul"));
    els.pickValue = h("p", { class: "mb-pick-value", id: "mb-pick-value", "aria-live": "polite" });
    els.pickOther = h("p", { class: "mb-pick-other" });
    els.startSel = h("select", { id: "mb-start", onchange: onFineStart });
    els.endSel = h("select", { id: "mb-end", onchange: onFineEnd });
    els.fine = h("div", { class: "mb-fine", hidden: true },
      h("label", { for: "mb-start" }, h("span", { text: T.start }), els.startSel),
      h("span", { class: "mb-fine-dash", "aria-hidden": "true", text: "–" }),
      h("label", { for: "mb-end" }, h("span", { text: T.end }), els.endSel));
    els.pick = h("section", { class: "mb-pick", "aria-labelledby": "mb-pick-label" },
      h("p", { class: "mb-pick-label", id: "mb-pick-label", text: T.pickLabel }), els.pickValue, els.pickOther, els.fine);

    const field = (name, label, input, hint) => h("div", { class: "mb-field" },
      h("label", { for: `mb-${name}` }, label, hint ? h("span", { class: "mb-optional", text: ` (${hint})` }) : null),
      input, h("p", { class: "mb-field-error", id: `mb-${name}-error`, hidden: true }));
    els.name = h("input", { id: "mb-name", name: "name", autocomplete: "name", maxlength: "80", required: true, "aria-describedby": "mb-name-error" });
    els.email = h("input", { id: "mb-email", name: "email", type: "email", inputmode: "email", autocomplete: "email", maxlength: "254", required: true, spellcheck: "false", "aria-describedby": "mb-email-error" });
    els.memo = h("textarea", { id: "mb-memo", name: "memo", rows: "3", maxlength: "1000", placeholder: T.memoHint, "aria-describedby": "mb-memo-error" });
    els.honey = h("input", { name: "website", tabindex: "-1", autocomplete: "off" });
    els.formError = h("div", { class: "mb-form-error", role: "alert" });
    els.submit = h("button", { type: "submit", class: "mb-submit", text: T.submit });
    els.form = h("form", { class: "mb-form", novalidate: true, onsubmit: onSubmit },
      field("name", T.name, els.name), field("email", T.email, els.email), field("memo", T.memo, els.memo, T.optional),
      h("div", { class: "mb-hp", "aria-hidden": "true" }, h("label", {}, "Website", els.honey)),
      els.formError, els.submit, (els.fineprint = h("p", { class: "mb-fineprint", text: pt(T.fineprint) })));
    els.result = h("section", { class: "mb-result", hidden: true, tabindex: "-1", "aria-live": "polite" });

    els.barText = h("p", { class: "mb-bar-text" });
    els.barNext = h("button", { type: "button", class: "mb-bar-next", text: T.next, onclick: () => { els.side.scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" }); els.name.focus({ preventScroll: true }); } });
    els.side = h("section", { class: "mb-side", "aria-label": T.pickLabel }, els.mine, els.pick, els.form, els.result);

    const legend = h("ul", { class: "mb-legend" },
      h("li", {}, h("i", { class: "mb-swatch is-free" }), T.legendFree),
      h("li", {}, h("i", { class: "mb-swatch is-busy" }), T.legendBusy),
      h("li", {}, h("i", { class: "mb-swatch is-pick" }), T.legendPick));

    dialog.append(h("div", { class: "mb-shell" },
      h("header", { class: "mb-head" },
        h("div", { class: "mb-head-text" },
          h("p", { class: "mb-eyebrow" }, meetMark(), (els.eyebrow = h("span", { text: pt(T.eyebrow) }))),
          h("h2", { id: "mb-title", text: T.title }),
          h("p", { class: "mb-sub", id: "mb-sub", text: T.sub })),
        h("button", { type: "button", class: "mb-close", "aria-label": T.close, onclick: () => dialog.close() }, "×")),
      h("div", { class: "mb-body" },
        h("section", { class: "mb-month", "aria-label": T.dateList },
          h("div", { class: "mb-month-head" }, els.prevMonth, els.monthTitle, els.nextMonth),
          h("div", { class: "mb-weekdays", "aria-hidden": "true" }, T.weekdays.map((w, i) => h("span", { class: i === 0 ? "is-sun" : i === 6 ? "is-sat" : null, text: w }))),
          els.days,
          h("div", { class: "mb-month-foot" }, els.todayBtn, legend),
          els.tz),
        h("section", { class: "mb-day", "aria-label": T.timeList },
          h("div", { class: "mb-day-head" }, els.prevDay, els.dayTitle, els.nextDay, els.load),
          els.hint, els.scroll),
        els.side),
      h("div", { class: "mb-bar" }, els.barText, els.barNext)));
  }

  function meetMark() {
    return icon('<rect x="2.5" y="6" width="13" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m15.5 10.2 6-3.7v11l-6-3.7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>');
  }
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ── 데이터 ──────────────────────────────────────────
  function loadConfig() {
    if (!state.configPromise) {
      state.configPromise = fetch(configUrl, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : {}))
        .catch(() => ({}))
        .then((config) => {
          const base = typeof config.apiBase === "string" ? config.apiBase.trim().replace(/\/+$/, "") : "";
          try { state.apiBase = base && new URL(base).protocol === "https:" ? base : null; } catch { state.apiBase = null; }
          if (!state.apiBase && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base)) state.apiBase = base;
          state.offline = !state.apiBase;
        });
    }
    return state.configPromise;
  }

  function monthRange() {
    const { y, m } = state.view;
    const next = m === 12 ? { y: y + 1, m: 1 } : { y, m: m + 1 };
    return [zonedToUtc(state.tz, y, m, 1), zonedToUtc(state.tz, next.y, next.m, 1)];
  }

  let availabilityRequest = 0;
  const hasAvailability = () => state.cache.has(monthRange().join(":"));
  async function loadBusy(force = false) {
    const [from, to] = monthRange();
    const key = `${from}:${to}`;
    const request = ++availabilityRequest;
    state.loadError = false;
    if (force) state.cache.delete(key);
    state.loading = !state.cache.has(key);
    renderStatus();
    if (!state.loading) return;
    await loadConfig();
    if (request !== availabilityRequest) return;
    if (!state.apiBase) {
      state.cache.set(key, []);
      state.loading = false;
      renderStatus(); renderDay(); renderSide();
      return;
    }
    try {
      const res = await fetch(`${state.apiBase}/api/availability?from=${from}&to=${to}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(10000) });
      if (!res.ok) throw new Error("availability " + res.status);
      const data = await res.json();
      if (request !== availabilityRequest) return;
      if (!Array.isArray(data.busy)) throw new Error("Invalid availability response");
      if (Number.isFinite(data.now)) state.skew = data.now - Date.now();
      state.cache.set(key, merge(Array.isArray(data.busy) ? data.busy.filter((x) => Array.isArray(x)).map((x) => [+x[0], +x[1]]) : []));
      state.offline = false;
    } catch {
      if (request !== availabilityRequest) return;
      state.loadError = true;
    }
    state.loading = false;
    if (`${monthRange()[0]}:${monthRange()[1]}` === key) { dropInvalidSelection(); renderDay(); renderSide(); }
    renderStatus();
  }

  function busyList() {
    const [from, to] = monthRange();
    const list = [...(state.cache.get(`${from}:${to}`) || [])];
    for (const [k, v] of state.cache) if (k !== `${from}:${to}`) list.push(...v);
    return merge(list);
  }
  const isFree = (start, end) => hasAvailability() && start >= now() - 1000 && !busyList().some(([s, e]) => s < end && start < e);

  // ── 달력 ────────────────────────────────────────────
  function shiftMonth(delta) {
    let { y, m } = state.view;
    m += delta;
    if (m < 1) { m = 12; y -= 1; } else if (m > 12) { m = 1; y += 1; }
    const today = todayIn(state.tz);
    if (y < today.y || (y === today.y && m < today.m)) return;
    state.view = { y, m };
    const daysIn = new Date(Date.UTC(y, m, 0)).getUTCDate();
    let target = { y, m, d: Math.min(state.date.d, daysIn) };
    if (cmpDate(target, today) < 0) target = today;
    selectDate(target, { keepView: true });
  }

  function selectDate(date, { focus = false, keepView = false } = {}) {
    const today = todayIn(state.tz);
    if (cmpDate(date, today) < 0) date = today;
    const changed = !state.date || cmpDate(date, state.date) !== 0;
    state.date = date;
    if (!keepView || !state.view || state.view.y !== date.y || state.view.m !== date.m) state.view = { y: date.y, m: date.m };
    if (changed) { state.anchor = null; if (state.sel && !selOnDate()) state.sel = null; state.focusSlot = null; }
    renderMonth();
    renderDay({ scroll: changed });
    renderSide();
    loadBusy();
    if (focus) els.days.querySelector('[tabindex="0"]')?.focus();
  }
  const selOnDate = () => {
    if (!state.sel) return false;
    const [a, b] = dayRange(state.tz, state.date);
    return state.sel.start >= a && state.sel.end <= b;
  };

  function renderMonth() {
    const { y, m } = state.view;
    const today = todayIn(state.tz);
    els.monthTitle.textContent = T.monthTitle(y, m);
    els.prevMonth.disabled = y < today.y || (y === today.y && m <= today.m);
    const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
    const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const cells = [];
    for (let i = 0; i < first; i++) cells.push(h("span", { class: "mb-day-cell is-blank", "aria-hidden": "true" }));
    for (let d = 1; d <= count; d++) {
      const date = { y, m, d };
      const w = (first + d - 1) % 7;
      const past = cmpDate(date, today) < 0;
      const selected = cmpDate(date, state.date) === 0;
      const isToday = cmpDate(date, today) === 0;
      const p = { y, m, d, w };
      cells.push(h("button", {
        type: "button", class: `mb-day-cell${selected ? " is-selected" : ""}${isToday ? " is-today" : ""}${w === 0 ? " is-sun" : w === 6 ? " is-sat" : ""}`,
        "data-date": dateKey(date), disabled: past, tabindex: selected ? "0" : "-1",
        "aria-pressed": selected ? "true" : "false", "aria-current": isToday ? "date" : null,
        "aria-label": `${dateText(p)}${isToday ? ", " + T.today : ""}`,
      }, h("span", { text: String(d) })));
    }
    els.days.replaceChildren(...cells);
  }

  function onDayClick(event) {
    const button = event.target.closest("button[data-date]");
    if (!button || button.disabled) return;
    const [y, m, d] = button.dataset.date.split("-").map(Number);
    selectDate({ y, m, d }, { focus: true, keepView: true });
    // 휴대폰에서는 날짜를 누르면 그날 시간표가 보이게 내려 준다.
    if (matchMedia("(max-width: 680px)").matches) els.dayTitle.closest(".mb-day").scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" });
  }

  function onDayKey(event) {
    const button = event.target.closest("button[data-date]");
    if (!button) return;
    const [y, m, d] = button.dataset.date.split("-").map(Number);
    const date = { y, m, d };
    const w = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -w, End: 6 - w };
    let target = null;
    if (event.key in moves) target = addDays(date, moves[event.key]);
    else if (event.key === "PageUp" || event.key === "PageDown") {
      const dm = event.key === "PageUp" ? -1 : 1;
      const t = new Date(Date.UTC(y, m - 1 + dm, 1));
      const daysIn = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
      target = { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: Math.min(d, daysIn) };
    }
    if (!target) return;
    event.preventDefault();
    selectDate(target, { focus: true });
  }

  // ── 시간표 ──────────────────────────────────────────
  function slots() {
    const [a, b] = dayRange(state.tz, state.date);
    const list = [];
    for (let t = a; t < b; t += SLOT) list.push([t, Math.min(t + SLOT, b)]);
    return { a, b, list };
  }

  function renderDay({ scroll = false } = {}) {
    if (!state.date) return;
    const { a, b, list } = slots();
    const p = { ...state.date, w: new Date(Date.UTC(state.date.y, state.date.m - 1, state.date.d)).getUTCDay() };
    els.dayTitle.textContent = dateText(p);
    els.prevDay.disabled = cmpDate(state.date, todayIn(state.tz)) <= 0;
    const t = now();
    const busy = busyList().filter(([s, e]) => s < b && e > a).map(([s, e]) => [Math.max(s, a), Math.min(e, b)]);
    const rowOf = (ms) => (ms - a) / SLOT;
    const active = document.activeElement && els.grid.contains(document.activeElement) ? document.activeElement.dataset.start : null;
    const nodes = [];
    let focusable = state.focusSlot;
    const ready = hasAvailability();
    const firstFree = list.find(([s, e]) => isFree(s, e));
    if (focusable == null || focusable < a || focusable >= b) focusable = (state.sel && selOnDate() ? state.sel.start : null) ?? firstFree?.[0] ?? a;
    for (const [s, e] of list) {
      const past = e <= t || s < t;
      const taken = busy.some(([bs, be]) => bs < e && s < be);
      const free = ready && !past && !taken;
      const inSel = state.sel && s >= state.sel.start && e <= state.sel.end;
      const sp = partsOf(state.tz, s);
      const label = `${hm(state.tz, s)}`;
      const range = [hm(state.tz, s), hm(state.tz, e, a, b)];
      const aria = (free ? T.slotFree : past ? T.slotPast : T.slotBusy)(...range) + (inSel ? `, ${T.slotPicked}` : "");
      nodes.push(h("div", { class: `mb-row${sp.min === 0 ? " is-hour" : ""}` },
        h("span", { class: "mb-time", "aria-hidden": "true", text: label }),
        h("button", {
          type: "button", class: `mb-slot${free ? "" : past ? " is-past" : " is-busy"}${state.anchor === s ? " is-anchor" : ""}${inSel ? " is-in" : ""}`,
          "data-start": String(s), "data-end": String(e), tabindex: s === focusable ? "0" : "-1",
          "aria-disabled": free ? null : "true", "aria-pressed": inSel ? "true" : "false", "aria-label": aria,
        })));
    }
    const layer = h("div", { class: "mb-layer", "aria-hidden": "true" });
    if (t > a) layer.append(h("div", { class: "mb-block is-past", style: `top:0;height:calc(var(--mb-row) * ${Math.min(rowOf(Math.min(t, b)), list.length)})` }));
    const pastRows = t > a ? rowOf(Math.min(t, b)) : 0;
    for (const [s, e] of busy) {
      const top = Math.max(rowOf(s), pastRows);
      const height = rowOf(e) - top;
      if (height <= 0) continue;
      layer.append(h("div", { class: "mb-block is-busy", style: `top:calc(var(--mb-row) * ${top});height:calc(var(--mb-row) * ${height})` }, height >= 0.6 ? h("span", { text: T.busy }) : null));
    }
    if (state.sel && state.sel.end > a && state.sel.start < b) {
      const s = Math.max(state.sel.start, a);
      const e = Math.min(state.sel.end, b);
      layer.append(h("div", { class: "mb-block is-pick", style: `top:calc(var(--mb-row) * ${rowOf(s)});height:calc(var(--mb-row) * ${rowOf(e) - rowOf(s)})` },
        h("span", { text: `${hm(state.tz, s)}–${hm(state.tz, e, a, b)}` })));
    }
    if (t >= a && t < b) layer.append(h("div", { class: "mb-now", style: `top:calc(var(--mb-row) * ${rowOf(t)})` }));
    els.grid.replaceChildren(...nodes, layer);
    if (active) els.grid.querySelector(`[data-start="${active}"]`)?.focus({ preventScroll: true });
    if (scroll) {
      const target = state.sel && selOnDate() ? state.sel.start : Math.max(zonedToUtc(state.tz, state.date.y, state.date.m, state.date.d, 9), t >= a && t < b ? t - (t - a) % (60 * MIN) : a);
      requestAnimationFrame(() => {
        const row = els.grid.querySelector(".mb-row");
        const height = row ? row.getBoundingClientRect().height : 44;
        els.scroll.scrollTop = Math.max(0, rowOf(target) * height - 12);
      });
    }
    renderHint();
  }

  function renderStatus() {
    els.load.replaceChildren();
    if (state.loading) els.load.textContent = T.loading;
    else if (state.loadError) {
      els.load.append(h("span", { text: T.loadFail }), h("button", { type: "button", class: "mb-text-btn", text: T.retry, onclick: () => loadBusy(true) }));
    }
  }

  function renderHint() {
    els.hint.textContent = state.anchor != null ? T.hintEnd : state.sel ? T.hintDone : T.hintStart;
    els.hint.classList.toggle("is-end", state.anchor != null);
  }

  function slotFromEvent(event) {
    const slot = event.target.closest?.(".mb-slot");
    return slot && els.grid.contains(slot) ? slot : null;
  }

  // 시작 칸에서 끝 칸까지, 일정이 있으면 그 앞(뒤)까지만
  function rangeTo(anchor, target) {
    const { a, b } = slots();
    let start = Math.min(anchor, target);
    let end = Math.min(Math.max(anchor, target) + SLOT, b);
    let clamped = false;
    if (!isFree(start, end)) {
      clamped = true;
      if (target >= anchor) {
        let e = anchor + SLOT;
        while (e < end && isFree(anchor, e + SLOT)) e += SLOT;
        start = anchor; end = Math.min(e, b);
      } else {
        let s = anchor;
        while (s > start && isFree(s - SLOT, anchor + SLOT)) s -= SLOT;
        start = Math.max(s, a); end = anchor + SLOT;
      }
    }
    return { start, end, clamped };
  }

  function pick(slot, { finish = true } = {}) {
    if (!els.result.hidden) { els.result.hidden = true; els.form.hidden = false; els.pick.hidden = false; }
    const s = Number(slot.dataset.start);
    const e = Number(slot.dataset.end);
    state.focusSlot = s;
    if (state.anchor == null) {
      if (!isFree(s, e)) { say(T.slotTaken); return; }
      state.anchor = s;
      state.sel = { start: s, end: e };
    } else {
      const range = rangeTo(state.anchor, s);
      state.sel = { start: range.start, end: range.end };
      if (finish) state.anchor = null;
      if (range.clamped) say(T.clamped);
    }
    renderDay();
    renderSide();
    if (!finish) return;
    if (state.anchor == null) say(T.picked(rangeText(state.tz, state.sel.start, state.sel.end)));
  }

  function say(text) {
    els.hint.textContent = text;
    clearTimeout(say.timer);
    say.timer = setTimeout(renderHint, 2600);
  }

  function onSlotClick(event) {
    if (state.suppressClick) { state.suppressClick = false; return; }
    const slot = slotFromEvent(event);
    if (!slot) return;
    if (slot.getAttribute("aria-disabled") === "true" && state.anchor == null) { say(T.slotTaken); return; }
    pick(slot);
  }

  function focusSlotAt(index, extend) {
    const all = [...els.grid.querySelectorAll(".mb-slot")];
    const target = all[Math.max(0, Math.min(all.length - 1, index))];
    if (!target) return;
    if (extend) {
      const s = Number(target.dataset.start);
      const base = state.anchor ?? state.sel?.start ?? null;
      if (base == null) { if (isFree(s, Number(target.dataset.end))) { state.anchor = s; state.sel = { start: s, end: Number(target.dataset.end) }; } }
      else { const r = rangeTo(base, s); state.sel = { start: r.start, end: r.end }; state.anchor = base; }
    }
    state.focusSlot = Number(target.dataset.start);
    renderDay();
    renderSide();
    const node = els.grid.querySelector(`[data-start="${target.dataset.start}"]`);
    node?.focus();
    node?.scrollIntoView({ block: "nearest" });
  }

  function onSlotKey(event) {
    const slot = slotFromEvent(event);
    if (!slot) return;
    const all = [...els.grid.querySelectorAll(".mb-slot")];
    const i = all.indexOf(slot);
    const moves = { ArrowUp: -1, ArrowDown: 1, PageUp: -4, PageDown: 4, Home: -i, End: all.length - 1 - i };
    if (event.key in moves) {
      event.preventDefault();
      focusSlotAt(i + moves[event.key], event.shiftKey && !["Home", "End"].includes(event.key));
    }
  }

  els.keyup = (event) => {
    if (event.key === "Shift" && state.anchor != null && state.sel && state.sel.end - state.sel.start > SLOT) {
      state.anchor = null;
      renderDay(); renderSide();
      say(T.picked(rangeText(state.tz, state.sel.start, state.sel.end)));
    }
  };

  // 마우스·펜: 눌러서 끌면 범위, 그냥 누르면 탭과 같다. 터치는 스크롤을 위해 탭만 쓴다.
  function onPointerDown(event) {
    if (event.pointerType === "touch" || event.button !== 0) return;
    const slot = slotFromEvent(event);
    if (!slot || slot.getAttribute("aria-disabled") === "true") return;
    state.drag = { start: Number(slot.dataset.start), moved: false, prevAnchor: state.anchor, prevSel: state.sel };
    const move = (e) => {
      const over = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".mb-slot");
      const box = els.scroll.getBoundingClientRect();
      if (e.clientY < box.top + 28) els.scroll.scrollTop -= 12;
      else if (e.clientY > box.bottom - 28) els.scroll.scrollTop += 12;
      if (!over || !els.grid.contains(over)) return;
      const s = Number(over.dataset.start);
      if (!state.drag.moved && s === state.drag.start) return;
      state.drag.moved = true;
      const r = rangeTo(state.drag.start, s);
      state.anchor = null;
      state.sel = { start: r.start, end: r.end };
      state.focusSlot = s;
      renderDay(); renderSide();
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      if (state.drag?.moved) {
        state.suppressClick = true;
        setTimeout(() => { state.suppressClick = false; }, 0);
        say(T.picked(rangeText(state.tz, state.sel.start, state.sel.end)));
      }
      state.drag = null;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  // ── 시간대 ──────────────────────────────────────────
  function renderTz() {
    els.tz.replaceChildren();
    const t = now();
    if (visitorTz === OWNER_TZ) {
      els.tz.append(h("p", { class: "mb-tz-only" }, h("span", { class: "mb-tz-label", text: T.tzLabel }), tzLabel(OWNER_TZ, t)));
      return;
    }
    els.tz.append(h("span", { class: "mb-tz-label", text: T.tzLabel }));
    for (const [tz, name, city] of [[OWNER_TZ, T.tzOwner, ""], [visitorTz, T.tzMine, tzName(visitorTz)]]) {
      els.tz.append(h("button", {
        type: "button", class: `mb-tz-btn${state.tz === tz ? " is-on" : ""}`, "aria-pressed": state.tz === tz ? "true" : "false",
        "data-tz": tz, title: tz, onclick: () => setTz(tz),
      }, `${name} · `, city ? h("span", { class: "mb-tz-city", text: `${city} ` }) : null, gmt(tz, t)));
    }
  }

  function setTz(tz) {
    if (tz === state.tz) return;
    state.tz = tz;
    state.anchor = null;
    const p = partsOf(tz, state.sel ? state.sel.start : now());
    state.date = null;
    renderTz();
    selectDate({ y: p.y, m: p.m, d: p.d });
  }

  // ── 고른 시간·요청 폼 ─────────────────────────────────
  function renderSide() {
    if (!state.sel) {
      els.pickValue.textContent = T.pickNone;
      els.pickValue.classList.add("is-empty");
      els.pickOther.hidden = true;
      els.fine.hidden = true;
      els.barText.textContent = state.anchor != null ? T.hintEnd : T.barNone;
      els.barNext.disabled = true;
    } else {
      const text = rangeText(state.tz, state.sel.start, state.sel.end);
      els.pickValue.textContent = `${text}`;
      els.pickValue.classList.remove("is-empty");
      const other = state.tz !== OWNER_TZ ? OWNER_TZ : visitorTz !== OWNER_TZ ? visitorTz : null;
      const lines = [tzLabel(state.tz, state.sel.start)];
      if (other) lines.push(`${T.inTz(other === OWNER_TZ ? T.tzOwner : T.tzMine)} ${rangeText(other, state.sel.start, state.sel.end)}`);
      els.pickOther.textContent = lines.join(" · ");
      els.pickOther.hidden = false;
      els.barText.textContent = `${hm(state.tz, state.sel.start)}–${hm(state.tz, state.sel.end, ...dayRange(state.tz, state.date))} · ${dateText({ ...state.date, w: new Date(Date.UTC(state.date.y, state.date.m - 1, state.date.d)).getUTCDay() }, false)}`;
      els.barNext.disabled = state.anchor != null;
      renderFine();
    }
    els.submit.textContent = state.sending ? T.sending : state.offline ? T.mailSend : T.submit;
    els.submit.disabled = state.sending;
    els.formError.replaceChildren();
    if (state.offline && state.apiBase === null && state.configPromise) els.formError.append(h("p", { class: "mb-note", text: T.offline }));
  }

  function renderFine() {
    if (!state.sel || !selOnDate()) { els.fine.hidden = true; return; }
    els.fine.hidden = false;
    const [a, b] = dayRange(state.tz, state.date);
    const starts = [];
    for (let t = a; t < b; t += STEP) if (isFree(t, t + STEP)) starts.push(t);
    if (!starts.includes(state.sel.start)) starts.push(state.sel.start);
    starts.sort((x, y) => x - y);
    els.startSel.replaceChildren(...starts.map((t) => h("option", { value: String(t), selected: t === state.sel.start, text: hm(state.tz, t) })));
    const ends = [];
    for (let t = state.sel.start + STEP; t <= b && isFree(state.sel.start, t); t += STEP) ends.push(t);
    if (!ends.includes(state.sel.end)) ends.push(state.sel.end);
    ends.sort((x, y) => x - y);
    els.endSel.replaceChildren(...ends.map((t) => h("option", { value: String(t), selected: t === state.sel.end, text: hm(state.tz, t, a, b) })));
  }

  function onFineStart() {
    const start = Number(els.startSel.value);
    const length = state.sel.end - state.sel.start;
    let end = start + length;
    const [, b] = dayRange(state.tz, state.date);
    end = Math.min(end, b);
    while (end > start + STEP && !isFree(start, end)) end -= STEP;
    state.anchor = null;
    state.sel = { start, end: Math.max(end, start + STEP) };
    renderDay(); renderSide();
    els.startSel.focus();
  }
  function onFineEnd() {
    state.anchor = null;
    state.sel = { start: state.sel.start, end: Number(els.endSel.value) };
    renderDay(); renderSide();
    els.endSel.focus();
  }

  function dropInvalidSelection() {
    if (state.sel && !isFree(state.sel.start, state.sel.end)) { state.sel = null; state.anchor = null; return true; }
    return false;
  }

  function fieldError(name, message) {
    const input = els[name];
    const error = dialog.querySelector(`#mb-${name}-error`);
    input.setAttribute("aria-invalid", message ? "true" : "false");
    error.hidden = !message;
    error.textContent = message || "";
  }

  function showFormError(message, { mail = false, retry = false } = {}) {
    els.formError.replaceChildren(h("p", { text: message }));
    if (mail) els.formError.append(h("a", { class: "mb-mail-link", href: mailtoHref(), text: T.mailSend }));
    if (retry) els.formError.append(h("button", { type: "button", class: "mb-text-btn", text: T.retry, onclick: () => els.form.requestSubmit() }));
  }

  function mailtoHref() {
    const when = state.sel ? `${rangeText(OWNER_TZ, state.sel.start, state.sel.end)} (${tzLabel(OWNER_TZ, state.sel.start)})${visitorTz !== OWNER_TZ ? ` / ${rangeText(visitorTz, state.sel.start, state.sel.end)} (${tzLabel(visitorTz, state.sel.start)})` : ""}` : "";
    return `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(pt(T.mailSubject))}&body=${encodeURIComponent(pt(T.mailBody(when, els.name.value.trim(), els.memo.value.trim())))}`;
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (state.sending) return;
    const name = els.name.value.trim();
    const email = els.email.value.trim();
    const memo = els.memo.value.trim();
    let bad = false;
    fieldError("name", name ? "" : T.needName); bad ||= !name;
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
    fieldError("email", emailOk ? "" : T.badEmail); bad ||= !emailOk;
    fieldError("memo", memo.length <= 1000 ? "" : T.badMemo); bad ||= memo.length > 1000;
    if (!state.sel || state.anchor != null) { showFormError(T.needTime); if (!bad) els.grid.querySelector('.mb-slot[tabindex="0"]')?.focus(); return; }
    if (bad) { dialog.querySelector('[aria-invalid="true"]')?.focus(); return; }
    if (state.sel.start < now()) { showFormError(T.pastErr); return; }
    await loadConfig();
    if (!state.apiBase) { location.href = mailtoHref(); return; }
    state.sending = true; renderSide();
    try {
      const res = await fetch(`${state.apiBase}/api/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ start: state.sel.start, end: state.sel.end, name, email, memo, timeZone: visitorTz, lang, platform: state.platform, website: els.honey.value, elapsed: Date.now() - state.openedAt }),
        signal: AbortSignal.timeout(15000),
      });
      const data = await res.json().catch(() => ({}));
      state.sending = false;
      if (res.status === 201) { onCreated(data, { email, start: state.sel.start, end: state.sel.end }); return; }
      renderSide();
      if (res.status === 409) {
        state.sel = null; state.anchor = null;
        await loadBusy(true);
        renderDay(); renderSide();
        showFormError(T.conflict);
      } else if (res.status === 400 && data.fields) {
        if (data.fields.name) fieldError("name", T.needName);
        if (data.fields.email) fieldError("email", T.badEmail);
        if (data.fields.memo) fieldError("memo", T.badMemo);
        if (data.fields.time) showFormError(data.fields.time === "past" ? T.pastErr : T.needTime);
      } else if (res.status === 429) {
        showFormError(data.error === "too_many_pending" ? T.pendingCap : T.rate, { mail: true });
      } else {
        showFormError(T.network, { mail: true, retry: true });
      }
    } catch {
      state.sending = false;
      renderSide();
      showFormError(T.network, { mail: true, retry: true });
    }
  }

  function onCreated(data, { email, start, end }) {
    const entry = { id: data.id, token: data.token, statusUrl: data.statusUrl, start, end, email, status: "pending", platform: state.platform };
    state.mine = [entry, ...state.mine.filter((r) => r.id !== entry.id)].slice(0, 5);
    saveMine();
    state.sel = null; state.anchor = null;
    els.form.hidden = true;
    els.pick.hidden = true;
    els.result.hidden = false;
    els.result.replaceChildren(
      h("p", { class: "mb-result-badge is-pending" }, h("span", { "aria-hidden": "true", text: "✓" }), T.status.pending),
      h("p", { class: "mb-result-time", text: `${rangeText(state.tz, start, end)}` }),
      h("p", { class: "mb-result-tz", text: tzLabel(state.tz, start) + (state.tz !== OWNER_TZ ? ` · ${T.inTz(T.tzOwner)} ${rangeText(OWNER_TZ, start, end)}` : visitorTz !== OWNER_TZ ? ` · ${T.inTz(T.tzMine)} ${rangeText(visitorTz, start, end)}` : "") }),
      h("p", { class: "mb-result-body", text: pt(T.resultBody(email)) }),
      h("div", { class: "mb-result-actions" },
        data.statusUrl ? h("a", { class: "mb-secondary", href: data.statusUrl, target: "_blank", rel: "noopener noreferrer", text: `${T.viewStatus} ↗` }) : null,
        h("button", { type: "button", class: "mb-secondary", text: T.another, onclick: resetForm })));
    els.result.focus({ preventScroll: true });
    els.result.scrollIntoView({ block: "nearest" });
    renderMine();
    loadBusy(true).then(() => renderDay());
    renderDay(); renderSide();
  }

  function resetForm() {
    els.result.hidden = true;
    els.form.hidden = false;
    els.pick.hidden = false;
    els.memo.value = "";
    renderSide();
    els.grid.querySelector('.mb-slot[tabindex="0"]')?.focus();
  }

  async function refreshMine() {
    state.mine = loadMine();
    renderMine();
    await loadConfig();
    if (!state.apiBase || !state.mine.length) return;
    await Promise.all(state.mine.map(async (r) => {
      try {
        const res = await fetch(`${state.apiBase}/api/requests/${encodeURIComponent(r.id)}?t=${encodeURIComponent(r.token)}`, { signal: AbortSignal.timeout(8000) });
        if (res.status === 404) { r.gone = true; return; }
        if (!res.ok) return;
        const data = await res.json();
        r.status = data.status; r.meetUrl = data.meetUrl || null; if (data.platform) r.platform = data.platform;
      } catch { /* 다음에 다시 확인 */ }
    }));
    state.mine = state.mine.filter((r) => !r.gone);
    saveMine();
    renderMine();
  }

  function renderMine() {
    const list = els.mine.querySelector("ul");
    list.replaceChildren(...state.mine.map((r) => {
      const status = r.status || "pending";
      return h("li", { class: "mb-mine-item" },
        h("span", { class: `mb-badge is-${status}`, text: T.status[status] || T.status.pending }),
        h("span", { class: "mb-mine-time", text: rangeText(state.tz, r.start, r.end) }),
        h("span", { class: "mb-mine-links" },
          status === "confirmed" && r.meetUrl ? h("a", { href: r.meetUrl, target: "_blank", rel: "noopener noreferrer", class: "mb-link-strong", text: `${pt(T.join, r.platform)} ↗` }) : null,
          r.statusUrl ? h("a", { href: r.statusUrl, target: "_blank", rel: "noopener noreferrer", text: T.viewStatus }) : null));
    }));
    els.mine.hidden = state.mine.length === 0;
  }

  // ── 열고 닫기 ────────────────────────────────────────
  function open(event) {
    event.preventDefault();
    if (dialog.open) return;
    trigger = event.currentTarget;
    state.platform = trigger.dataset.meetingOpen === "zoom" ? "zoom" : "meet";
    if (!state.built) build();
    els.eyebrow.textContent = pt(T.eyebrow);
    els.fineprint.textContent = pt(T.fineprint);
    state.openedAt ||= Date.now();
    dialog.showModal();
    trigger.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("meeting-open");
    renderTz();
    selectDate(state.date && cmpDate(state.date, todayIn(state.tz)) >= 0 ? state.date : todayIn(state.tz));
    renderDay({ scroll: true });
    refreshMine();
    loadConfig().then(() => renderSide());
    requestAnimationFrame(() => els.days.querySelector('[tabindex="0"]')?.focus({ preventScroll: true }));
  }

  triggers.forEach((t) => t.addEventListener("click", open));
  dialog.addEventListener("cancel", (event) => {
    if (state.anchor != null) {
      event.preventDefault();
      state.anchor = null;
      if (state.sel && state.sel.end - state.sel.start <= SLOT) state.sel = null;
      renderDay(); renderSide();
    }
  });
  dialog.addEventListener("keyup", (event) => els.keyup?.(event));
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    state.anchor = null;
    trigger.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("meeting-open");
    trigger.focus({ preventScroll: true });
  });
})();
