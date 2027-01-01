import { calculator as copy } from "@/content/site";
import {
  calculateConflictCost,
  clampField,
  usd,
  type ConflictInputs,
  type NumericField,
} from "@/lib/conflict-cost";

/**
 * What goes into the downloadable summary of a visitor's results, worked out
 * separately from how it is drawn (conflict-report-pdf.ts) so that the rule
 * about pay can be tested on its own.
 *
 * The rule: unless the visitor asks for them, no salary AND no weekly hours
 * appear. Hours have to go too. The cost of the two people, the hours and the
 * months together are enough to work the salaries back out.
 */

export type Row = { label: string; value: string };

export type ConflictReport = {
  prepared: string;
  isExample: boolean;
  total: string;
  breakdown: Row[];
  monthlyRate: string;
  projections: { label: string; total: string; more: string }[];
  assumptions: Row[];
  payLeftOut: boolean;
};

export function buildConflictReport(
  inputs: ConflictInputs,
  options: { includePay: boolean; isExample: boolean; date: Date },
): ConflictReport {
  const result = calculateConflictCost(inputs);
  const v = (field: NumericField) => clampField(field, inputs[field]);
  const hours = (field: NumericField) => `${v(field)} ${copy.units.hours}`;

  const pay: Row[] = [
    { label: copy.pair.person1Salary, value: usd(v("person1Salary")) },
    { label: copy.pair.person2Salary, value: usd(v("person2Salary")) },
    { label: copy.pair.person1Hours, value: hours("person1Hours") },
    { label: copy.pair.person2Hours, value: hours("person2Hours") },
    { label: copy.ripple.salary, value: usd(v("rippleSalary")) },
    { label: copy.ripple.hours, value: hours("rippleHours") },
  ];

  return {
    prepared: options.date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    isExample: options.isExample,
    total: usd(result.total),
    breakdown: [
      { label: copy.results.lines.pair, value: usd(result.lines.pair) },
      { label: copy.results.lines.ripple, value: usd(result.lines.ripple) },
      {
        label: copy.results.lines.outOfPocket,
        value: usd(result.lines.outOfPocket),
      },
      {
        label: copy.results.lines.lostBusiness,
        value: usd(result.lines.lostBusiness),
      },
    ],
    monthlyRate: usd(result.monthlyRate),
    projections: ([3, 6, 12] as const).map((n) => ({
      label: copy.results.horizon(n),
      total: usd(result.projections[n].total),
      more: `${usd(result.projections[n].more)}${copy.results.more}`,
    })),
    assumptions: [
      { label: copy.pair.months, value: String(v("months")) },
      { label: copy.ripple.count, value: String(v("rippleCount")) },
      {
        label: "Benefits and overhead (about 30%)",
        value: inputs.loaded ? "Included" : "Not included",
      },
      ...(options.includePay ? pay : []),
    ],
    payLeftOut: !options.includePay,
  };
}
