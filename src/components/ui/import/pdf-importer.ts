import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export type ParsedPdfRecord = Record<string, string>;
type PdfTextItem = { text: string; x: number; y: number };
type PdfRow = { y: number; items: PdfTextItem[] };

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

function extractDateFromText(value: string): string {
  const datePattern =
    /\b(?:\d{4}[/-]\d{1,2}[/-]\d{1,2}|\d{1,2}[./-]\d{1,2}[./-]\d{4}|\d{1,2}[\s/-]+[A-Za-z]{3,9}[\s/-]+\d{4}|[A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4})\b/;
  return value.match(datePattern)?.[0] ?? "";
}

function groupItemsIntoRows(items: PdfTextItem[]): PdfRow[] {
  const rows: PdfRow[] = [];
  for (const item of items) {
    let row = rows.find((existing) => Math.abs(existing.y - item.y) <= 3);
    if (!row) {
      row = { y: item.y, items: [] };
      rows.push(row);
    }
    row.items.push(item);
  }
  return rows.sort((a, b) => b.y - a.y);
}

function getHeaderField(labelText: string): string | undefined {
  const label = normalize(labelText);
  if (label === "id" || label === "loanid" || label === "savingid") return "id";
  if (label.includes("date")) return "date";
  if (label.includes("newmember")) return "newMember";
  if (label.includes("member") || label === "name" || label.includes("borrower")) return "member";
  if (label.includes("group")) return "group";
  if (label.includes("description")) return "description";
  if (label.includes("finepaid")) return "finePaid";
  if (label.includes("renewalpaid")) return "renewalPaid";
  if (label.includes("paidprincipal")) return "paidPrincipal";
  if (label.includes("remainingprincipal")) return "remainingPrincipal";
  if (label.includes("principal")) return "principal";
  if (label.includes("renewal")) return "renewal";
  if (label.includes("interest")) return "interest";
  if (label === "emi") return "emi";
  if (label.includes("status")) return "status";
  if (label.includes("term")) return "term";
  if (label.includes("payment")) return "payment";
  if (label === "fine") return "fine";
  return undefined;
}

function parseHeaderBasedRows(rows: PdfRow[], tableHeader: PdfRow): ParsedPdfRecord[] {
  const firstDataRow = rows.find(
    (row) => row.y < tableHeader.y && extractDateFromText(row.items.map((item) => item.text).join(" ")),
  );
  const headerItems = rows
    .filter((row) => row.y <= tableHeader.y + 3 && (!firstDataRow || row.y > firstDataRow.y + 3))
    .flatMap((row) => row.items)
    .sort((a, b) => a.x - b.x || b.y - a.y);
  const headerGroups: PdfTextItem[][] = [];
  for (const item of headerItems) {
    const lastGroup = headerGroups.at(-1);
    const lastItem = lastGroup?.at(-1);
    if (lastGroup && lastItem && Math.abs(lastItem.x - item.x) <= 8) {
      lastGroup.push(item);
    } else {
      headerGroups.push([item]);
    }
  }
  const headerColumns = headerGroups
    .map((group) => ({
      key: getHeaderField(group.slice().sort((a, b) => b.y - a.y).map((item) => item.text).join(" ")),
      x: group.reduce((total, item) => total + item.x, 0) / group.length,
    }))
    .sort((a, b) => a.x - b.x);
  if (headerColumns.length <= 1) return [];

  const records: ParsedPdfRecord[] = [];
  let currentRecord: ParsedPdfRecord | undefined;
  for (const row of rows) {
    if (firstDataRow ? row.y > firstDataRow.y + 3 : row.y >= tableHeader.y) continue;
    const record: ParsedPdfRecord = {};
    for (const item of row.items) {
      const columnIndex = headerColumns.reduce(
        (closestIndex, column, index) =>
          Math.abs(column.x - item.x) <
          Math.abs((headerColumns[closestIndex]?.x ?? Infinity) - item.x)
            ? index
            : closestIndex,
        0,
      );
      const column = headerColumns[columnIndex];
      if (!column?.key) continue;
      record[column.key] = [record[column.key], item.text].filter(Boolean).join(" ");
    }

    const rowText = row.items
      .slice()
      .sort((a, b) => a.x - b.x)
      .map((item) => item.text)
      .join(" ");
    const date = extractDateFromText(rowText);
    if (date) {
      if (currentRecord) records.push(currentRecord);
      currentRecord = { ...record, date };
      continue;
    }

    if (currentRecord) {
      for (const field of ["member", "group", "description"] as const) {
        const continuation = record[field]?.trim();
        if (continuation) {
          currentRecord[field] = [currentRecord[field], continuation].filter(Boolean).join(" ");
        }
      }
    }
  }
  if (currentRecord) records.push(currentRecord);
  return records;
}

function parsePositionBasedRows(rows: PdfRow[]): ParsedPdfRecord[] {
  const records: ParsedPdfRecord[] = [];
  for (const row of rows) {
    const values = [...row.items].sort((a, b) => a.x - b.x);
    const idItem = values.find((item) => /^SAV-\d+$/i.test(item.text));
    if (idItem) {
      const getValue = (min: number, max: number) =>
        values
          .filter((item) => item.x >= min && item.x < max)
          .map((item) => item.text)
          .join(" ")
          .trim();
      records.push({
        id: idItem.text,
        date:
          extractDateFromText(values.map((item) => item.text).join(" ")) ||
          getValue(60, 130)
            .replace(/\bSAV-\d+\b/gi, "")
            .trim(),
        member: getValue(130, 210),
        group: getValue(210, 280),
        newMember: getValue(280, 350),
        description: getValue(350, 450),
        fine: getValue(450, 500),
        finePaid: getValue(500, 550),
        payment: getValue(550, 620),
        interest: getValue(620, 700),
      });
    } else if (records.length > 0) {
      const last = records[records.length - 1];
      if (!last) continue;
      for (const item of values) {
        if (item.x >= 130 && item.x < 210) last.member = `${last.member ?? ""} ${item.text}`.trim();
        else if (item.x >= 350 && item.x < 450)
          last.description = `${last.description ?? ""} ${item.text}`.trim();
        else if (item.x >= 210 && item.x < 280)
          last.group = `${last.group ?? ""} ${item.text}`.trim();
      }
    }
  }
  return records;
}

/** Extract records from a text-based PDF using header positions or legacy Savings column positions. */
export async function parsePdfFile(file: File): Promise<ParsedPdfRecord[]> {
  const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  const records: ParsedPdfRecord[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const items: PdfTextItem[] = content.items
      .filter(
        (item): item is typeof item & { str: string; transform: number[] } =>
          "str" in item &&
          "transform" in item &&
          typeof item.str === "string" &&
          Array.isArray(item.transform) &&
          item.str.trim() !== "",
      )
      .map((item) => ({ text: item.str.trim(), x: item.transform[4], y: item.transform[5] }));

    const rows = groupItemsIntoRows(items);
    const tableHeader = rows.find((row) => {
      const text = normalize(row.items.map((item) => item.text).join(" "));
      return (
        text.includes("date") &&
        (text.includes("member") || text.includes("name") || text.includes("borrower"))
      );
    });
    const pageRecords = tableHeader
      ? parseHeaderBasedRows(rows, tableHeader)
      : parsePositionBasedRows(rows);
    records.push(...pageRecords);
  }

  return records;
}
