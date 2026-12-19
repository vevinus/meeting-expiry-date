import {
  annualHours, savedHoursFor, daysLeft, freshness, voteTotal,
  renewalVerdict, sweepExpired, formatHours, workdays, DAY_MS,
} from "./logic.js";

const I18N = {
  ko: {
    title: "회의 유통기한",
    tagline: "모든 반복 회의에 유통기한을 붙입니다. 계속할 이유를 증명 못 하면, 자동으로 사라집니다.",
    reset: "데모 초기화",
    statAtRisk: "시간/년 — 지금 회의들이 먹는 시간",
    statSaved: "시간/년 — 되찾은 시간",
    statWorkdays: "근무일 — 되찾은 시간 환산",
    statCritical: "개 — 3일 안에 만료되는 회의",
    boardTitle: "유통기한이 붙은 회의들",
    advance: "⏩ 데모: 7일 앞당기기",
    emptyBoard: "살아남은 회의가 없습니다. 전부 만료됐거나 폐지됐어요. 🎉",
    graveyardTitle: "🪦 회의 묘지 — 사라진 회의와 되찾은 시간",
    emptyGraveyard: "아직 사라진 회의가 없습니다. 첫 만료를 기다리는 중…",
    addTitle: "새 회의에 유통기한 붙이기",
    fName: "회의 이름", fAttendees: "참석자 수", fDuration: "길이(분)",
    fFreq: "주기", fShelf: "유통기한(일)",
    freqWeekly: "매주", freqBiweekly: "격주", freqMonthly: "매월",
    addBtn: "유통기한 붙여서 등록",
    howTitle: "규칙은 단순합니다",
    how1: "모든 반복 회의는 유통기한을 갖고 태어납니다.",
    how2: "만료 전에 참석자가 투표합니다: 유지 / 축소 / 비동기 전환 / 폐지.",
    how3: "살아남으려면 찬성이 반대보다 많고, 계속할 이유를 글로 증명해야 합니다. 동점이면 사라집니다.",
    how4: "아무도 신경 쓰지 않으면 만료일에 자동으로 삭제되고, 절약된 시간이 숫자로 남습니다.",
    footer: "회의 유통기한 · AWS Amplify Your Ideas 출품작 · 로그인 없이 바로 눌러볼 수 있는 데모입니다. 데이터는 이 브라우저에만 저장됩니다.",
    perYear: (h) => `이 회의는 1년에 <b>${formatHours(h)}시간</b>을 먹습니다.`,
    meta: (m) => `${m.attendees}명 · ${m.durationMin}분 · ${{ weekly: "매주", biweekly: "격주", monthly: "매월" }[m.frequency]}`,
    expiresOn: (d) => `유통기한 ${d}`,
    dday: (d) => (d === 0 ? "오늘 만료" : `D-${d}`),
    countdown: (t) => `만료까지 ${t}`,
    votes: { keep: "✅ 유지", shrink: "✂️ 축소", async: "💬 비동기 전환", abolish: "🗑 폐지" },
    justifyPlaceholder: "계속해야 하는 이유를 적어주세요 (10자 이상)",
    judgeBtn: "연장 심사 받기",
    hint: "찬성(유지+축소)이 반대(비동기+폐지)보다 많고 이유가 있어야 살아남습니다.",
    preview: (h) => `⚠️ 이 회의는 1년에 ${formatHours(h)}시간(${workdays(h)}근무일)을 먹게 됩니다. 그래도 필요하신가요?`,
    deadSaved: (h) => `+${formatHours(h)}시간/년 되찾음`,
    deadReason: { expired: "유통기한 만료 — 아무도 연장하지 않음", abolished: "투표로 폐지", async: "비동기 공지로 전환", shrunk: "절반으로 축소" },
    toastExpired: (names, h) => `🪦 만료되어 삭제됐습니다: ${names} — 연 ${formatHours(h)}시간을 되찾았어요.`,
    toastRenewed: (name) => `✅ '${name}' 연장 승인! 유통기한이 30일 늘었습니다.`,
    toastShrunk: (name, h) => `✂️ '${name}' 축소 승인 — 연 ${formatHours(h)}시간 절약, 유통기한 30일 연장.`,
    toastAsync: (name, h) => `💬 '${name}'은(는) 비동기 공지로 전환 — 연 ${formatHours(h)}시간 절약.`,
    toastAbolished: (name, h) => `🗑 '${name}' 폐지 확정 — 연 ${formatHours(h)}시간을 되찾았어요.`,
    toastNeedsReason: "찬성은 많지만, 계속할 이유를 10자 이상 적어야 살아남습니다.",
    toastAdded: (name) => `🏷 '${name}' 등록 완료. 유통기한이 붙었습니다.`,
    clock: (d, offset) => `오늘 ${d}${offset ? ` (데모 +${offset}일)` : ""}`,
  },
  en: {
    title: "Meeting Expiry Date",
    tagline: "Every recurring meeting gets an expiry date. Fail to prove it deserves to live, and it disappears automatically.",
    reset: "Reset demo",
    statAtRisk: "hrs/year — eaten by current meetings",
    statSaved: "hrs/year — time won back",
    statWorkdays: "workdays — won back, converted",
    statCritical: "meetings expire within 3 days",
    boardTitle: "Meetings with expiry dates",
    advance: "⏩ Demo: skip 7 days",
    emptyBoard: "No surviving meetings. Everything expired or was abolished. 🎉",
    graveyardTitle: "🪦 Meeting graveyard — gone, and the time they gave back",
    emptyGraveyard: "Nothing here yet. Waiting for the first expiry…",
    addTitle: "Put an expiry date on a new meeting",
    fName: "Meeting name", fAttendees: "Attendees", fDuration: "Length (min)",
    fFreq: "Frequency", fShelf: "Shelf life (days)",
    freqWeekly: "Weekly", freqBiweekly: "Biweekly", freqMonthly: "Monthly",
    addBtn: "Register with expiry date",
    howTitle: "The rules are simple",
    how1: "Every recurring meeting is born with an expiry date.",
    how2: "Before it expires, attendees vote: keep / shrink / go async / abolish.",
    how3: "To survive, keep-votes must beat kill-votes AND someone must write down why. A tie means death.",
    how4: "If nobody cares, it auto-deletes on the expiry date — and the saved hours stay on the scoreboard.",
    footer: "Meeting Expiry Date · Built for AWS Amplify Your Ideas · No-login demo; data lives only in this browser.",
    perYear: (h) => `This meeting eats <b>${formatHours(h)} hours</b> a year.`,
    meta: (m) => `${m.attendees} people · ${m.durationMin} min · ${m.frequency}`,
    expiresOn: (d) => `Expires ${d}`,
    dday: (d) => (d === 0 ? "Expires today" : `D-${d}`),
    countdown: (t) => `${t} left`,
    votes: { keep: "✅ Keep", shrink: "✂️ Shrink", async: "💬 Go async", abolish: "🗑 Abolish" },
    justifyPlaceholder: "Why must this meeting live? (10+ characters)",
    judgeBtn: "Face the renewal review",
    hint: "Keep+shrink must beat async+abolish, with a written reason, to survive.",
    preview: (h) => `⚠️ This meeting will eat ${formatHours(h)} hours a year (${workdays(h)} workdays). Still worth it?`,
    deadSaved: (h) => `+${formatHours(h)} hrs/year won back`,
    deadReason: { expired: "Expired — nobody renewed it", abolished: "Abolished by vote", async: "Converted to async updates", shrunk: "Shrunk by half" },
    toastExpired: (names, h) => `🪦 Expired and deleted: ${names} — ${formatHours(h)} hrs/year won back.`,
    toastRenewed: (name) => `✅ '${name}' renewed! Shelf life extended by 30 days.`,
    toastShrunk: (name, h) => `✂️ '${name}' shrunk — saving ${formatHours(h)} hrs/year, extended 30 days.`,
    toastAsync: (name, h) => `💬 '${name}' goes async — saving ${formatHours(h)} hrs/year.`,
    toastAbolished: (name, h) => `🗑 '${name}' abolished — ${formatHours(h)} hrs/year won back.`,
    toastNeedsReason: "Votes say keep, but a 10+ character reason is required to survive.",
    toastAdded: (name) => `🏷 '${name}' registered — expiry date attached.`,
    clock: (d, offset) => `Today ${d}${offset ? ` (demo +${offset}d)` : ""}`,
  },
};

