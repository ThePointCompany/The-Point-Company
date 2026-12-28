import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { buildBackupWorkbook } from "./excelBackup";

describe("buildBackupWorkbook", () => {
  it("creates one sheet per table with a summary and marks empty tables", async () => {
    const buffer = await buildBackupWorkbook({
      exportedAt: "2026-12-28T14:28:08.581Z",
      backupDate: "2026-12-28",
      jsonChecksum: "abc123",
      tables: {
        products: [{ id: 1, name: "Decants 5ml (5ml)", cost: "0.41", active: 1, notes: null, updatedAt: new Date("2026-12-23T18:05:17.000Z") }],
        customers: [],
        sale_items: [{ id: 1, saleId: 1, quantity: 2, total: "25.68" }, { id: 2, saleId: 1, quantity: 1 }],
      },
    });

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer as unknown as ArrayBuffer);
    expect(workbook.worksheets.map(sheet => sheet.name)).toEqual([
      "Inicio",
      "Productos",
      "Clientes",
      "Detalle de ventas",
    ]);

    const summary = workbook.getWorksheet("Inicio")!;
    const values = summary.getColumn(2).values.filter(value => value !== undefined);
    expect(values).toContain(2);

    const products = workbook.getWorksheet("Productos")!;
    expect(products.getRow(1).values).toEqual([undefined, "id", "name", "cost", "active", "notes", "updatedAt"]);
    expect(products.getRow(2).getCell(6).value).toBe("2026-12-23T18:05:17.000Z");
    expect(products.getRow(2).getCell(5).value).toBeNull();

    const items = workbook.getWorksheet("Detalle de ventas")!;
    expect(items.getRow(3).values).toEqual([undefined, 2, 1, 1]);

    const customers = workbook.getWorksheet("Clientes")!;
    expect(customers.getRow(1).getCell(1).value).toBe("Sin registros en el momento del respaldo");
  });
});
