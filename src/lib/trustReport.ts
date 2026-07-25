import { jsPDF } from "jspdf";

interface ReportData {
  projectName: string;
  projectUrl?: string;
  overallScore: number;
  categories: {
    auth: number;
    data_exposure: number;
    dependency_risk: number;
    configuration: number;
    agentic_ai: number;
    hld_architecture: number;
    lld_design: number;
  };
  findingsSummary: {
    total: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
    verifiedFixes: number;
  };
  lastVerifiedAt: number;
  issuedAt: number;
  expiresAt: number;
  certificateId: string;
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getScoreLabel(score: number): string {
  if (score >= 80) return "Excellent";
  if (score >= 60) return "Good";
  if (score >= 40) return "Fair";
  return "Needs Improvement";
}

function getScoreColor(score: number): [number, number, number] {
  if (score >= 80) return [34, 120, 80]; // green
  if (score >= 60) return [180, 130, 30]; // amber
  if (score >= 40) return [210, 100, 40]; // orange
  return [180, 50, 50]; // red
}

export function generateTrustReport(data: ReportData): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  // ─── Helper functions ──────────────────────────────────────────
  const color = (r: number, g: number, b: number) =>
    doc.setTextColor(r, g, b);

  const section = (label: string) => {
    y += 6;
    doc.setFillColor(245, 245, 248);
    doc.rect(margin, y, contentWidth, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    color(100, 100, 115);
    doc.text(label.toUpperCase(), margin + 3, y + 5.5);
    y += 12;
  };

  const divider = () => {
    y += 3;
    doc.setDrawColor(230, 230, 235);
    doc.setLineWidth(0.3);
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;
  };

  const wrapText = (
    text: string,
    x: number,
    width: number,
    size: number,
    style: "normal" | "bold" | "italic" = "normal",
    align: "left" | "center" | "right" = "left"
  ): number => {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, width);
    doc.text(lines, x, y, { align });
    return lines.length * size * 0.35;
  };

  // ─── Header ────────────────────────────────────────────────────
  // Top bar
  doc.setFillColor(20, 22, 28);
  doc.rect(0, 0, pageWidth, 38, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text("WARDEN", margin, 18);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(180, 182, 190);
  doc.text("Security Trust Report", margin, 28);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(140, 142, 150);
  doc.text(`Issued: ${formatDate(data.issuedAt)}`, pageWidth - margin, 18, {
    align: "right",
  });
  doc.text(`ID: ${data.certificateId}`, pageWidth - margin, 26, {
    align: "right",
  });

  y = 52;

  // ─── Project info ──────────────────────────────────────────────
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  color(20, 22, 28);
  doc.text(data.projectName, margin, y);
  y += 10;

  if (data.projectUrl) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    color(100, 100, 115);
    doc.text(data.projectUrl, margin, y);
    y += 8;
  }

  divider();

  // ─── Score section ─────────────────────────────────────────────
  section("Trust Score");

  const scoreColor = getScoreColor(data.overallScore);
  const scoreLabel = getScoreLabel(data.overallScore);

  // Big score number
  doc.setFont("helvetica", "bold");
  doc.setFontSize(48);
  doc.setTextColor(scoreColor[0], scoreColor[1], scoreColor[2]);
  doc.text(String(data.overallScore), margin, y + 14);

  // Score label
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  color(60, 62, 70);
  doc.text(`/ 100 — ${scoreLabel}`, margin + 28, y + 14);

  // Gauge bar
  y += 22;
  doc.setDrawColor(230, 230, 235);
  doc.setFillColor(240, 240, 245);
  doc.roundedRect(margin, y, contentWidth, 6, 3, 3, "F");
  doc.setFillColor(scoreColor[0], scoreColor[1], scoreColor[2]);
  doc.roundedRect(
    margin,
    y,
    (data.overallScore / 100) * contentWidth,
    6,
    3,
    3,
    "F"
  );
  y += 14;

  // Category breakdown
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  color(100, 100, 115);
  doc.text("CATEGORY", margin, y);
  doc.text("SCORE", pageWidth - margin, y, { align: "right" });
  y += 4;