const KEY = "meeting-expiry-v1";
let lang = localStorage.getItem(KEY + "-lang") || "ko";
const t = () => I18N[lang];

function seed() {
  const now = Date.now();
  const mk = (id, name, attendees, durationMin, frequency, inDays, votes) => ({
    id, name, attendees, durationMin, frequency,
    expiresAt: now + inDays * DAY_MS, votes, myVote: null, status: "active",
  });
  return {
    offsetDays: 0,
    meetings: [
      mk("m1", "주간 전사 싱크", 24, 60, "weekly", 2, { keep: 5, shrink: 6, async: 8, abolish: 5 }),
      mk("m2", "프로젝트 상태 보고", 9, 30, "weekly", 5, { keep: 2, shrink: 3, async: 3, abolish: 1 }),
      mk("m3", "월간 KPI 리뷰", 14, 90, "monthly", 12, { keep: 9, shrink: 2, async: 1, abolish: 0 }),
      mk("m4", "데일리 스탠드업", 7, 15, "weekly", 21, { keep: 6, shrink: 1, async: 0, abolish: 0 }),
      mk("m5", "옛날 캠페인 회고 (끝난 지 3개월)", 11, 60, "biweekly", 1, { keep: 0, shrink: 0, async: 2, abolish: 4 }),
    ],
    graveyard: [],
  };
}

