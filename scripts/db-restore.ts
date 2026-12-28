import "dotenv/config";
import pg from "pg";
import { readFile } from "node:fs/promises";

const { Client } = pg;
const file = process.argv[2];
const confirm = process.argv.includes("--confirm");
if (!file || !confirm) throw new Error("Uso: pnpm tsx scripts/db-restore.ts <archivo.json> --confirm");
const payload = JSON.parse(await readFile(file, "utf8"));
const client = new Client({ connectionString: process.env.DATABASE_URL });
const order = ["users", "products", "product_flavors", "customers", "sales", "sale_items", "stock_movements", "expenses", "loans", "receivables", "ad_campaigns", "meta_ad_insights", "objectives", "backup_snapshots", "backup_schedules", "editor_proposals"];
await client.connect();
try {
  await client.query("BEGIN");
  for (const table of [...order].reverse()) await client.query(`DELETE FROM "${table}"`);
  for (const table of order) {
    const rows = payload.tables?.[table] || [];
    for (const row of rows) {
      const keys = Object.keys(row);
      if (!keys.length) continue;
      const columns = keys.map(key => `"${key.replaceAll('"', '""')}"`).join(",");
      const placeholders = keys.map((_: string, index: number) => `$${index + 1}`).join(",");
      await client.query(`INSERT INTO "${table}" (${columns}) VALUES (${placeholders})`, keys.map(key => row[key]));
    }
  }
  await client.query("COMMIT");
  console.log(`Restauración completada desde ${file}`);
} catch (error) { await client.query("ROLLBACK"); throw error; } finally { await client.end(); }