  const catList: [string, number][] = [
    ["Auth & Identity", data.categories.auth],
    ["Data Exposure", data.categories.data_exposure],
    ["Dependencies", data.categories.dependency_risk],
    ["Configuration", data.categories.configuration],
    ["AI Attack Surface", data.categories.agentic_ai],
    ["Architecture \u2014 HLD", data.categories.hld_architecture],
    ["Architecture \u2014 LLD", data.categories.lld_design],
  ];

  for (const [label, score] of catList) {
    const catColor = getScoreColor(score);
    doc.setDrawColor(230, 230, 235);
    doc.setFillColor(245, 245, 248);
    doc.rect(margin, y, contentWidth, 6, "F");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    color(80, 82, 90);
    doc.text(label, margin + 3, y + 4.2);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(catColor[0], catColor[1], catColor[2]);
    doc.text(String(score), pageWidth - margin - 3, y + 4.2, {
      align: "right",
    });

    // Mini bar
    doc.setFillColor(235, 235, 240);
    doc.rect(pageWidth - margin - 50, y + 1.5, 50, 3, "F");
    doc.setFillColor(catColor[0], catColor[1], catColor[2]);
    doc.rect(pageWidth - margin - 50, y + 1.5, (score / 100) * 50, 3, "F");

    y += 8;
  }

  y += 4;
  divider();

  // ─── Findings summary ──────────────────────────────────────────
  section("Findings Summary");

  const findings = [
    { label: "Total", value: data.findingsSummary.total },
    { label: "Critical", value: data.findingsSummary.critical },
    { label: "High", value: data.findingsSummary.high },
    { label: "Medium", value: data.findingsSummary.medium },
    { label: "Low", value: data.findingsSummary.low },
    { label: "Verified Fixes", value: data.findingsSummary.verifiedFixes },
  ];

  // Two-column layout for findings
  const colW = contentWidth / 2 - 5;
  for (let i = 0; i < findings.length; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = margin + col * (colW + 10);
    const fy = y + row * 10;

    doc.setFillColor(245, 245, 248);
    doc.rect(x, fy, colW, 8, "F");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    color(100, 100, 115);
    doc.text(findings[i].label, x + 3, fy + 5.5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    color(60, 62, 70);
    doc.text(String(findings[i].value), x + colW - 3, fy + 5.5, {
      align: "right",
    });
  }

  y += Math.ceil(findings.length / 2) * 10 + 4;
  divider();

  // ─── Verification details ──────────────────────────────────────
  section("Verification Details");

  const details = [
    { label: "Last Verified", value: formatDate(data.lastVerifiedAt) },
    { label: "Issued", value: formatDate(data.issuedAt) },
    { label: "Expires", value: formatDate(data.expiresAt) },
    { label: "Certificate ID", value: data.certificateId },
  ];

  for (const detail of details) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    color(100, 100, 115);
    doc.text(detail.label, margin, y + 1);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    color(40, 42, 48);
    doc.text(detail.value, margin + 50, y + 1);
    y += 7;
  }

  y += 4;
  divider();

  // ─── Footer ────────────────────────────────────────────────────
  y += 4;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  color(150, 152, 160);
  doc.text(
    "This report is a snapshot of the security posture at the time of the last scan.",
    margin,
    y
  );
  y += 4;
  doc.text(
    "The Warden Trust Score is calculated across seven categories including code analysis,",
    margin,
    y
  );
  y += 4;
  doc.text(
    "runtime testing, and architecture threat modeling. Scores may change over time as new",
    margin,
    y
  );
  y += 4;
  doc.text(
    "scans are performed and findings are resolved.",
    margin,
    y
  );
  y += 8;

  doc.setFont("helvetica", "italic");
  doc.setFontSize(7);
  color(180, 182, 190);
  doc.text(
    "Generated by Warden Security — warden.dev",
    margin,
    y
  );

  // ─── Page numbers ──────────────────────────────────────────────
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    color(180, 182, 190);
    doc.text(
      `Page ${i} of ${pageCount}`,
      pageWidth - margin,
      pageHeight - 10,
      { align: "right" }
    );
  }

  // ─── Save ──────────────────────────────────────────────────────
  const safeName = data.projectName
    .replace(/[^a-z0-9]/gi, "-")
    .toLowerCase()
    .slice(0, 30);
  doc.save(`warden-trust-report-${safeName}.pdf`);
}
