import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getDueBadge } from "./dueBadge";

describe("getDueBadge", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 2, 10, 15, 30)); // 10 Mar 2026, mid-afternoon local
  });
  afterEach(() => vi.useRealTimers());

  const day = (d: number) => new Date(2026, 2, d, 9, 0).toISOString();

  it("returns nothing without a due date", () => {
    expect(getDueBadge(undefined)).toBeNull();
  });

  it("labels overdue, today, tomorrow and this week in words", () => {
    expect(getDueBadge(day(8))).toEqual({ text: "Due today (processing)", class: "due-urgent" });
    expect(getDueBadge(day(10))).toEqual({ text: "Due today", class: "due-urgent" });
    expect(getDueBadge(day(11))).toEqual({ text: "Due tomorrow", class: "due-soon" });
    expect(getDueBadge(day(17))).toEqual({ text: "Due in 7 days", class: "due-soon" });
  });

  it("shows a short date beyond a week", () => {
    expect(getDueBadge(day(25))).toEqual({ text: "Mar 25", class: "due-normal" });
  });
});
