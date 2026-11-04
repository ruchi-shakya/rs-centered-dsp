import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, FileDown, FileSpreadsheet } from "lucide-react";
import JSZip from "jszip";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button, Card, CardContent, CardHeader } from "../../components/ui/primitives";

type AccountingPhase1PageProps = {
  campaignRowsState: Array<{ advertiser: string; name: string; spend: number; budget: number; id: string }>;
  systemAdvertiserOptions: string[];
  totalCredit: number;
  totalDebit: number;
  availableBalance: number;
  creditUtilization: number;
};

type TransactionLine = {
  date: string;
  debit: number;
  credit: number;
};

type ReportColumn = {
  label: string;
  align?: "left" | "right";
  width?: number;
};

const formatMoney = (value: number) => `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatPhase1DateInput = (date: Date) => date.toISOString().slice(0, 10);

const getPhase1MonthStart = (year: number, monthIndex: number) => new Date(year, monthIndex, 1);

const getPhase1MonthEnd = (year: number, monthIndex: number) => new Date(year, monthIndex + 1, 0);

const PHASE1_MONTH_INDEX: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

const escapePdfText = (value: string) => value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");

const estimatePdfTextWidth = (text: string, fontSize: number) => text.length * fontSize * 0.52;

const wrapPdfText = (text: string, maxWidth: number, fontSize: number) => {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  words.forEach((word) => {
    const candidate = current ? `${current} ${word}` : word;
    if (estimatePdfTextWidth(candidate, fontSize) <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  });
  if (current) lines.push(current);
  return lines;
};

const buildSimplePdf = (pages: string[][]) => {
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const objects: string[] = [];
  const addObject = (content: string) => {
    objects.push(content);
    return objects.length;
  };

  const fontRegular = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const fontBold = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");

  const pageObjectRefs: number[] = [];
  const contentObjectRefs: number[] = [];

  pages.forEach((pageLines) => {
    const content = pageLines.join("\n");
    contentObjectRefs.push(addObject(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
    pageObjectRefs.push(addObject("<< >>"));
  });

  const pagesKids = pageObjectRefs.map((ref) => `${ref} 0 R`).join(" ");
  const pagesRoot = addObject(`<< /Type /Pages /Kids [${pagesKids}] /Count ${pageObjectRefs.length} >>`);
  const catalog = addObject(`<< /Type /Catalog /Pages ${pagesRoot} 0 R >>`);

  pageObjectRefs.forEach((ref, idx) => {
    objects[ref - 1] = `<< /Type /Page /Parent ${pagesRoot} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontRegular} 0 R /F2 ${fontBold} 0 R >> >> /Contents ${contentObjectRefs[idx]} 0 R >>`;
  });

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${offsets[i].toString().padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new TextEncoder().encode(pdf);
};

const downloadPdfBytes = (bytes: Uint8Array, filename: string) => {
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  const blob = new Blob([buffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const formatPhase1DateLabel = (value: string) => {
  const date = new Date(value);
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
};

const getDerivedInvoiceMetrics = (rows: Array<{ name: string; spend: number; budget: number }>) => rows.map((row) => {
  const impressions = Math.max(25000, Math.round((row.budget * 42) + (row.spend * 120)));
  const clicks = Math.max(1, Math.round(impressions * 0.008));
  return { ...row, impressions, clicks };
});

const buildInvoicePdf = (opts: {
  invoiceId: string;
  title: string;
  periodLabel: string;
  dateRangeLabel: string;
  campaignCount: number;
  rows: Array<{ name: string; spend: number; budget: number }>;
  note: string;
}) => {
  const rows = getDerivedInvoiceMetrics(opts.rows);
  const pages: string[][] = [];
  const pageHeight = 841.89;
  const margin = 40;
  const bodyWidth = 595.28 - margin * 2;
  const rowHeight = 22;
  const rowsPerPage = 10;
  const pageCount = Math.max(1, Math.ceil(rows.length / rowsPerPage));

  const headerLines = (includeSummary: boolean) => {
    const lines: string[] = [];
    const addText = (x: number, y: number, size: number, text: string, bold = false) => {
      lines.push(`BT /${bold ? "F2" : "F1"} ${size} Tf ${x} ${y} Td (${escapePdfText(text)}) Tj ET`);
    };

    addText(margin, 800, 24, "Apptomizer DSP", true);
    addText(margin, 782, 11, "by Ventes Avenues · Billing Division");
    addText(430, 800, 16, opts.invoiceId, true);
    addText(430, 780, 11, `Issue Date: May 1, 2026`);
    addText(430, 764, 11, `Due Date: May 31, 2026`);
    addText(margin, 632, 11, `Reporting Period: ${opts.dateRangeLabel}`, true);

    lines.push(`0.88 0.90 0.94 RG 1 w ${margin} 748 ${bodyWidth} 1 re S`);

    addText(margin, 720, 10, "Bill To", true);
    addText(margin, 703, 16, "ShopNow India", true);
    addText(margin, 688, 11, "Rajesh Kumar, CFO");
    addText(margin, 675, 11, "ShopNow E-Commerce Pvt. Ltd.");
    addText(margin, 662, 11, "456 Commerce Hub, Powai, Mumbai 400076");
    addText(margin, 649, 11, "GST: 27AABCS9876G1ZK · contact@shopnow.in");

    if (includeSummary) {
      const cardsY = 590;
      const cardW = 150;
      const cardH = 62;
      const gap = 12;
      const cards = [
        { label: "Period", value: opts.periodLabel, x: margin },
        { label: "Campaigns", value: `${opts.campaignCount} Active`, x: margin + cardW + gap },
        { label: "Total Due (USD)", value: "$6,095.61", x: margin + (cardW + gap) * 2 },
      ];
      cards.forEach((card, index) => {
        const fill = index === 2 ? "0.93 0.96 1" : "0.97 0.98 0.99";
        lines.push(`${fill} rg 0.82 0.86 0.91 RG 1 w ${card.x} ${cardsY} ${cardW} ${cardH} re B`);
        addText(card.x + 14, cardsY + 40, 9, card.label, true);
        addText(card.x + 14, cardsY + 22, index === 2 ? 14 : 13, card.value, true);
      });
    }
    return { lines, addText };
  };

  for (let page = 0; page < pageCount; page += 1) {
    const includeSummary = page === 0;
    const { lines, addText } = headerLines(includeSummary);
    const startIndex = page * rowsPerPage;
    const pageRows = rows.slice(startIndex, startIndex + rowsPerPage);

    const tableTop = includeSummary ? 560 : 720;
    const tableTitle = page === 0 ? opts.title : `${opts.title} (continued)`;
    addText(margin, tableTop + 24, 11, tableTitle, true);
    lines.push(`0.82 0.86 0.91 RG 1 w ${margin} ${tableTop + 8} ${bodyWidth} 1 re S`);
    addText(margin, tableTop - 10, 9, "Campaign / Service", true);
    addText(310, tableTop - 10, 9, "Period", true);
    addText(405, tableTop - 10, 9, "Impressions", true);
    addText(490, tableTop - 10, 9, "Clicks", true);
    addText(555, tableTop - 10, 9, "Amount (USD)", true);

    pageRows.forEach((row, idx) => {
      const y = tableTop - 32 - idx * rowHeight;
      lines.push(`0.90 0.92 0.95 RG 0.8 w ${margin} ${y + 12} ${bodyWidth} 0 re S`);
      const campaign = `${row.name} (Campaign Spend)`;
      const campaignLines = wrapPdfText(campaign, 235, 9);
      addText(margin, y, 9, campaignLines[0]);
      if (campaignLines[1]) addText(margin, y - 10, 8, campaignLines[1]);
      addText(310, y, 9, "Apr 1-30");
      addText(405, y, 9, row.impressions.toLocaleString("en-US"));
      addText(490, y, 9, row.clicks.toLocaleString("en-US"));
      addText(555, y, 9, formatMoney(row.spend));
    });

    const totalSpend = pageRows.reduce((sum, row) => sum + row.spend, 0);
    const totalsY = includeSummary ? 130 : 160;
    lines.push(`0.82 0.86 0.91 RG 1 w ${350} ${totalsY - 6} 205 112 re S`);
    lines.push(`0.97 0.98 0.99 rg 0.82 0.86 0.91 RG 1 w ${350} ${totalsY - 6} 205 112 re B`);
    addText(366, totalsY + 76, 10, "Subtotal (USD)");
    addText(530, totalsY + 76, 10, formatMoney(totalSpend));
    addText(366, totalsY + 56, 10, "Tax / GST");
    addText(530, totalsY + 56, 10, "$0.00");
    lines.push(`0.88 0.90 0.94 RG 1 w 366 ${totalsY + 42} 173 1 re S`);
    addText(366, totalsY + 24, 11, "Total Due", true);
    addText(530, totalsY + 24, 11, formatMoney(totalSpend), true);

    const noteY = includeSummary ? 86 : 118;
    lines.push(`0.99 0.92 0.75 rg 0.97 0.83 0.38 RG 1 w ${margin} ${noteY} ${bodyWidth} 42 re B`);
    addText(margin + 12, noteY + 24, 10, opts.note);

    addText(margin, 18, 8, `Page ${page + 1} of ${pageCount}`);
    pages.push(lines);
  }

  return buildSimplePdf(pages);
};

const buildDayWiseReportPdf = (opts: {
  title: string;
  periodLabel: string;
  monthLabel: string;
  rows: Array<{ date: string; debit: number; credit: number }>;
}) => {
  const pageWidth = 595.28;
  const margin = 40;
  const bodyWidth = pageWidth - margin * 2;
  const pages: string[][] = [];
  const lines: string[] = [];
  const addText = (x: number, y: number, size: number, text: string, bold = false) => {
    lines.push(`BT /${bold ? "F2" : "F1"} ${size} Tf ${x} ${y} Td (${escapePdfText(text)}) Tj ET`);
  };

  addText(margin, 800, 22, "Accounting – Phase 1", true);
  addText(margin, 782, 12, opts.title, true);
  addText(margin, 764, 11, `Reporting Period: ${opts.periodLabel}`);
  addText(margin, 746, 11, `Month: ${opts.monthLabel}`);
  lines.push(`0.88 0.90 0.94 RG 1 w ${margin} 736 ${bodyWidth} 1 re S`);

  const tableTop = 700;
  addText(margin, tableTop + 18, 11, "Day-wise Transaction Report", true);
  lines.push(`0.82 0.86 0.91 RG 1 w ${margin} ${tableTop + 2} ${bodyWidth} 1 re S`);
  addText(margin, tableTop - 12, 9, "Date", true);
  addText(360, tableTop - 12, 9, "Debit (USD)", true);
  addText(470, tableTop - 12, 9, "Credit (USD)", true);

  let y = tableTop - 34;
  opts.rows.forEach((row) => {
    lines.push(`0.90 0.92 0.95 RG 0.8 w ${margin} ${y + 12} ${bodyWidth} 0 re S`);
    addText(margin, y, 9, row.date);
    addText(360, y, 9, formatMoney(row.debit));
    addText(470, y, 9, formatMoney(row.credit));
    y -= 22;
  });

  pages.push(lines);
  return buildSimplePdf(pages);
};

const buildDayWiseReportXls = (opts: {
  title: string;
  periodLabel: string;
  monthLabel: string;
  rows: Array<{ date: string; debit: number; credit: number }>;
}) => {
  const escapeXml = (value: string) =>
    value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  const strings = [
    opts.title,
    `Reporting Period: ${opts.periodLabel}`,
    `Month: ${opts.monthLabel}`,
    "Date",
    "Debit (USD)",
    "Credit (USD)",
    ...opts.rows.flatMap((row) => [row.date, formatMoney(row.debit), formatMoney(row.credit)]),
  ];
  const uniqueStrings: string[] = [];
  const stringMap = new Map<string, number>();
  strings.forEach((text) => {
    if (!stringMap.has(text)) {
      stringMap.set(text, uniqueStrings.length);
      uniqueStrings.push(text);
    }
  });
  const sharedIndex = (text: string) => stringMap.get(text) ?? 0;
  const cell = (ref: string, value: string, style?: string) => `<c r="${ref}" t="s"${style ? ` s="${style}"` : ""}><v>${sharedIndex(value)}</v></c>`;
  const rowsXml = [
    `<row r="1">${cell("A1", opts.title)}</row>`,
    `<row r="2">${cell("A2", `Reporting Period: ${opts.periodLabel}`)}</row>`,
    `<row r="3">${cell("A3", `Month: ${opts.monthLabel}`)}</row>`,
    `<row r="4">${cell("A4", "Date", "1")}${cell("B4", "Debit (USD)", "1")}${cell("C4", "Credit (USD)", "1")}</row>`,
    ...opts.rows.map((row, index) => {
      const rowIndex = index + 5;
      return `<row r="${rowIndex}">${cell(`A${rowIndex}`, row.date)}${cell(`B${rowIndex}`, formatMoney(row.debit))}${cell(`C${rowIndex}`, formatMoney(row.credit))}</row>`;
    }),
  ].join("");

  const sharedStringsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${strings.length}" uniqueCount="${uniqueStrings.length}">
  ${uniqueStrings.map((text) => `<si><t>${escapeXml(text)}</t></si>`).join("")}
</sst>`;

  const workbook = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Day-wise Transactions" sheetId="1" r:id="rId1" />
  </sheets>
