import { test } from "node:test";
import assert from "node:assert/strict";
import {
  annualHours, savedHoursFor, freshness, renewalVerdict, sweepExpired, DAY_MS,
} from "../src/logic.js";

const base = { attendees: 10, durationMin: 60, frequency: "weekly" };

test("annualHours: 10 people × 1h weekly = 520 person-hours/year", () => {
  assert.equal(annualHours(base), 520);
  assert.equal(annualHours({ ...base, frequency: "monthly" }), 120);
});

test("savedHoursFor factors", () => {
  assert.equal(savedHoursFor(base, "abolished"), 520);
  assert.equal(savedHoursFor(base, "expired"), 520);
  assert.equal(savedHoursFor(base, "async"), 416);
  assert.equal(savedHoursFor(base, "shrunk"), 260);
});

test("freshness bands", () => {
  const now = 1_000_000_000_000;
  const at = (days) => ({ expiresAt: now + days * DAY_MS });
  assert.equal(freshness(at(20), now), "fresh");
  assert.equal(freshness(at(5), now), "soon");
  assert.equal(freshness(at(2), now), "critical");
  assert.equal(freshness(at(-1), now), "expired");
});

test("renewal requires majority AND a written reason; tie dies", () => {
  const m = (votes) => ({ votes });
  assert.equal(renewalVerdict(m({ keep: 5, shrink: 1, async: 2, abolish: 1 }), "결정을 내리는 유일한 자리입니다"), "renewed");
  assert.equal(renewalVerdict(m({ keep: 5, shrink: 1, async: 2, abolish: 1 }), "필요함"), "needs-reason");
  assert.equal(renewalVerdict(m({ keep: 1, shrink: 4, async: 2, abolish: 1 }), "짧게 줄이면 충분합니다 정말로"), "shrunk");
  assert.equal(renewalVerdict(m({ keep: 3, shrink: 0, async: 2, abolish: 1 }), "동점이면 사라져야 합니다"), "async");
  assert.equal(renewalVerdict(m({ keep: 0, shrink: 0, async: 1, abolish: 6 }), "아무도 원하지 않습니다"), "abolished");
});

test("sweepExpired auto-deletes past-expiry active meetings only", () => {
  const now = 1_000_000_000_000;
  const meetings = [
    { id: "a", status: "active", expiresAt: now - DAY_MS },
    { id: "b", status: "active", expiresAt: now + DAY_MS },
  ];
  const { active, expired } = sweepExpired(meetings, now);
  assert.deepEqual(expired.map((m) => m.id), ["a"]);
  assert.deepEqual(active.map((m) => m.id), ["b"]);
});
