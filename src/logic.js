// Pure domain logic for 회의 유통기한 (Meeting Expiry Date).
// Shared by the browser app and the Node test suite — no DOM, no storage.

export const FREQ_PER_YEAR = { weekly: 52, biweekly: 26, monthly: 12 };
export const DAY_MS = 24 * 60 * 60 * 1000;

/** Person-hours this meeting consumes in a year if it lives forever. */
export function annualHours(meeting) {
  const perYear = FREQ_PER_YEAR[meeting.frequency] ?? 52;
  return (meeting.attendees * meeting.durationMin * perYear) / 60;
}

/** Hours saved per year by a resolution: abolish/expire 100%, async 80%, shrink 50%. */
export function savedHoursFor(meeting, resolution) {
  const factor = { abolished: 1, expired: 1, async: 0.8, shrunk: 0.5 }[resolution] ?? 0;
  return annualHours(meeting) * factor;
}

export function daysLeft(meeting, now) {
  return Math.ceil((meeting.expiresAt - now) / DAY_MS);
}

/** Freshness band for the expiry label: fresh > 7d, soon 3–7d, critical < 3d, expired ≤ 0. */
export function freshness(meeting, now) {
  const d = daysLeft(meeting, now);
  if (d <= 0) return "expired";
  if (d <= 3) return "critical";
  if (d <= 7) return "soon";
  return "fresh";
}

export function voteTotal(votes) {
  return votes.keep + votes.shrink + votes.async + votes.abolish;
}

/**
 * The meeting must re-prove it deserves to live.
 * It survives only if keep+shrink strictly beats async+abolish AND a real
 * justification is written. A tie goes to the graveyard — silence kills.
 */
export function renewalVerdict(meeting, justification) {
  const { keep, shrink, async: toAsync, abolish } = meeting.votes;
  const live = keep + shrink;
  const die = toAsync + abolish;
  const hasReason = typeof justification === "string" && justification.trim().length >= 10;
  if (live > die && hasReason) return shrink > keep ? "shrunk" : "renewed";
  if (live > die && !hasReason) return "needs-reason";
  if (toAsync >= abolish && toAsync > 0) return "async";
  return "abolished";
}

/** Split meetings into still-active and newly auto-expired at `now`. */
export function sweepExpired(meetings, now) {
  const active = [];
  const expired = [];
  for (const m of meetings) {
    if (m.status === "active" && m.expiresAt <= now) expired.push(m);
    else active.push(m);
  }
  return { active, expired };
}

export function formatHours(hours) {
  const rounded = Math.round(hours);
  return rounded.toLocaleString("en-US");
}

/** Working days (8h) equivalent, for the "that's N workdays back" line. */
export function workdays(hours) {
  return Math.round(hours / 8);
}
