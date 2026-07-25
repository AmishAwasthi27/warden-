import { describe, it, expect } from "vitest";

// Import the pure utility functions directly
// (generateTrustReport is tested implicitly since it produces a PDF side-effect)
import {
  formatDate,
  getScoreLabel,
  getScoreColor,
} from "../lib/trustReport";

// ─── formatDate ─────────────────────────────────────────────────────

describe("formatDate()", () => {
  it("returns a human-readable date string", () => {
    // Use a known timestamp: Jan 15, 2024 12:30:00 UTC
    const ts = 1705321800000;
    const result = formatDate(ts);
    expect(result).toContain("2024");
    expect(result).toContain("January");
    expect(result).toContain("15");
  });

  it("handles the current timestamp", () => {
    const now = Date.now();
    const result = formatDate(now);
    expect(result).toBeTruthy();
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(10);
  });

  it("handles zero timestamp (epoch)", () => {
    const result = formatDate(0);
    // Should not throw — epoch is valid
    expect(result).toBeTruthy();
    expect(typeof result).toBe("string");
  });

  it("handles future timestamps", () => {
    const future = Date.now() + 365 * 24 * 60 * 60 * 1000; // ~1 year from now
    const result = formatDate(future);
    expect(result).toBeTruthy();
  });
});

// ─── getScoreLabel ──────────────────────────────────────────────────

describe("getScoreLabel()", () => {
  it('returns "Excellent" for scores 80-100', () => {
    expect(getScoreLabel(80)).toBe("Excellent");
    expect(getScoreLabel(95)).toBe("Excellent");
    expect(getScoreLabel(100)).toBe("Excellent");
  });

  it('returns "Good" for scores 60-79', () => {
    expect(getScoreLabel(60)).toBe("Good");
    expect(getScoreLabel(65)).toBe("Good");
    expect(getScoreLabel(79)).toBe("Good");
  });

  it('returns "Fair" for scores 40-59', () => {
    expect(getScoreLabel(40)).toBe("Fair");
    expect(getScoreLabel(50)).toBe("Fair");
    expect(getScoreLabel(59)).toBe("Fair");
  });

  it('returns "Needs Improvement" for scores 0-39', () => {
    expect(getScoreLabel(0)).toBe("Needs Improvement");
    expect(getScoreLabel(20)).toBe("Needs Improvement");
    expect(getScoreLabel(39)).toBe("Needs Improvement");
  });

  it("handles edge cases at exact boundaries", () => {
    expect(getScoreLabel(80)).toBe("Excellent");
    expect(getScoreLabel(60)).toBe("Good");
    expect(getScoreLabel(40)).toBe("Fair");
  });
});

// ─── getScoreColor ──────────────────────────────────────────────────

describe("getScoreColor()", () => {
  it("returns green [34, 120, 80] for scores 80+", () => {
    const color = getScoreColor(85);
    expect(color).toEqual([34, 120, 80]);
  });

  it("returns amber [180, 130, 30] for scores 60-79", () => {
    const color = getScoreColor(70);
    expect(color).toEqual([180, 130, 30]);
  });

  it("returns orange [210, 100, 40] for scores 40-59", () => {
    const color = getScoreColor(50);
    expect(color).toEqual([210, 100, 40]);
  });

  it("returns red [180, 50, 50] for scores 0-39", () => {
    const color = getScoreColor(20);
    expect(color).toEqual([180, 50, 50]);
  });

  it("handles boundary values", () => {
    expect(getScoreColor(100)).toEqual([34, 120, 80]);
    expect(getScoreColor(80)).toEqual([34, 120, 80]);
    expect(getScoreColor(60)).toEqual([180, 130, 30]);
    expect(getScoreColor(40)).toEqual([210, 100, 40]);
    expect(getScoreColor(0)).toEqual([180, 50, 50]);
  });

  it("returns valid RGB tuples with 3 components", () => {
    for (const score of [0, 25, 50, 75, 100]) {
      const color = getScoreColor(score);
      expect(color).toHaveLength(3);
      expect(color[0]).toBeGreaterThanOrEqual(0);
      expect(color[0]).toBeLessThanOrEqual(255);
      expect(color[1]).toBeGreaterThanOrEqual(0);
      expect(color[1]).toBeLessThanOrEqual(255);
      expect(color[2]).toBeGreaterThanOrEqual(0);
      expect(color[2]).toBeLessThanOrEqual(255);
    }
  });
});