let state;
try { state = JSON.parse(localStorage.getItem(KEY)) || seed(); }
catch { state = seed(); }

const now = () => Date.now() + state.offsetDays * DAY_MS;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };
const $ = (s) => document.querySelector(s);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 5200);
}

function bury(meeting, reason) {
  state.graveyard.unshift({
    name: meeting.name, reason,
    saved: savedHoursFor(meeting, reason),
    at: now(),
  });
}

function sweep() {
  const { active, expired } = sweepExpired(state.meetings, now());
  if (!expired.length) return;
  state.meetings = active;
  let saved = 0;
  for (const m of expired) { bury(m, "expired"); saved += savedHoursFor(m, "expired"); }
  toast(t().toastExpired(expired.map((m) => m.name).join(", "), saved));
}

function countdownText(meeting) {
  let ms = Math.max(0, meeting.expiresAt - now());
  const d = Math.floor(ms / DAY_MS); ms -= d * DAY_MS;
  const h = Math.floor(ms / 3600000); ms -= h * 3600000;
  const min = Math.floor(ms / 60000); const s = Math.floor((ms % 60000) / 1000);
  return lang === "ko" ? `${d}일 ${h}시간 ${min}분 ${s}초` : `${d}d ${h}h ${min}m ${s}s`;
}

function render() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const v = t()[el.dataset.i18n];
    if (typeof v === "string") el.textContent = v;
  });
  $("#langToggle").textContent = lang === "ko" ? "EN" : "한국어";
  $("#clockLabel").textContent = t().clock(
    new Date(now()).toLocaleDateString(lang === "ko" ? "ko-KR" : "en-US"),
    state.offsetDays,
  );

  const active = [...state.meetings].sort((a, b) => a.expiresAt - b.expiresAt);
  const atRisk = active.reduce((sum, m) => sum + annualHours(m), 0);
  const saved = state.graveyard.reduce((sum, g) => sum + g.saved, 0);
  $("#statAtRisk").textContent = formatHours(atRisk);
  $("#statSaved").textContent = formatHours(saved);
  $("#statWorkdays").textContent = formatHours(workdays(saved));
  $("#statCritical").textContent = active.filter((m) => daysLeft(m, now()) <= 3).length;

  $("#emptyBoard").hidden = active.length > 0;
  $("#meetingList").innerHTML = active.map((m) => {
    const band = freshness(m, now());
    const total = Math.max(1, voteTotal(m.votes));
    const seg = (k) => `<i class="${k}" style="width:${(m.votes[k] / total) * 100}%"></i>`;
    const voteBtn = (k) =>
      `<button type="button" class="vote-btn ${m.myVote === k ? "mine" : ""}" data-vote="${k}" data-id="${m.id}">${t().votes[k]} ${m.votes[k]}</button>`;
    return `<article class="meeting ${band}">
      <div class="meeting-head">
        <div>
          <h3>${esc(m.name)}</h3>
          <div class="meta">${t().meta(m)} · ${t().expiresOn(new Date(m.expiresAt).toLocaleDateString(lang === "ko" ? "ko-KR" : "en-US"))}</div>
          <div class="countdown" data-countdown="${m.id}">${t().countdown(countdownText(m))}</div>
        </div>
        <div class="dday ${band}">${t().dday(daysLeft(m, now()))}</div>
      </div>
      <p class="cost">${t().perYear(annualHours(m))}</p>
      <div class="bar">${seg("keep")}${seg("shrink")}${seg("async")}${seg("abolish")}</div>
      <div class="vote-row">${voteBtn("keep")}${voteBtn("shrink")}${voteBtn("async")}${voteBtn("abolish")}</div>
      <form class="justify" data-justify="${m.id}">
        <input name="reason" maxlength="200" placeholder="${t().justifyPlaceholder}" />
        <button type="submit">${t().judgeBtn}</button>
      </form>
      <p class="hint">${t().hint}</p>
    </article>`;
  }).join("");

  $("#emptyGraveyard").hidden = state.graveyard.length > 0;
  $("#graveyard").innerHTML = state.graveyard.map((g) => `
    <div class="dead">
      <span><b>${esc(g.name)}</b> · ${t().deadReason[g.reason]}</span>
      <span class="saved">${t().deadSaved(g.saved)}</span>
    </div>`).join("");

  updatePreview();
}