</workbook>`;

  const workbookRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml" />
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml" />
</Relationships>`;

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
</Types>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="A1:C${opts.rows.length + 4}"/>
  <sheetViews>
    <sheetView workbookViewId="0"/>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="15"/>
  <cols>
    <col min="1" max="1" width="18"/>
    <col min="2" max="3" width="16"/>
  </cols>
  <sheetData>
    ${rowsXml}
  </sheetData>
</worksheet>`;

  return (async () => {
    const zip = new JSZip();
    zip.file("[Content_Types].xml", contentTypes);
    zip.folder("_rels")?.file(".rels", rootRels);
    zip.folder("xl")?.file("workbook.xml", workbook);
    zip.folder("xl")?.file("sharedStrings.xml", sharedStringsXml);
    zip.folder("xl")?.folder("_rels")?.file("workbook.xml.rels", workbookRels);
    zip.folder("xl")?.folder("worksheets")?.file("sheet1.xml", sheet);
    return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
  })();
};

const buildTablePdf = (opts: {
  title: string;
  subtitleLines: string[];
  columns: ReportColumn[];
  rows: string[][];
}) => {
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 36;
  const bodyWidth = pageWidth - margin * 2;
  const colWidths = opts.columns.length ? opts.columns.map((column) => column.width ?? bodyWidth / opts.columns.length) : [];
  const colPositions: number[] = [];
  let runningX = margin;
  colWidths.forEach((width) => {
    colPositions.push(runningX);
    runningX += width;
  });

  const pages: string[][] = [[]];
  const addLine = (line: string) => {
    pages[pages.length - 1].push(line);
  };
  const addText = (x: number, y: number, size: number, text: string, bold = false) => {
    addLine(`BT /${bold ? "F2" : "F1"} ${size} Tf ${x} ${y} Td (${escapePdfText(text)}) Tj ET`);
  };

  addText(margin, 800, 18, opts.title, true);
  opts.subtitleLines.forEach((line, index) => addText(margin, 782 - index * 14, 10, line));
  addLine(`0.88 0.90 0.94 RG 1 w ${margin} 748 ${bodyWidth} 1 re S`);
  addText(margin, 724, 10, "Report", true);
  addLine(`0.82 0.86 0.91 RG 1 w ${margin} 708 ${bodyWidth} 1 re S`);

  opts.columns.forEach((column, index) => {
    const x = colPositions[index];
    const width = colWidths[index];
    const align = column.align ?? "left";
    addText(x + (align === "right" ? width - 6 : 6), 692, 9, column.label, true);
  });

  let cursorY = 670;
  const rowHeight = 22;
  const usableHeight = 620;
  opts.rows.forEach((row) => {
    if (cursorY < 110) {
      pages.push([]);
      cursorY = 760;
    }
    addLine(`0.90 0.92 0.95 RG 0.8 w ${margin} ${cursorY - 2} ${bodyWidth} 0 re S`);
    row.forEach((cell, index) => {
      const x = colPositions[index];
      const width = colWidths[index];
      const align = opts.columns[index]?.align ?? "left";
      const lines = wrapPdfText(cell, Math.max(40, width - 12), 9);
      const textX = align === "right" ? x + width - 6 - estimatePdfTextWidth(lines[0] ?? "", 9) : x + 6;
      addText(textX, cursorY - 8, 9, lines[0] ?? "");
      if (lines[1]) addText(textX, cursorY - 18, 8, lines[1]);
    });
    cursorY -= rowHeight;
  });

  return buildSimplePdf(pages);
};

const buildWorkbookXlsx = (opts: {
  sheetName: string;
  title: string;
  subtitleLines: string[];
  columns: ReportColumn[];
  rows: string[][];
}) => {
  const escapeXml = (value: string) =>
    value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");

  const headerRow = opts.columns
    .map((column, index) => {
      const ref = `${String.fromCharCode(65 + index)}4`;
      return `<c r="${ref}" t="s"><v>${index + opts.subtitleLines.length + 1}</v></c>`;
    })
    .join("");

  const strings = [
    opts.title,
    ...opts.subtitleLines,
    ...opts.columns.map((column) => column.label),
    ...opts.rows.flat(),
  ];
  const uniqueStrings: string[] = [];
  const stringMap = new Map<string, number>();
  strings.forEach((text) => {
    if (!stringMap.has(text)) {
      stringMap.set(text, uniqueStrings.length);
      uniqueStrings.push(text);
    }
  });
  const refIndex = (text: string) => stringMap.get(text) ?? 0;
  const sheetRows = [
    `<row r="1"><c r="A1" t="s"><v>${refIndex(opts.title)}</v></c></row>`,
    ...opts.subtitleLines.map((line, index) => `<row r="${index + 2}"><c r="A${index + 2}" t="s"><v>${refIndex(line)}</v></c></row>`),
    `<row r="4">${headerRow}</row>`,
    ...opts.rows.map((row, rowIndex) => {
      const currentRow = rowIndex + 5;
      return `<row r="${currentRow}">${row
        .map((value, index) => `<c r="${String.fromCharCode(65 + index)}${currentRow}" t="s"><v>${refIndex(value)}</v></c>`)
        .join("")}</row>`;
    }),
  ].join("");

  const sharedStringsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${strings.length}" uniqueCount="${uniqueStrings.length}">
  ${uniqueStrings.map((text) => `<si><t>${escapeXml(text)}</t></si>`).join("")}
</sst>`;

  const columnsXml = opts.columns
    .map((_, index) => `<col min="${index + 1}" max="${index + 1}" width="${index === opts.columns.length - 1 ? 18 : 22}"/>`)
    .join("");

  const workbook = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="${escapeXml(opts.sheetName)}" sheetId="1" r:id="rId1"/></sheets>
