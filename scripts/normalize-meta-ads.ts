import "dotenv/config";
import pg from "pg";

const { Client } = pg;
// Registros manuales solicitados: 28/10 y del 16/11 al 20/11 de 2026.
const ids = [660001, 660002, 660003, 660004, 660005, 660006];
const dryRun = process.argv.includes("--dry-run");
const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const placeholders = ids.map((_, index) => `$${index + 1}`).join(",");
  const rows = (await client.query(`SELECT id, "expenseDate", amount, category, type, description FROM expenses WHERE id IN (${placeholders}) ORDER BY id`, ids)).rows;
  console.table(rows);
  if (rows.length !== ids.length) throw new Error(`Se esperaban ${ids.length} registros y se encontraron ${rows.length}`);
  if (!dryRun) {
    await client.query(`UPDATE expenses SET category='Publicidad', type='Meta Ads', description='Publicidad' WHERE id IN (${placeholders})`, ids);
    const verified = (await client.query(`SELECT id, category, type, description FROM expenses WHERE id IN (${placeholders}) ORDER BY id`, ids)).rows;
    console.table(verified);
    if (verified.some(row => row.category !== "Publicidad" || row.type !== "Meta Ads" || row.description !== "Publicidad")) throw new Error("La verificación de normalización falló");
    console.log("Normalización aplicada de forma idempotente; no se duplicaron ni eliminaron registros.");
  } else console.log("DRY RUN: no se modificó la base de datos.");
} finally { await client.end(); }
