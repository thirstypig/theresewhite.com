import { jsPDF } from "jspdf";
import { calculator as copy, contact } from "@/content/site";
import { calendlyUrl } from "@/content/wix/chrome";
import type { ConflictReport, Row } from "@/lib/conflict-report";

/**
 * Draws the summary as a letter-size PDF, entirely inside the visitor's
 * browser. Nothing is uploaded, which keeps the page's promise that "Nothing
 * you enter is stored or sent anywhere". The calculator loads this file only
 * when someone presses Download, so it does not slow the page down.
 *
 * Measurements are in points (72 to the inch). Colors match the `.lp-wix`
 * theme in globals.css, and Helvetica is the PDF equivalent of its Arial.
 */

const MARGIN = 54;
const BLUE = "#0d63d1";
const BLACK = "#000000";
const TEXT = "#414141";
const MUTED = "#5f5f5f";
const RULE = "#d6d3d3";

export function drawConflictReport(report: ConflictReport): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const r = copy.report;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const width = pageWidth - MARGIN * 2;
  const right = pageWidth - MARGIN;
  const bottom = pageHeight - 62;
  let y = MARGIN;

  doc.setProperties({ title: r.heading, author: contact.name });

  const font = (size: number, color: string, bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(color);
  };
  /** Starts a new page if the next `height` points would not fit. */
  const need = (height: number) => {
    if (y + height <= bottom) return;
    doc.addPage();
    y = MARGIN;
  };
  const paragraph = (text: string, size = 10.5, color = TEXT, bold = false) => {
    font(size, color, bold);
    const leading = size * 1.4;
    for (const line of doc.splitTextToSize(text, width) as string[]) {
      need(leading);
      font(size, color, bold);
      doc.text(line, MARGIN, y + size);
      y += leading;
    }
  };
  const heading = (text: string) => {
    need(60);
    y += 18;
    font(14, BLACK, true);
    doc.text(text, MARGIN, y + 11);
    y += 22;
  };
  const row = ({ label, value }: Row) => {
    need(22);
    font(10.5, TEXT);
    doc.text(label, MARGIN, y + 14);
    font(10.5, BLACK, true);
    doc.text(value, right, y + 14, { align: "right" });
    doc.setDrawColor(RULE);
    doc.line(MARGIN, y + 21, right, y + 21);
    y += 22;
  };

  // ---- Page 1: the results ----
  font(10, MUTED);
  doc.text(contact.name, MARGIN, y + 8);
  doc.text(`${r.prepared} ${report.prepared}`, right, y + 8, { align: "right" });
  y += 24;
  font(22, BLACK, true);
  doc.text(r.heading, MARGIN, y + 18);
  y += 34;
  if (report.isExample) {
    paragraph(r.exampleNotice, 10.5, BLACK, true);
    y += 6;
  }

  doc.setFillColor(BLUE);
  doc.rect(MARGIN, y, width, 82, "F");
  font(12, "#ffffff", true);
  doc.text(copy.results.total, MARGIN + 18, y + 27);
  font(30, "#ffffff", true);
  doc.text(report.total, MARGIN + 18, y + 62);
  y += 82;

  heading(r.breakdownTitle);
  report.breakdown.forEach(row);

  heading(r.projectionTitle);
  paragraph(
    `${copy.results.rateBefore}${report.monthlyRate}${copy.results.rateAfter}`,
  );
  y += 8;
  need(66);
  const gap = 10;
  const box = (width - gap * 2) / 3;
  report.projections.forEach((p, i) => {
    const x = MARGIN + i * (box + gap);
    doc.setDrawColor(RULE);
    doc.rect(x, y, box, 62);
    font(9.5, MUTED, true);
    doc.text(p.label, x + 12, y + 18);
    font(15, BLACK, true);
    doc.text(p.total, x + 12, y + 37);
    font(9.5, MUTED);
    doc.text(p.more, x + 12, y + 52);
  });
  y += 62;

  heading(r.assumptionsTitle);
  report.assumptions.forEach(row);
  if (report.payLeftOut) {
    y += 6;
    paragraph(r.payLeftOut, 9.5, MUTED);
  }

  // ---- Page 2: what it means ----
  doc.addPage();
  y = MARGIN - 18;
  heading(r.definitionsTitle);
  for (const { term, body } of r.definitions) {
    font(10, TEXT);
    need(14 + (doc.splitTextToSize(body, width) as string[]).length * 14);
    paragraph(term, 10, BLACK, true);
    paragraph(body, 10);
    y += 5;
  }
  heading(r.methodTitle);
  paragraph(copy.method, 10);
  heading(r.limitsTitle);
  paragraph(copy.close.note.trim(), 10);

  heading(r.nextTitle);
  paragraph(r.nextBody, 10);
  y += 4;
  need(16);
  font(10, BLUE, true);
  doc.textWithLink(copy.close.button, MARGIN, y + 10, { url: calendlyUrl });
  y += 16;
  paragraph(`${contact.phone}  |  ${contact.email}`, 10);

  y += 10;
  paragraph(`${copy.disclaimer.title}${copy.disclaimer.body}`, 8, MUTED);

  const pages = doc.getNumberOfPages();
  for (let n = 1; n <= pages; n++) {
    doc.setPage(n);
    font(8.5, MUTED);
    doc.text(copy.results.planningOnly, MARGIN, pageHeight - 34);
    doc.text(`Page ${n} of ${pages}`, right, pageHeight - 34, { align: "right" });
  }
  return doc;
}

export function downloadConflictReport(report: ConflictReport): void {
  drawConflictReport(report).save(copy.report.fileName);
}
