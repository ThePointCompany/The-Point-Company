import { readFile } from "node:fs/promises";
import pg from "pg";

const { Client } = pg;
const inputPath = process.argv[2];
if (!inputPath) throw new Error("Uso: pnpm tsx scripts/import-backup-json.ts /ruta/respaldo.json");
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL es obligatoria");

type Backup = { tables: Record<string, Array<Record<string, unknown>>> };
const backup = JSON.parse(await readFile(inputPath, "utf8")) as Backup;
const allowedTables = new Set([
  "users", "products", "product_flavors", "customers", "sales", "sale_items",
  "stock_movements", "expenses", "loans", "receivables", "ad_campaigns",
  "meta_ad_insights", "objectives", "backup_schedules", "backup_snapshots",
  "editor_proposals",
]);
const booleanColumns = new Set(["active", "costKnown", "fromInventory", "hasDueDate", "enabled"]);
const dateColumns = new Set([
  "saleDate", "expenseDate", "firstPurchase", "lastPurchase", "interestStartDate",
  "startDate", "dueDate", "adDate", "dateStart", "dateStop", "backupDate",
]);

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query("BEGIN");
  const salesCount = await client.query('SELECT count(*)::int AS count FROM "sales"');
  if (Number(salesCount.rows[0]?.count ?? 0) > 0) {
    throw new Error("La tabla sales ya contiene datos; se cancela para evitar duplicados.");
  }

  const order = [
    "users", "products", "product_flavors", "customers", "sales", "sale_items",
    "stock_movements", "expenses", "loans", "receivables", "ad_campaigns",
    "meta_ad_insights", "objectives", "backup_schedules", "backup_snapshots",
    "editor_proposals",
  ];
  let total = 0;
  for (const table of order) {
    if (!allowedTables.has(table)) continue;
    const rows = backup.tables[table] ?? [];
    for (const row of rows) {
      const columns = Object.keys(row);
      if (!columns.length) continue;
      const values = columns.map(column => {
        const value = row[column];
        if (value === null || value === undefined) return null;
        if (booleanColumns.has(column)) return Boolean(Number(value));
        if (dateColumns.has(column)) return String(value).slice(0, 10);
        return value;
      });
      const quotedColumns = columns.map(column => `"${column.replaceAll('"', '""')}"`).join(", ");
      const placeholders = values.map((_, index) => `$${index + 1}`).join(", ");
      try {
        await client.query(`INSERT INTO "${table}" (${quotedColumns}) VALUES (${placeholders})`, values);
      } catch (error: any) {
        const detail = error?.detail ? ` ${error.detail}` : "";
        throw new Error(`Falló la importación en ${table}, registro id=${String(row.id ?? "sin id")}.${detail}`);
      }
      total += 1;
    }
    const serialTables = ["users", "products", "product_flavors", "customers", "sales", "sale_items", "stock_movements", "expenses", "loans", "receivables", "ad_campaigns", "meta_ad_insights", "objectives", "backup_snapshots", "editor_proposals"];
    if (serialTables.includes(table) && rows.length) {
      await client.query(`SELECT setval(pg_get_serial_sequence($1, 'id'), COALESCE((SELECT max(id) FROM "${table}"), 1), true)`, [table]);
    }
  }
  await client.query("COMMIT");
  console.log(`Importación PostgreSQL completa: ${total} registros.`);
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