</workbook>`;

  const workbookRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml" />
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml" />
</Relationships>`;

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
</Types>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="A1:${String.fromCharCode(64 + opts.columns.length)}${opts.rows.length + 4}"/>
  <sheetViews><sheetView workbookViewId="0"/></sheetViews>
  <sheetFormatPr defaultRowHeight="15"/>
  <cols>${columnsXml}</cols>
  <sheetData>${sheetRows}</sheetData>
</worksheet>`;

  return (async () => {
    const zip = new JSZip();
    zip.file("[Content_Types].xml", contentTypes);
    zip.folder("_rels")?.file(".rels", rootRels);
    zip.folder("xl")?.file("workbook.xml", workbook);
    zip.folder("xl")?.folder("_rels")?.file("workbook.xml.rels", workbookRels);
    zip.folder("xl")?.file("sharedStrings.xml", sharedStringsXml);
    zip.folder("xl")?.folder("worksheets")?.file("sheet1.xml", sheet);
    return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
  })();
};

const getPhase1PresetDateRange = () => {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 6);
  return {
    start: formatPhase1DateInput(start),
    end: formatPhase1DateInput(end),
  };
};

export default function AccountingPhase1Page({ campaignRowsState, systemAdvertiserOptions, totalCredit, totalDebit, availableBalance, creditUtilization }: AccountingPhase1PageProps) {
  const exchangeRate = 83.42;
  const filterPanelRef = useRef<HTMLDivElement | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [advDraft, setAdvDraft] = useState<string[]>(["ALL"]);
  const [campDraft, setCampDraft] = useState<string[]>(["ALL"]);
  const [advApplied, setAdvApplied] = useState<string[]>(["ALL"]);
  const [campApplied, setCampApplied] = useState<string[]>(["ALL"]);
  const [dateDraft, setDateDraft] = useState(() => getPhase1PresetDateRange());
  const [dateApplied, setDateApplied] = useState(() => getPhase1PresetDateRange());
  const [advOpen, setAdvOpen] = useState(false);
  const [campOpen, setCampOpen] = useState(false);
  const [expandedMonth, setExpandedMonth] = useState<string | null>(null);
  const [accountingTab, setAccountingTab] = useState<"monthly" | "advertiser" | "campaign" | "invoices">("monthly");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [monthlyPage, setMonthlyPage] = useState(1);
  const [monthlyPageSize, setMonthlyPageSize] = useState(10);
  const [advertiserPage, setAdvertiserPage] = useState(1);
  const [advertiserPageSize, setAdvertiserPageSize] = useState(10);
  const [campaignPage, setCampaignPage] = useState(1);
  const [campaignPageSize, setCampaignPageSize] = useState(10);

  const selectAllAdvertisers = () => {
    setAdvDraft(["ALL"]);
    setCampDraft(["ALL"]);
  };

  const deselectAllAdvertisers = () => {
    setAdvDraft([]);
    setCampDraft([]);
  };

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (filterPanelRef.current && event.target instanceof Node && !filterPanelRef.current.contains(event.target)) {
        setAdvOpen(false);
        setCampOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const totalBudget = totalCredit;
  const totalSpend = totalDebit;
  const outstanding = availableBalance;
  const avgUtilization = creditUtilization;
  const monthlyTrend = [
    { month: "Jan", start: getPhase1MonthStart(2026, 0), end: getPhase1MonthEnd(2026, 0), debit: 1443.68 },
    { month: "Feb", start: getPhase1MonthStart(2026, 1), end: getPhase1MonthEnd(2026, 1), debit: 115.29 },
    { month: "Mar", start: getPhase1MonthStart(2026, 2), end: getPhase1MonthEnd(2026, 2), debit: 499.68 },
    { month: "Apr", start: getPhase1MonthStart(2026, 3), end: getPhase1MonthEnd(2026, 3), debit: 6095.61 },
    { month: "May", start: getPhase1MonthStart(2026, 4), end: getPhase1MonthEnd(2026, 4), debit: 2028.49 },
    { month: "Jun", start: getPhase1MonthStart(2026, 5), end: getPhase1MonthEnd(2026, 5), debit: 4061.77 },
    { month: "Jul", start: getPhase1MonthStart(2026, 6), end: getPhase1MonthEnd(2026, 6), debit: 2351.14 },
  ];

  const visibleMonthlyTrend = useMemo(() => {
    const start = new Date(dateApplied.start);
    start.setHours(0, 0, 0, 0);
    const end = new Date(dateApplied.end);
    end.setHours(23, 59, 59, 999);
    const filtered = monthlyTrend.filter((row) => row.end >= start && row.start <= end);
    return filtered.length ? filtered : monthlyTrend;
  }, [dateApplied.end, dateApplied.start]);

  const monthlyTotalPages = Math.max(1, Math.ceil(visibleMonthlyTrend.length / monthlyPageSize));
  const normalizedMonthlyPage = Math.min(monthlyPage, monthlyTotalPages);
  const paginatedMonthlyTrend = visibleMonthlyTrend.slice((normalizedMonthlyPage - 1) * monthlyPageSize, normalizedMonthlyPage * monthlyPageSize);

  const summaryCards = [
    {
      label: "Total Credit",
      labelClass: "text-emerald-600",
      value: formatMoney(totalBudget),
      inr: `≈ ₹${Math.round(totalBudget * exchangeRate).toLocaleString("en-IN")}`,
      delta: "↑ +12.4% vs last month",
      deltaClass: "text-emerald-600",
    },
    {
      label: "Total Debit (Spend)",
      labelClass: "text-red-600",
      value: formatMoney(totalSpend),
      inr: `≈ ₹${Math.round(totalSpend * exchangeRate).toLocaleString("en-IN")}`,
      delta: "↑ +8.2% vs last month",
      deltaClass: "text-red-600",
    },
    {
      label: "Available Balance",
      labelClass: "text-blue-600",
      value: formatMoney(outstanding),
      inr: `≈ ₹${Math.round(outstanding * exchangeRate).toLocaleString("en-IN")}`,
      delta: `Healthy · Credit utilization: ${avgUtilization.toFixed(1)}%`,
      deltaClass: "text-emerald-600",
    },
  ] as const;

  const getDayWiseTransactionsForMonth = (monthLabel: string, monthlyDebit: number) => {
    const monthIndex = PHASE1_MONTH_INDEX[monthLabel] ?? 0;
    const monthStart = getPhase1MonthStart(2026, monthIndex);
    const monthEnd = getPhase1MonthEnd(2026, monthIndex);
    const filterStart = new Date(dateApplied.start);
    filterStart.setHours(0, 0, 0, 0);
    const filterEnd = new Date(dateApplied.end);
    filterEnd.setHours(23, 59, 59, 999);

    return getMonthlyDayTransactions(monthLabel, monthlyDebit).filter((txn) => {
      const [dayPart] = txn.date.split(" ");
      const dayNumber = Number.parseInt(dayPart, 10);
      if (Number.isNaN(dayNumber)) return false;
      const currentDate = new Date(monthStart.getFullYear(), monthIndex, dayNumber);
      return currentDate >= filterStart && currentDate <= filterEnd && currentDate >= monthStart && currentDate <= monthEnd;
    });
  };

  const downloadDayWisePdf = (monthLabel: string, monthlyDebit: number) => {
    const rows = getDayWiseTransactionsForMonth(monthLabel, monthlyDebit);
    const pdfBytes = buildDayWiseReportPdf({
      title: `Day-wise transactions for ${monthLabel} 2026`,
      periodLabel: `${formatPhase1DateLabel(dateApplied.start)} – ${formatPhase1DateLabel(dateApplied.end)}`,
      monthLabel: `${monthLabel} 2026`,
      rows,
    });
    downloadPdfBytes(pdfBytes, `day-wise-transactions-${monthLabel.toLowerCase()}-${dateApplied.start}-to-${dateApplied.end}.pdf`);
  };

  const downloadDayWiseXls = (monthLabel: string, monthlyDebit: number) => {
    const rows = getDayWiseTransactionsForMonth(monthLabel, monthlyDebit);
    buildDayWiseReportXls({
      title: `Day-wise transactions for ${monthLabel} 2026`,
      periodLabel: `${formatPhase1DateLabel(dateApplied.start)} – ${formatPhase1DateLabel(dateApplied.end)}`,
      monthLabel: `${monthLabel} 2026`,
      rows,
    }).then((bytes) => {
      const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
      const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `day-wise-transactions-${monthLabel.toLowerCase()}-${dateApplied.start}-to-${dateApplied.end}.xlsx`;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  };

  const filteredCampaignRows = useMemo(() => {
    const selectedAdv = advApplied.includes("ALL") ? systemAdvertiserOptions : advApplied;
    const selectedCamp = campApplied.includes("ALL")
      ? Array.from(new Set(campaignRowsState.filter((row) => selectedAdv.includes(row.advertiser)).map((row) => row.name)))
      : campApplied;
    return campaignRowsState.filter((row) => selectedAdv.includes(row.advertiser) && selectedCamp.includes(row.name));
  }, [advApplied, campApplied, campaignRowsState, systemAdvertiserOptions]);

  const allAdvertisersSelected = advDraft.includes("ALL") || advDraft.length === systemAdvertiserOptions.length;
  const campaignOptions = allAdvertisersSelected
    ? Array.from(new Set(campaignRowsState.map((row) => row.name)))
    : Array.from(new Set(campaignRowsState.filter((row) => advDraft.includes(row.advertiser)).map((row) => row.name)));
  const campaignSelectionLocked = allAdvertisersSelected;
  const selectedAdvertiserCount = new Set(filteredCampaignRows.map((row) => row.advertiser)).size || 0;
  const selectedDateStart = new Date(dateApplied.start);
  const selectedDateEnd = new Date(dateApplied.end);
  const selectedDateSpanDays = Math.max(1, Math.round((selectedDateEnd.getTime() - selectedDateStart.getTime()) / 86400000) + 1);
  const datePeriodFactor = Math.min(1, selectedDateSpanDays / 30);

  const getMonthlyDayTransactions = (monthLabel: string, monthlyDebit: number) => {
    const monthIndex = PHASE1_MONTH_INDEX[monthLabel] ?? 0;
    const monthName = new Intl.DateTimeFormat("en-US", { month: "short" }).format(getPhase1MonthStart(2026, monthIndex));
    const campaignWeighted = filteredCampaignRows.length
      ? filteredCampaignRows.slice(0, 4).map((row, index) => Math.max(0, Math.round(row.spend * (0.16 + index * 0.04))))
      : [Math.round(monthlyDebit * 0.28), Math.round(monthlyDebit * 0.22), Math.round(monthlyDebit * 0.18), Math.round(monthlyDebit * 0.12)];
    const debitRows = campaignWeighted.length ? campaignWeighted : [Math.round(monthlyDebit * 0.3)];
    const debitSum = debitRows.reduce((sum, value) => sum + value, 0) || 1;
    const normalizedDebitRows = debitRows.map((value) => Math.max(0, Math.round((value / debitSum) * monthlyDebit)));
    const dates = [1, 2, 3, 7, 14, 21, 26];
    const transactions = dates.map((day, index) => {
      if (index === 0) {
        return { date: `${String(day).padStart(2, "0")} ${monthName}`, dateValue: new Date(2026, monthIndex, day), debit: 0, credit: Math.round(monthlyDebit * 0.42) };
      }
      if (index === 3) {
        return { date: `${String(day).padStart(2, "0")} ${monthName}`, dateValue: new Date(2026, monthIndex, day), debit: 0, credit: 0 };
      }
      const debit = normalizedDebitRows[(index - 1) % normalizedDebitRows.length] ?? 0;
      return { date: `${String(day).padStart(2, "0")} ${monthName}`, dateValue: new Date(2026, monthIndex, day), debit, credit: 0 };
    });
    return transactions;
  };

  const activeCampaignRows = useMemo(() => {
    const filteredByAdvertiser = filteredCampaignRows.filter((row) => {
      if (advApplied.includes("ALL")) return true;
      return advApplied.includes(row.advertiser);
    });
    if (campApplied.includes("ALL")) return filteredByAdvertiser;
    return filteredByAdvertiser.filter((row) => campApplied.includes(row.name));
  }, [advApplied, campApplied, filteredCampaignRows]);

  const advertiserSummaryRows = useMemo(() => {
    const map = new Map<string, { advertiser: string; campaigns: number; totalSpend: number; credit: number }>();
    const rowsSource = advApplied.includes("ALL")
      ? campaignRowsState.filter((row) => systemAdvertiserOptions.includes(row.advertiser))
      : campaignRowsState.filter((row) => advApplied.includes(row.advertiser));

    rowsSource.forEach((row) => {
      const existing = map.get(row.advertiser) ?? { advertiser: row.advertiser, campaigns: 0, totalSpend: 0, credit: 0 };
      existing.campaigns += 1;
      existing.totalSpend += row.spend * datePeriodFactor;
      existing.credit += Math.max(row.budget * datePeriodFactor * 0.78, row.spend * datePeriodFactor * 1.12);
      map.set(row.advertiser, existing);
    });

    return Array.from(map.values()).map((row) => ({
      ...row,
      totalSpend: Number(row.totalSpend.toFixed(2)),
      credit: Number(row.credit.toFixed(2)),
    }));
  }, [advApplied, campaignRowsState, datePeriodFactor, systemAdvertiserOptions]);

  const advertiserTotalPages = Math.max(1, Math.ceil(advertiserSummaryRows.length / advertiserPageSize));
  const normalizedAdvertiserPage = Math.min(advertiserPage, advertiserTotalPages);
  const paginatedAdvertiserRows = advertiserSummaryRows.slice((normalizedAdvertiserPage - 1) * advertiserPageSize, normalizedAdvertiserPage * advertiserPageSize);

  const campaignSummaryRows = useMemo(() => {
    return activeCampaignRows.map((row) => ({
      campaign: row.name,
      totalSpend: Number((row.spend * datePeriodFactor).toFixed(2)),
      credit: Number(Math.max(row.budget * datePeriodFactor * 0.78, row.spend * datePeriodFactor * 1.12).toFixed(2)),
      advertiser: row.advertiser,
    }));
  }, [activeCampaignRows, datePeriodFactor]);

  const campaignTotalPages = Math.max(1, Math.ceil(campaignSummaryRows.length / campaignPageSize));
  const normalizedCampaignPage = Math.min(campaignPage, campaignTotalPages);
  const paginatedCampaignRows = campaignSummaryRows.slice((normalizedCampaignPage - 1) * campaignPageSize, normalizedCampaignPage * campaignPageSize);

  const downloadAdvertiserPdf = async (row: { advertiser: string; campaigns: number; totalSpend: number; credit: number }) => {
    const pdfBytes = buildTablePdf({
      title: `Advertiser report — ${row.advertiser}`,
      subtitleLines: [
        `Reporting Period: ${formatPhase1DateLabel(dateApplied.start)} – ${formatPhase1DateLabel(dateApplied.end)}`,
        `Selected campaigns: ${row.campaigns}`,
      ],
      columns: [
        { label: "Advertiser", align: "left" },
        { label: "Campaign Count", align: "right" },
        { label: "Total Spend (USD)", align: "right" },
        { label: "Credit (USD)", align: "right" },
      ],
      rows: [[row.advertiser, `${row.campaigns}`, formatMoney(row.totalSpend), formatMoney(row.credit)]],
    });
    downloadPdfBytes(pdfBytes, `advertiser-${row.advertiser.toLowerCase().replace(/\s+/g, "-")}-${dateApplied.start}-to-${dateApplied.end}.pdf`);
  };

  const downloadAdvertiserXls = async (row: { advertiser: string; campaigns: number; totalSpend: number; credit: number }) => {
    const bytes = await buildWorkbookXlsx({
      sheetName: "By Advertiser",
      title: `Advertiser report — ${row.advertiser}`,
      subtitleLines: [
        `Reporting Period: ${formatPhase1DateLabel(dateApplied.start)} – ${formatPhase1DateLabel(dateApplied.end)}`,
        `Selected campaigns: ${row.campaigns}`,
      ],
      columns: [
        { label: "Advertiser", align: "left" },
        { label: "Campaign Count", align: "right" },
        { label: "Total Spend (USD)", align: "right" },
        { label: "Credit (USD)", align: "right" },
      ],
      rows: [[row.advertiser, `${row.campaigns}`, formatMoney(row.totalSpend), formatMoney(row.credit)]],
    });
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `advertiser-${row.advertiser.toLowerCase().replace(/\s+/g, "-")}-${dateApplied.start}-to-${dateApplied.end}.xlsx`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const downloadCampaignPdf = async (row: { campaign: string; advertiser: string; totalSpend: number; credit: number }) => {
    const pdfBytes = buildTablePdf({
      title: `Campaign report — ${row.campaign}`,
      subtitleLines: [
        `Advertiser: ${row.advertiser}`,
        `Reporting Period: ${formatPhase1DateLabel(dateApplied.start)} – ${formatPhase1DateLabel(dateApplied.end)}`,
      ],
      columns: [
        { label: "Campaign", align: "left" },
        { label: "Total Spend (USD)", align: "right" },
        { label: "Credit (USD)", align: "right" },
      ],
      rows: [[row.campaign, formatMoney(row.totalSpend), formatMoney(row.credit)]],
    });
    downloadPdfBytes(pdfBytes, `campaign-${row.campaign.toLowerCase().replace(/\s+/g, "-")}-${dateApplied.start}-to-${dateApplied.end}.pdf`);
  };

  const downloadMonthlyPdf = () => {
    const pdfBytes = buildTablePdf({
      title: "Monthly Summary Report",
      subtitleLines: [
        `Reporting Period: ${formatPhase1DateLabel(dateApplied.start)} – ${formatPhase1DateLabel(dateApplied.end)}`,
        `Selected advertisers: ${advApplied.includes("ALL") ? "All" : advApplied.join(", ")}`,
        `Selected campaigns: ${campApplied.includes("ALL") ? "All" : campApplied.join(", ")}`,
      ],
      columns: [
        { label: "Month", align: "left" },
        { label: "Advertisers Served", align: "left" },
        { label: "Debit ($)", align: "right" },
        { label: "Transactions", align: "right" },
      ],
      rows: visibleMonthlyTrend.map((row) => [
        `${row.month} 2026`,
        `${selectedAdvertiserCount} advertisers`,
        formatMoney(row.debit),
        `${Math.max(1, getMonthlyDayTransactions(row.month, row.debit).length)} txns`,
      ]),
    });
    downloadPdfBytes(pdfBytes, `monthly-summary-${dateApplied.start}-to-${dateApplied.end}.pdf`);
  };

  const downloadMonthlyXls = async () => {
    const bytes = await buildWorkbookXlsx({
      sheetName: "Monthly Summary",
      title: "Monthly Summary Report",
      subtitleLines: [
        `Reporting Period: ${formatPhase1DateLabel(dateApplied.start)} – ${formatPhase1DateLabel(dateApplied.end)}`,
        `Selected advertisers: ${advApplied.includes("ALL") ? "All" : advApplied.join(", ")}`,
        `Selected campaigns: ${campApplied.includes("ALL") ? "All" : campApplied.join(", ")}`,
      ],
      columns: [
        { label: "Month", align: "left" },
        { label: "Advertisers Served", align: "left" },
        { label: "Debit ($)", align: "right" },
        { label: "Transactions", align: "right" },
      ],
      rows: visibleMonthlyTrend.map((row) => [
        `${row.month} 2026`,
        `${selectedAdvertiserCount} advertisers`,
        formatMoney(row.debit),
        `${Math.max(1, getMonthlyDayTransactions(row.month, row.debit).length)} txns`,
      ]),
    });
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `monthly-summary-${dateApplied.start}-to-${dateApplied.end}.xlsx`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const downloadByAdvertiserPdf = () => {
    const pdfBytes = buildTablePdf({
      title: "By Advertiser Report",
      subtitleLines: [
        `Reporting Period: ${formatPhase1DateLabel(dateApplied.start)} – ${formatPhase1DateLabel(dateApplied.end)}`,
        `Selected advertisers: ${advApplied.includes("ALL") ? "All" : advApplied.join(", ")}`,
      ],
      columns: [
        { label: "Advertiser", align: "left" },
        { label: "Campaign Count", align: "right" },
        { label: "Total Spend (USD)", align: "right" },
        { label: "Credit (USD)", align: "right" },
      ],
      rows: advertiserSummaryRows.map((row) => [row.advertiser, `${row.campaigns}`, formatMoney(row.totalSpend), formatMoney(row.credit)]),
    });
    downloadPdfBytes(pdfBytes, `by-advertiser-${dateApplied.start}-to-${dateApplied.end}.pdf`);
  };

  const downloadByAdvertiserXls = async () => {
    const bytes = await buildWorkbookXlsx({
      sheetName: "By Advertiser",
      title: "By Advertiser Report",
      subtitleLines: [
        `Reporting Period: ${formatPhase1DateLabel(dateApplied.start)} – ${formatPhase1DateLabel(dateApplied.end)}`,
        `Selected advertisers: ${advApplied.includes("ALL") ? "All" : advApplied.join(", ")}`,
      ],
      columns: [
        { label: "Advertiser", align: "left" },
        { label: "Campaign Count", align: "right" },
        { label: "Total Spend (USD)", align: "right" },
        { label: "Credit (USD)", align: "right" },
      ],
      rows: advertiserSummaryRows.map((row) => [row.advertiser, `${row.campaigns}`, formatMoney(row.totalSpend), formatMoney(row.credit)]),
    });
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `by-advertiser-${dateApplied.start}-to-${dateApplied.end}.xlsx`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const downloadByCampaignPdf = () => {
    const pdfBytes = buildTablePdf({
      title: "By Campaign Report",
      subtitleLines: [
        `Reporting Period: ${formatPhase1DateLabel(dateApplied.start)} – ${formatPhase1DateLabel(dateApplied.end)}`,
        `Selected campaigns: ${campApplied.includes("ALL") ? "All" : campApplied.join(", ")}`,
      ],
      columns: [
        { label: "Campaign", align: "left" },
        { label: "Total Spend (USD)", align: "right" },
        { label: "Credit (USD)", align: "right" },
      ],
      rows: campaignSummaryRows.map((row) => [row.campaign, formatMoney(row.totalSpend), formatMoney(row.credit)]),
    });
    downloadPdfBytes(pdfBytes, `by-campaign-${dateApplied.start}-to-${dateApplied.end}.pdf`);
  };

  const downloadByCampaignXls = async () => {
    const bytes = await buildWorkbookXlsx({
      sheetName: "By Campaign",
      title: "By Campaign Report",
      subtitleLines: [
        `Reporting Period: ${formatPhase1DateLabel(dateApplied.start)} – ${formatPhase1DateLabel(dateApplied.end)}`,
        `Selected campaigns: ${campApplied.includes("ALL") ? "All" : campApplied.join(", ")}`,
      ],
      columns: [
        { label: "Campaign", align: "left" },
        { label: "Total Spend (USD)", align: "right" },
        { label: "Credit (USD)", align: "right" },
      ],
      rows: campaignSummaryRows.map((row) => [row.campaign, formatMoney(row.totalSpend), formatMoney(row.credit)]),
    });
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `by-campaign-${dateApplied.start}-to-${dateApplied.end}.xlsx`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  useEffect(() => {
    setMonthlyPage(1);
    setAdvertiserPage(1);
    setCampaignPage(1);
  }, [dateApplied.end, dateApplied.start, advApplied, campApplied, visibleMonthlyTrend.length, advertiserSummaryRows.length, campaignSummaryRows.length]);

  return (
    <div className="space-y-4">
      {toast ? <div className="fixed bottom-6 right-6 z-[90] rounded-xl bg-slate-900 px-4 py-3 text-[14px] font-medium text-white shadow-[0_16px_40px_rgba(15,23,42,0.35)]">{toast}</div> : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[13px]">
          <span className="text-slate-500">Finance</span>
          <span className="text-slate-400">›</span>
          <span className="font-semibold text-slate-900">Account Center</span>
          <span className="ml-4 text-slate-500">Currency: <span className="font-semibold text-slate-900">USD</span></span>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {summaryCards.map((card) => (
          <Card
            key={card.label}
            className={["min-h-[160px] rounded-[20px] border border-slate-200", card.label === "Total Debit (Spend)" ? "data-[persist-summary=true]:!opacity-100" : ""].join(" ")}
            data-persist-summary={card.label === "Total Debit (Spend)" ? "true" : undefined}
          >
            <CardContent className="flex min-h-[160px] flex-col gap-1.5 p-4">
              <div className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${card.labelClass}`} data-persist-summary={card.label === "Total Debit (Spend)" ? "true" : undefined}>{card.label}</div>
              <div className="mt-1 text-[24px] font-semibold tracking-tight text-slate-950">{card.value}</div>
              <div className="mt-1 font-mono text-[12px] text-slate-500">{card.inr}</div>
              <div className={`mt-1 text-[12px] font-medium ${card.deltaClass}`} data-persist-summary={card.label === "Total Debit (Spend)" ? "true" : undefined}>{card.delta}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="rounded-[22px] border border-slate-200">
        <CardContent className="p-3">
          <div ref={filterPanelRef} className="flex flex-wrap items-center gap-2">
            <span className="px-2 text-[13px] text-slate-500">Filter by:</span>
            <div className="relative">
              <button type="button" onClick={() => { setAdvOpen((p) => !p); setCampOpen(false); }} className="flex h-9 min-w-[190px] items-center justify-between rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700">
                <span>Advertisers ({allAdvertisersSelected ? "All" : advDraft.length})</span><ChevronDown className="h-4 w-4 text-slate-400" />
              </button>
              {advOpen ? (
                <div className="absolute left-0 top-10 z-30 max-h-60 w-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  <button
                    type="button"
                    onClick={allAdvertisersSelected ? deselectAllAdvertisers : selectAllAdvertisers}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-[13px] text-slate-700 transition hover:bg-slate-50"
                  >
                    <span>{allAdvertisersSelected ? "Deselect All" : "Select All"}</span>
                    <span className="text-[11px] font-medium text-slate-400">{allAdvertisersSelected ? "Selected" : ""}</span>
                  </button>
                  {systemAdvertiserOptions.map((opt) => (
                    <label key={opt} className="flex cursor-pointer items-center gap-2 p-1.5 text-[13px]">
                      <input
                        type="checkbox"
                        checked={advDraft.includes("ALL") || advDraft.includes(opt)}
                        onChange={() => setAdvDraft((prev: string[]) => {
                          const base = prev.filter((v) => v !== "ALL");
                          const next = base.includes(opt) ? base.filter((v) => v !== opt) : [...base, opt];
                          if (!next.length) {
                            setCampDraft([]);
                            return [];
                          }
                          if (next.length === systemAdvertiserOptions.length) {
                            setCampDraft(["ALL"]);
                          } else {
                            setCampDraft([]);
                          }
                          return next;
                        })}
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              ) : null}
            </div>
            <div className="relative">
              <button type="button" onClick={() => { setCampOpen((p) => !p); setAdvOpen(false); }} className="flex h-9 min-w-[190px] items-center justify-between rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700">
                <span>{campaignSelectionLocked ? "Campaigns (All Campaigns Selected)" : `Campaigns (${campDraft.length ? campDraft.length : 0})`}</span><ChevronDown className="h-4 w-4 text-slate-400" />
              </button>
              {campOpen ? (
                <div className="absolute left-0 top-10 z-30 max-h-60 w-72 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  {campaignSelectionLocked ? (
                    <button
                      type="button"
                      disabled
                      className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-[13px] text-slate-400"
                    >
                      <span>All Campaigns Selected</span>
                      <span className="text-[11px] font-medium text-slate-400">Locked</span>
                    </button>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setCampDraft(campaignOptions.length ? [...campaignOptions] : [])}
                        className="flex items-center justify-center rounded-lg px-2 py-1.5 text-left text-[13px] text-slate-700 transition hover:bg-slate-50"
                      >
                        <span>Select All</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setCampDraft([])}
                        className="flex items-center justify-center rounded-lg px-2 py-1.5 text-left text-[13px] text-slate-700 transition hover:bg-slate-50"
                      >
                        <span>Deselect All</span>
                      </button>
                    </div>
                  )}
                  {campaignOptions.map((name) => (
                    <label key={name} className={`flex items-center gap-2 p-1.5 text-[13px] ${campaignSelectionLocked ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}>
                      <input
                        type="checkbox"
                        checked={campaignSelectionLocked || campDraft.includes("ALL") || campDraft.includes(name)}
                        disabled={campaignSelectionLocked}
                        onChange={() => {
                          if (campaignSelectionLocked) return;
                          setCampDraft((prev: string[]) => {
                            const base = prev.filter((v) => v !== "ALL");
                            const next = base.includes(name) ? base.filter((v) => v !== name) : [...base, name];
                            return next;
                          });
                        }}
                      />
                      {name}
                    </label>
                  ))}
                </div>
              ) : null}
            </div>
            <span className="px-2 text-[13px] text-slate-500">Date:</span>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={dateDraft.start}
                onChange={(e) => setDateDraft((prev) => ({ ...prev, start: e.target.value }))}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-[13px] font-mono text-slate-700"
              />
              <input
                type="date"
                value={dateDraft.end}
                onChange={(e) => setDateDraft((prev) => ({ ...prev, end: e.target.value }))}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-[13px] font-mono text-slate-700"
              />
            </div>
            <Button className="h-9 rounded-xl px-4 text-[13px]" onClick={() => {
              const nextAdv = advDraft.length ? advDraft : [];
              const nextCamp = nextAdv.includes("ALL") ? ["ALL"] : campDraft;
              setAdvApplied(nextAdv.length ? nextAdv : []);
              setCampApplied(nextAdv.includes("ALL") ? ["ALL"] : nextCamp);
              setDateApplied(dateDraft);
              setExpandedMonth(null);
              setAdvOpen(false);
              setCampOpen(false);
            }}>Apply</Button>
            <Button variant="secondary" className="h-9 rounded-xl px-4 text-[13px]" onClick={() => { const preset = getPhase1PresetDateRange(); setAdvDraft(["ALL"]); setCampDraft(["ALL"]); setAdvApplied(["ALL"]); setCampApplied(["ALL"]); setDateDraft(preset); setDateApplied(preset); setExpandedMonth(null); setAdvOpen(false); setCampOpen(false); }}>Reset</Button>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200 pb-3">
          <div className="flex w-full items-center gap-3">
            <div className="flex flex-wrap items-center gap-8 text-[13px] font-semibold">
              <button type="button" onClick={() => setAccountingTab("monthly")} className={accountingTab === "monthly" ? "border-b-2 border-blue-600 pb-2 text-blue-600" : "pb-2 text-slate-500"}>Monthly Summary</button>
              <button type="button" onClick={() => setAccountingTab("advertiser")} className={accountingTab === "advertiser" ? "border-b-2 border-blue-600 pb-2 text-blue-600" : "pb-2 text-slate-500"}>By Advertiser</button>
              <button type="button" onClick={() => setAccountingTab("campaign")} className={accountingTab === "campaign" ? "border-b-2 border-blue-600 pb-2 text-blue-600" : "pb-2 text-slate-500"}>By Campaign</button>
            </div>
            <div className="min-w-0 flex-1" />
            <div className="inline-flex flex-shrink-0 items-center gap-1.5">
              <button
                onClick={() => {
                  if (accountingTab === "monthly") {
                    downloadMonthlyPdf();
                    return;
                  }
                  if (accountingTab === "advertiser") {
                    downloadByAdvertiserPdf();
                    return;
                  }
                  if (accountingTab === "campaign") {
                    downloadByCampaignPdf();
                  }
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-2.5 text-[11px] font-semibold text-red-600 shadow-sm transition hover:bg-red-50"
                title="Download PDF"
              >
                <FileDown className="h-3.5 w-3.5" />
                <span>PDF</span>
              </button>
              <button
                onClick={() => {
                  if (accountingTab === "monthly") {
                    void downloadMonthlyXls();
                    return;
                  }
                  if (accountingTab === "advertiser") {
                    void downloadByAdvertiserXls();
                    return;
                  }
                  if (accountingTab === "campaign") {
                    void downloadByCampaignXls();
                  }
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-2.5 text-[11px] font-semibold text-emerald-600 shadow-sm transition hover:bg-emerald-50"
                title="Download Excel"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span>XLS</span>
              </button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {accountingTab === "monthly" ? (
            <div>
              <div className="overflow-x-auto">
                <table className="min-w-full text-left">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[14px] font-semibold text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Month</th>
                      <th className="px-4 py-3">Advertisers Served</th>
                      <th className="px-4 py-3 text-right">Debit ($)</th>
                      <th className="px-4 py-3 text-right">Transactions</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedMonthlyTrend.map((row) => (
                      <>
                        <tr key={`${row.month}-main`} className="border-b border-slate-100 text-[14px]">
                          <td className="px-4 py-3 font-semibold text-slate-900">{row.month} 2026</td>
                          <td className="px-4 py-3"><span className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-[12px] font-medium text-blue-600">• {selectedAdvertiserCount} advertisers</span></td>
                          <td className="px-4 py-3 text-right font-mono text-[13px] font-semibold text-red-500">{formatMoney(row.debit)}</td>
                          <td className="px-4 py-3 text-right"><button onClick={() => setExpandedMonth((prev) => (prev === row.month ? null : row.month))} className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[12px] font-medium text-blue-600">{Math.max(1, getMonthlyDayTransactions(row.month, row.debit).length)} txns ▼</button></td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => downloadDayWisePdf(row.month, row.debit)}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-2.5 text-[11px] font-semibold text-red-600 shadow-sm transition hover:bg-red-50"
                                title="Download PDF"
                              >
                                <FileDown className="h-3.5 w-3.5" />
                                <span>PDF</span>
                              </button>
                              <button
                                onClick={() => downloadDayWiseXls(row.month, row.debit)}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-2.5 text-[11px] font-semibold text-emerald-600 shadow-sm transition hover:bg-emerald-50"
                                title="Download Excel"
                              >
                                <FileSpreadsheet className="h-3.5 w-3.5" />
                                <span>XLS</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                        {expandedMonth === row.month ? (
                          <tr className="border-b border-slate-200 bg-slate-50/60">
                            <td colSpan={5} className="px-4 py-3">
                              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                <div className="text-[13px] font-semibold text-blue-700">Day-wise Transactions — {row.month} 2026</div>
                              </div>
                              <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                                <table className="min-w-full text-left text-[12px]">
                                  <thead className="bg-slate-50 text-[14px] font-semibold text-slate-600"><tr><th className="px-3 py-2">Date</th><th className="px-3 py-2 text-right">Debit ($)</th><th className="px-3 py-2 text-right">Credit ($)</th></tr></thead>
                                  <tbody>
                                    {getMonthlyDayTransactions(row.month, row.debit).map((txn, idx) => (
                                      <tr key={`${row.month}-${idx}`} className="border-t border-slate-100">
                                        <td className="px-3 py-2 font-mono text-slate-700">{txn.date}</td>
                                        <td className="px-3 py-2 text-right font-mono text-red-500">{formatMoney(txn.debit)}</td>
                                        <td className="px-3 py-2 text-right font-mono text-emerald-600">{formatMoney(txn.credit)}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </td>
                          </tr>
                        ) : null}
                      </>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-[13px] font-medium text-slate-500">
                  {visibleMonthlyTrend.length ? `Showing ${(normalizedMonthlyPage - 1) * monthlyPageSize + 1}-${Math.min(normalizedMonthlyPage * monthlyPageSize, visibleMonthlyTrend.length)} of ${visibleMonthlyTrend.length} monthly rows` : "Showing 0 monthly rows"}
                </div>
                <div className="flex items-center gap-3 self-end">
                  <select value={monthlyPageSize} onChange={(event) => { setMonthlyPageSize(Number(event.target.value)); setMonthlyPage(1); }} className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none transition focus:border-blue-400">
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                  </select>
                  <button onClick={() => setMonthlyPage((current) => Math.max(1, current - 1))} disabled={normalizedMonthlyPage === 1} className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
                    <ChevronDown className="h-4 w-4 rotate-90" />
                  </button>
                  <div className="text-[13px] font-medium text-slate-700">{normalizedMonthlyPage} / {monthlyTotalPages}</div>
                  <button onClick={() => setMonthlyPage((current) => Math.min(monthlyTotalPages, current + 1))} disabled={normalizedMonthlyPage === monthlyTotalPages} className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
                    <ChevronDown className="h-4 w-4 -rotate-90" />
                  </button>
                </div>
              </div>
            </div>
          ) : null}
          {accountingTab === "advertiser" ? (
            <div className="space-y-3">
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-[13px]">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[14px] font-semibold text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Advertiser</th>
                      <th className="px-4 py-3 text-right">Campaign Count</th>
                      <th className="px-4 py-3 text-right">Total Spend ($)</th>
                      <th className="px-4 py-3 text-right">Credit ($)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedAdvertiserRows.map((row) => (
                      <tr key={row.advertiser} className="border-b border-slate-100 text-[13px]">
                        <td className="px-3 py-2.5"><div className="font-semibold text-slate-900">{row.advertiser}</div></td>
                        <td className="px-3 py-2.5 text-right"><span className="inline-flex rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-600">• {row.campaigns} Campaigns</span></td>
                        <td className="px-3 py-2.5 text-right font-mono text-red-500">{formatMoney(row.totalSpend)}</td>
                        <td className="px-3 py-2.5 text-right font-mono text-emerald-600">{formatMoney(row.credit)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-[13px] font-medium text-slate-500">
                  {advertiserSummaryRows.length ? `Showing ${(normalizedAdvertiserPage - 1) * advertiserPageSize + 1}-${Math.min(normalizedAdvertiserPage * advertiserPageSize, advertiserSummaryRows.length)} of ${advertiserSummaryRows.length} advertisers` : "Showing 0 advertisers"}
                </div>
                <div className="flex items-center gap-3 self-end">
                  <select value={advertiserPageSize} onChange={(event) => { setAdvertiserPageSize(Number(event.target.value)); setAdvertiserPage(1); }} className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none transition focus:border-blue-400">
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                  </select>
                  <button onClick={() => setAdvertiserPage((current) => Math.max(1, current - 1))} disabled={normalizedAdvertiserPage === 1} className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
                    <ChevronDown className="h-4 w-4 rotate-90" />
                  </button>
                  <div className="text-[13px] font-medium text-slate-700">{normalizedAdvertiserPage} / {advertiserTotalPages}</div>
                  <button onClick={() => setAdvertiserPage((current) => Math.min(advertiserTotalPages, current + 1))} disabled={normalizedAdvertiserPage === advertiserTotalPages} className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
                    <ChevronDown className="h-4 w-4 -rotate-90" />
                  </button>
                </div>
              </div>
            </div>
          ) : null}
          {accountingTab === "campaign" ? (
            <div className="space-y-3">
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-[13px]">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[14px] font-semibold text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Campaign</th>
                      <th className="px-4 py-3 text-right">Total Spend ($)</th>
                      <th className="px-4 py-3 text-right">Credit ($)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedCampaignRows.map((row) => (
                      <tr key={`${row.advertiser}-${row.campaign}`} className="border-b border-slate-100 text-[13px]">
                        <td className="px-3 py-2.5"><div className="font-semibold text-slate-900">{row.campaign}</div><div className="text-[12px] text-slate-500">{row.advertiser}</div></td>
                        <td className="px-3 py-2.5 text-right font-mono text-red-500">{formatMoney(row.totalSpend)}</td>
                        <td className="px-3 py-2.5 text-right font-mono text-emerald-600">{formatMoney(row.credit)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-[13px] font-medium text-slate-500">
                  {campaignSummaryRows.length ? `Showing ${(normalizedCampaignPage - 1) * campaignPageSize + 1}-${Math.min(normalizedCampaignPage * campaignPageSize, campaignSummaryRows.length)} of ${campaignSummaryRows.length} campaigns` : "Showing 0 campaigns"}
                </div>
                <div className="flex items-center gap-3 self-end">
                  <select value={campaignPageSize} onChange={(event) => { setCampaignPageSize(Number(event.target.value)); setCampaignPage(1); }} className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none transition focus:border-blue-400">
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                  </select>
                  <button onClick={() => setCampaignPage((current) => Math.max(1, current - 1))} disabled={normalizedCampaignPage === 1} className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
                    <ChevronDown className="h-4 w-4 rotate-90" />
                  </button>
                  <div className="text-[13px] font-medium text-slate-700">{normalizedCampaignPage} / {campaignTotalPages}</div>
                  <button onClick={() => setCampaignPage((current) => Math.min(campaignTotalPages, current + 1))} disabled={normalizedCampaignPage === campaignTotalPages} className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
                    <ChevronDown className="h-4 w-4 -rotate-90" />
                  </button>
                </div>
              </div>
            </div>
          ) : null}
          {accountingTab === "invoices" ? (
            <>
              <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
                <p className="text-[12px] text-slate-500">Auto-generated invoices per advertiser per month</p>
                <Button className="h-7 rounded-lg px-3 text-[11px]">+ Generate New Invoice</Button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-[13px]">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[14px] font-semibold text-slate-600">
                    <tr>
                      <th className="px-3 py-2.5">Invoice #</th>
                      <th className="px-3 py-2.5">Advertiser</th>
                      <th className="px-3 py-2.5">Period</th>
                      <th className="px-3 py-2.5 text-right">Amount ($)</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="px-3 py-2.5">Due Date</th>
                      <th className="px-3 py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { id: "INV-2026-0042", advertiser: "ShopNow India", period: "April 2026", usd: 6095.61, status: "Unpaid", due: "2026-05-31" },
                      { id: "INV-2026-0041", advertiser: "FinEdge Capital", period: "April 2026", usd: 1480.22, status: "Unpaid", due: "2026-05-31" },
                      { id: "INV-2026-0040", advertiser: "Wanderlust Travels", period: "April 2026", usd: 514.91, status: "Overdue", due: "2026-04-30" },
                    ].map((row) => (
                      <tr key={row.id} className="border-b border-slate-100 text-[13px]">
                        <td className="px-3 py-2.5 font-mono font-semibold text-blue-600">{row.id}</td>
                        <td className="px-3 py-2.5 text-slate-700">{row.advertiser}</td>
                        <td className="px-3 py-2.5 font-mono text-slate-600">{row.period}</td>
                        <td className="px-3 py-2.5 text-right font-mono font-semibold text-slate-900">{formatMoney(row.usd)}</td>
                        <td className="px-3 py-2.5"><span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ${row.status === "Paid" ? "bg-emerald-50 text-emerald-700" : row.status === "Overdue" ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-700"}`}><span className="mr-1 text-[8px]">●</span>{row.status}</span></td>
                        <td className={`px-3 py-2.5 font-mono text-[12px] ${row.status === "Overdue" ? "text-red-500" : "text-slate-500"}`}>{row.due}</td>
                        <td className="px-3 py-2.5 text-right"><div className="inline-flex items-center gap-1.5"><button onClick={() => setPreviewOpen(true)} className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-[11px] text-slate-500">👁</button><button onClick={() => setEmailOpen(true)} className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-[11px] text-slate-500">✉️</button><button onClick={() => setToast("📄 Generating PDF… Your download will start shortly.")} className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-[11px] text-slate-500">📄</button></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}
        </CardContent>
      </Card>

      {emailOpen ? (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[630px] rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_24px_80px_rgba(15,23,42,0.22)]">
            <div className="flex items-center justify-between"><h3 className="text-[24px] font-semibold text-slate-900">✉️ Email Invoice</h3><button onClick={() => setEmailOpen(false)} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500">✕</button></div>
            <div className="mt-4 space-y-3 text-[14px] text-slate-700">Phase 1 keeps email/export actions visible but disabled from the main page.</div>
          </div>
        </div>
      ) : null}

      {previewOpen ? (
        <div className="fixed inset-0 z-[96] flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-sm">
          <div className="flex h-[92vh] w-full max-w-[900px] flex-col overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.22)]">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-3.5">
              <div><h3 className="text-[18px] font-semibold tracking-tight text-slate-900">Invoice Preview</h3><p className="text-[14px] text-slate-500">INV-2026-0042 · ShopNow India · April 2026</p></div>
              <button onClick={() => setPreviewOpen(false)} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500">✕</button>
            </div>
            <div className="overflow-y-auto px-6 py-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <div className="text-[22px] font-semibold text-blue-600">Apptomizer DSP</div>
                  <p className="text-[14px] text-slate-500">by Ventes Avenues · Billing Division</p>
                  <div className="mt-4 space-y-0.5 font-mono text-[14px] text-slate-500">
                    <div>Ventes Avenues Technologies Pvt. Ltd.</div>
                    <div>123 Tech Park, Andheri East</div>
                    <div>Mumbai, Maharashtra 400069</div>
                    <div>GST: 27AABCV1234F1ZQ</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-[22px] font-semibold text-slate-900">INV-2026-0042</div>
                  <div className="text-[14px] text-slate-500">Issue Date: <span className="font-semibold">May 1, 2026</span></div>
                  <div className="text-[14px] text-red-600">Due Date: <span className="font-semibold">May 31, 2026</span></div>
                </div>
              </div>
              <div className="mt-5 h-px w-full bg-slate-200" />
              <div className="mt-6">
                <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-slate-500">Bill To</div>
                <div className="mt-1 text-[20px] font-semibold text-slate-900">ShopNow India</div>
                <div className="mt-1 text-[14px] text-slate-500">Rajesh Kumar, CFO</div>
                <div className="text-[14px] text-slate-400">ShopNow E-Commerce Pvt. Ltd.</div>
                <div className="text-[14px] text-slate-400">456 Commerce Hub, Powai, Mumbai 400076</div>
                <div className="text-[14px] text-slate-400">GST: 27AABCS9876G1ZK · contact@shopnow.in</div>
              </div>
              <div className="mt-8 mb-3 flex flex-wrap gap-5">
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-[18px] py-3 text-center">
                  <div className="mb-1 text-[10px] font-semibold uppercase tracking-[1px] text-slate-500">Period</div>
                  <div className="text-[14px] font-semibold text-slate-900">April 1-30, 2026</div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-[18px] py-3 text-center">
                  <div className="mb-1 text-[10px] font-semibold uppercase tracking-[1px] text-slate-500">Campaigns</div>
                  <div className="text-[14px] font-semibold text-slate-900">3 Active</div>
                </div>
                <div className="rounded-lg border border-blue-200 bg-blue-50 px-[18px] py-3 text-center">
                  <div className="mb-1 text-[10px] font-semibold uppercase tracking-[1px] text-blue-600">Total Due (USD)</div>
                  <div className="text-[16px] font-bold text-blue-600">${(6095.61).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                </div>
              </div>
              <div className="mt-5 rounded-xl border border-slate-200 p-4">
                <table className="w-full text-left">
                  <thead className="text-[11px] uppercase tracking-[0.12em] text-slate-500">
                    <tr>
                      <th className="pb-2">Campaign / Service</th>
                      <th className="pb-2">Period</th>
                      <th className="pb-2 text-right">Impressions</th>
                      <th className="pb-2 text-right">Clicks</th>
                      <th className="pb-2 text-right">Amount (USD)</th>
                    </tr>
                  </thead>
                  <tbody className="text-[15px]">
                    <tr className="border-t border-slate-200"><td className="py-2 font-semibold">ShopNow Banner Q2 (CMP-001)</td><td>Apr 1-30</td><td className="text-right font-mono">578,000</td><td className="text-right font-mono">2,376</td><td className="text-right font-mono">$3,240.50</td></tr>
                    <tr className="border-t border-slate-200"><td className="py-2 font-semibold">ShopNow Video Retargeting (CMP-002)</td><td>Apr 1-30</td><td className="text-right font-mono">375,000</td><td className="text-right font-mono">1,050</td><td className="text-right font-mono">$2,100.00</td></tr>
                    <tr className="border-t border-slate-200"><td className="py-2 font-semibold">App Install Push Q2 (CMP-004)</td><td>Apr 1-30</td><td className="text-right font-mono">219,000</td><td className="text-right font-mono">832</td><td className="text-right font-mono">$755.11</td></tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-6 flex justify-end">
                <div className="w-full max-w-[300px] rounded-xl border border-slate-200 bg-slate-50 px-6 py-5">
                  <div className="flex items-center justify-between text-[15px] text-slate-700"><span>Subtotal (USD)</span><span className="font-mono">${(6095.61).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
                  <div className="mt-2 flex items-center justify-between text-[15px] text-slate-700"><span>Tax / GST</span><span className="font-mono">$0.00</span></div>
                  <div className="mt-3 border-t border-slate-200 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[16px] font-semibold tracking-tight text-slate-900">Total Due</span>
                      <div className="font-mono text-[16px] font-semibold text-blue-600">${(6095.61).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-800">Payment Instructions: Please transfer to HDFC Bank · A/C: 12345678901 · IFSC: HDFC0001234 · or pay via UPI: <strong>billing@apptomizer</strong></div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
              <Button variant="secondary" className="h-10 rounded-xl px-4" onClick={() => setPreviewOpen(false)}>Close</Button>
              <Button variant="secondary" className="h-10 rounded-xl px-4" onClick={() => setEmailOpen(true)}>✉️ Email to Client</Button>
              <Button variant="secondary" className="h-10 rounded-xl px-4" onClick={() => setToast("📄 Generating PDF… Your download will start shortly.")}>📄 Download PDF</Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