function updatePreview() {
  const f = new FormData($("#addForm"));
  const h = annualHours({
    attendees: Number(f.get("attendees")) || 0,
    durationMin: Number(f.get("durationMin")) || 0,
    frequency: f.get("frequency"),
  });
  $("#costPreview").textContent = t().preview(h);
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-vote]");
  if (!btn) return;
  const m = state.meetings.find((x) => x.id === btn.dataset.id);
  if (!m) return;
  if (m.myVote) m.votes[m.myVote] = Math.max(0, m.votes[m.myVote] - 1);
  m.myVote = m.myVote === btn.dataset.vote ? null : btn.dataset.vote;
  if (m.myVote) m.votes[m.myVote] += 1;
  save(); render();
});

document.addEventListener("submit", (e) => {
  const form = e.target.closest("[data-justify]");
  if (!form) return;
  e.preventDefault();
  const m = state.meetings.find((x) => x.id === form.dataset.justify);
  if (!m) return;
  const verdict = renewalVerdict(m, form.reason.value);
  if (verdict === "needs-reason") { toast(t().toastNeedsReason); return; }
  if (verdict === "renewed" || verdict === "shrunk") {
    if (verdict === "shrunk") {
      const savedH = savedHoursFor(m, "shrunk");
      m.durationMin = Math.max(5, Math.round(m.durationMin / 2));
      state.graveyard.unshift({ name: m.name, reason: "shrunk", saved: savedH, at: now() });
      toast(t().toastShrunk(m.name, savedH));
    } else toast(t().toastRenewed(m.name));
    m.expiresAt = now() + 30 * DAY_MS;
    m.votes = { keep: 0, shrink: 0, async: 0, abolish: 0 };
    m.myVote = null;
  } else {
    bury(m, verdict);
    state.meetings = state.meetings.filter((x) => x.id !== m.id);
    toast(verdict === "async"
      ? t().toastAsync(m.name, savedHoursFor(m, "async"))
      : t().toastAbolished(m.name, savedHoursFor(m, "abolished")));
  }
  save(); render();
});

$("#addForm").addEventListener("input", updatePreview);
$("#addForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const name = String(f.get("name")).trim();
  if (!name) return;
  state.meetings.push({
    id: "m" + Date.now().toString(36),
    name,
    attendees: Number(f.get("attendees")),
    durationMin: Number(f.get("durationMin")),
    frequency: f.get("frequency"),
    expiresAt: now() + Number(f.get("shelfDays")) * DAY_MS,
    votes: { keep: 0, shrink: 0, async: 0, abolish: 0 },
    myVote: null, status: "active",
  });
  e.target.reset();
  e.target.attendees.value = 6; e.target.durationMin.value = 60; e.target.shelfDays.value = 30;
  save(); render();
  toast(t().toastAdded(name));
});

$("#advanceTime").addEventListener("click", () => {
  state.offsetDays += 7;
  sweep(); save(); render();
});
$("#resetDemo").addEventListener("click", () => {
  state = seed(); save(); render();
});
$("#langToggle").addEventListener("click", () => {
  lang = lang === "ko" ? "en" : "ko";
  try { localStorage.setItem(KEY + "-lang", lang); } catch {}
  render();
});

// Live countdown tick + auto-expiry sweep every second.
setInterval(() => {
  const before = state.meetings.length;
  sweep();
  if (state.meetings.length !== before) { save(); render(); return; }
  document.querySelectorAll("[data-countdown]").forEach((el) => {
    const m = state.meetings.find((x) => x.id === el.dataset.countdown);
    if (m) el.textContent = t().countdown(countdownText(m));
  });
}, 1000);

sweep();
save();
render();
