import assert from "node:assert/strict";
import { once } from "node:events";
import { PassThrough, Readable } from "node:stream";
import { describe, it } from "node:test";
import ExcelJS from "exceljs";
import { exportRevenueExcel } from "../lib/excel-report";

describe("Excel reports", () => {
  it("generates a readable revenue report", async () => {
    const data = await exportRevenueExcel({
      dateRange: { start: new Date("2025-01-01"), end: new Date("2025-12-31") },
      totalIncome: 10000,
      totalExpenses: 1000,
      netProfit: 9000,
    });
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(Uint8Array.from(data).buffer);
    assert.equal(workbook.getWorksheet("Revenue Report")?.getCell("A1").value, "VELTRIX Revenue Report");
  });

  it("round-trips a streaming workbook", async () => {
    const stream = new PassThrough();
    const chunks: Buffer[] = [];
    stream.on("data", (chunk: Buffer) => chunks.push(chunk));
    const writer = new ExcelJS.stream.xlsx.WorkbookWriter({ stream, useSharedStrings: true });
    writer.addWorksheet("Report").addRow(["Example", 42]).commit();
    await writer.commit();
    if (!stream.readableEnded) await once(stream, "end");

    const reader = new ExcelJS.stream.xlsx.WorkbookReader(Readable.from([Buffer.concat(chunks)]), {});
    const rows: ExcelJS.CellValue[][] = [];
    for await (const worksheet of reader) {
      for await (const row of worksheet) {
        rows.push([row.getCell(1).value, row.getCell(2).value]);
      }
    }
    assert.deepEqual(rows, [["Example", 42]]);
  });
});
