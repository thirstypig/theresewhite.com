import { describe, expect, it } from "vitest";
import { DEFAULTS, calculateConflictCost, usd } from "./conflict-cost";
import { buildConflictReport } from "./conflict-report";

const date = new Date(2026, 11, 31);
const build = (includePay: boolean, inputs = DEFAULTS) =>
  buildConflictReport(inputs, { includePay, isExample: false, date });

describe("the downloadable summary", () => {
  it("shows the same figures as the page", () => {
    const result = calculateConflictCost(DEFAULTS);
    const report = build(false);
    expect(report.total).toBe(usd(result.total));
    expect(report.breakdown.map((r) => r.value)).toEqual(
      Object.values(result.lines).map(usd),
    );
    expect(report.projections[2].total).toBe(usd(result.projections[12].total));
    expect(report.prepared).toBe("December 31, 2026");
  });

  it("leaves out salaries, and the hours that would reveal them", () => {
    const text = JSON.stringify(build(false));
    for (const pay of ["160,000", "145,000", "130,000", "hrs/wk"]) {
      expect(text).not.toContain(pay);
    }
    expect(build(false).payLeftOut).toBe(true);
  });

  it("includes them when the visitor asks", () => {
    const text = JSON.stringify(build(true));
    for (const pay of ["$160,000", "$145,000", "$130,000", "5 hrs/wk"]) {
      expect(text).toContain(pay);
    }
  });

  it("shows the value counted, not an out-of-range entry", () => {
    const report = build(true, { ...DEFAULTS, months: 500 });
    expect(report.assumptions[0].value).toBe("120");
  });
});
