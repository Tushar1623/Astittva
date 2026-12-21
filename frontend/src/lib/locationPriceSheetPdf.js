/**
 * Client-Side Project-Wise Location Price Sheet PDF Generator
 * Dynamically imports `jspdf` ONLY when a user requests the PDF so the initial
 * homepage and corridor landing bundles remain lightweight.
 */
import {
  buildPropertySlug,
  formatBhkSummary,
  formatPropertyAreaDisplay,
  formatPropertyLocationDisplay,
  formatPropertyPriceDisplay,
  formatPropertyTitleName,
} from "@/lib/propertySeo";
import { PHONE_DISPLAY, EMAIL, RERA_REGISTRATION } from "@/lib/site";

function cleanPdfText(value) {
  return String(value || "")
    .replace(/₹/g, "Rs. ")
    .replace(/[–—]/g, "-")
    .replace(/[•·]/g, "|")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function downloadLocationPriceSheetPdf({
  locationData,
  matchingProperties = [],
  requesterName = "",
}) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 14;
  const contentW = pageW - margin * 2;

  // Branded dark burgundy header
  doc.setFillColor(75, 15, 15);
  doc.rect(0, 0, pageW, 34, "F");
  doc.setDrawColor(217, 179, 108);
  doc.setLineWidth(0.6);
  doc.line(0, 34, pageW, 34);

  doc.setTextColor(255, 248, 239);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("ASTITTVA MARKETING", margin, 13);

  doc.setTextColor(242, 212, 154);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    cleanPdfText(`${RERA_REGISTRATION.displayFull} | ${PHONE_DISPLAY} | ${EMAIL}`),
    margin,
    20
  );
  doc.text(
    `2026 Corridor Price Sheet & WBRERA Benchmark | Generated: ${new Date().toLocaleDateString("en-IN")}`,
    margin,
    27
  );

  // Title & Corridor Summary
  let y = 44;
  doc.setTextColor(32, 27, 21);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(
    cleanPdfText(`${locationData?.name || "Kolkata"} - 2026 Project-Wise Price Sheet`),
    margin,
    y
  );

  y += 6;
  if (requesterName) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(84, 67, 65);
    doc.text(cleanPdfText(`Prepared for: ${requesterName}`), margin, y);
    y += 6;
  }

  // Corridor Benchmark Summary Strip
  doc.setFillColor(253, 242, 231);
  doc.setDrawColor(218, 193, 191);
  doc.roundedRect(margin, y, contentW, 20, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(75, 15, 15);
  doc.text(
    cleanPdfText(
      `Ticket Range: ${locationData?.startingPrice || "-"}   |   Avg Rate: ${locationData?.avgSqftRate || "-"}`
    ),
    margin + 4,
    y + 7
  );
  doc.setFont("helvetica", "normal");
  doc.setTextColor(32, 27, 21);
  doc.text(
    cleanPdfText(
      `Indicative Yield: ${locationData?.rentalYield || "-"}   |   3-5 Yr Trend: ${locationData?.appreciationRate || "-"}`
    ),
    margin + 4,
    y + 14
  );

  y += 28;

  // Project Table Header
  const colWidths = [56, 30, 32, 34, 30]; // sums to 182mm = contentW
  const headers = ["Project & Locality", "BHK Config", "Starting Price", "Area / Size", "Status / RERA"];

  const drawTableHeader = (topY) => {
    doc.setFillColor(44, 0, 2);
    doc.rect(margin, topY, contentW, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(255, 248, 239);
    let x = margin + 2;
    headers.forEach((h, i) => {
      doc.text(h, x, topY + 5.5);
      x += colWidths[i];
    });
    return topY + 8;
  };

  y = drawTableHeader(y);

  const rows = (matchingProperties || []).slice(0, 12);
  rows.forEach((p, idx) => {
    if (y > 260) {
      doc.addPage();
      y = drawTableHeader(18);
    }

    const nameLoc = cleanPdfText(
      `${formatPropertyTitleName(p.project_name)} (${formatPropertyLocationDisplay(p)})`
    );
    const bhk = cleanPdfText(formatBhkSummary(p.bedrooms) || p.property_type || "Apartment");
    const price = cleanPdfText(formatPropertyPriceDisplay(p));
    const area = cleanPdfText(formatPropertyAreaDisplay(p.area_sqft));
    const reraOrStatus = cleanPdfText(
      p.rera_number ? `RERA: ${p.rera_number}` : p.availability || "Verified"
    );

    const colTexts = [
      doc.splitTextToSize(nameLoc, colWidths[0] - 4),
      doc.splitTextToSize(bhk, colWidths[1] - 4),
      doc.splitTextToSize(price, colWidths[2] - 4),
      doc.splitTextToSize(area, colWidths[3] - 4),
      doc.splitTextToSize(reraOrStatus, colWidths[4] - 4),
    ];
    const maxLines = Math.max(...colTexts.map((lines) => lines.length));
    const rowH = Math.max(10, maxLines * 4.2 + 4);

    if (idx % 2 === 0) {
      doc.setFillColor(255, 255, 255);
    } else {
      doc.setFillColor(255, 248, 244);
    }
    doc.setDrawColor(232, 222, 210);
    doc.rect(margin, y, contentW, rowH, "FD");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(32, 27, 21);

    let x = margin + 2;
    colTexts.forEach((lines, cIdx) => {
      if (cIdx === 0 || cIdx === 2) doc.setFont("helvetica", "bold");
      else doc.setFont("helvetica", "normal");
      lines.forEach((ln, lineIdx) => {
        doc.text(ln, x, y + 5 + lineIdx * 4.2);
      });
      x += colWidths[cIdx];
    });

    y += rowH;
  });

  if (rows.length === 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.text(
      cleanPdfText(`Contact ${PHONE_DISPLAY} (${EMAIL}) for live project inventory in this corridor.`),
      margin + 2,
      y + 8
    );
    y += 14;
  }

  // Footnote & Advisory Contacts
  y += 8;
  if (y > 266) {
    doc.addPage();
    y = 20;
  }
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(84, 67, 65);
  const disclaimer =
    "Note: Indicative 2026 market ranges; exact unit prices vary by tower, floor rise, facing & RERA phase. Confirm live cost sheets and allotment terms on rera.wb.gov.in and astittva.in.";
  const discLines = doc.splitTextToSize(cleanPdfText(disclaimer), contentW);
  doc.text(discLines, margin, y);
  y += discLines.length * 4 + 3;
  doc.setFont("helvetica", "bold");
  doc.setTextColor(75, 15, 15);
  doc.text(
    cleanPdfText(
      `Direct Advisory: ${PHONE_DISPLAY} | ${EMAIL} | https://astittva.in/locations/${locationData?.slug || ""} | ${buildPropertySlug(rows[0] || {}) ? "WBRERA Verified Desk" : ""}`
    ),
    margin,
    y
  );

  const safeSlug = String(locationData?.slug || "kolkata").replace(/[^a-z0-9-]+/gi, "-");
  doc.save(`Astittva-${safeSlug}-2026-Price-Sheet.pdf`);
}
