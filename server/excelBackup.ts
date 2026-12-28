import ExcelJS from "exceljs";

export type BackupTableRows = Record<string, Array<Record<string, unknown>>>;

const SHEET_TITLES: Record<string, string> = {
  products: "Productos",
  product_flavors: "Variantes",
  customers: "Clientes",
  sales: "Ventas",
  sale_items: "Detalle de ventas",
  stock_movements: "Movimientos de stock",
  expenses: "Gastos",
  loans: "Prestamos y deudas",
  receivables: "Cuentas por cobrar",
  ad_campaigns: "Campanas Ads",
  meta_ad_insights: "Meta Ads insights",
  objectives: "Objetivos",
  backup_snapshots: "Respaldos",
  backup_schedules: "Programacion respaldos",
  editor_proposals: "Propuestas del editor",
};

const SHEET_ORDER = Object.keys(SHEET_TITLES);

function sheetName(table: string) {
  const title = SHEET_TITLES[table] ?? table;
  return title.slice(0, 31);
}

function cellValue(value: unknown): string | number | boolean | null {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (typeof value === "bigint") return value.toString();
  if (Buffer.isBuffer(value)) return value.toString("hex");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function columnKeys(rows: Array<Record<string, unknown>>) {
  const seen = new Set<string>();
  for (const row of rows) {
    for (const key of Object.keys(row)) seen.add(key);
  }
  return Array.from(seen);
}

export type BackupWorkbookInput = {
  exportedAt: string;
  backupDate: string;
  tables: BackupTableRows;
  jsonChecksum: string;
};

export async function buildBackupWorkbook(input: BackupWorkbookInput): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "The Point Company";
  workbook.created = new Date(input.exportedAt);
  workbook.title = `Respaldo The Point Company ${input.backupDate}`;

  const ordered = [
    ...SHEET_ORDER.filter(table => table in input.tables),
    ...Object.keys(input.tables).filter(table => !SHEET_ORDER.includes(table)),
  ];
  const totalRows = ordered.reduce((sum, table) => sum + input.tables[table].length, 0);

  const summary = workbook.addWorksheet("Inicio");
  summary.columns = [{ width: 34 }, { width: 70 }];
  summary.addRow(["Respaldo de The Point Company", "Valor"]).font = { bold: true };
  summary.addRow(["Fecha del respaldo", input.backupDate]);
  summary.addRow(["Exportado (UTC)", input.exportedAt]);
  summary.addRow(["Tablas de la aplicacion", ordered.length]);
  summary.addRow(["Registros totales", totalRows]);
  summary.addRow(["SHA-256 del JSON", input.jsonChecksum]);
  summary.addRow(["Datos sensibles", "Incluye informacion comercial y personal; conservar con acceso restringido"]);
  summary.addRow([]);
  summary.addRow(["Tabla", "Registros"]).font = { bold: true };
  for (const table of ordered) {
    summary.addRow([table, input.tables[table].length]);
  }

  for (const table of ordered) {
    const rows = input.tables[table];
    const sheet = workbook.addWorksheet(sheetName(table));
    if (rows.length === 0) {
      sheet.addRow(["Sin registros en el momento del respaldo"]);
      continue;
    }
    const keys = columnKeys(rows);
    sheet.columns = keys.map(key => ({
      header: key,
      key,
      width: Math.min(48, Math.max(10, key.length + 4)),
    }));
    sheet.getRow(1).font = { bold: true };
    for (const row of rows) {
      sheet.addRow(Object.fromEntries(keys.map(key => [key, cellValue(row[key])])));
    }
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer as ArrayBuffer);
}
