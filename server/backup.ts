import { createHash } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import {
  adCampaigns,
  backupSchedules,
  backupSnapshots,
  customers,
  expenses,
  editorProposals,
  loans,
  metaAdInsights,
  objectives,
  products,
  productFlavors,
  receivables,
  saleItems,
  sales,
  stockMovements,
} from "../drizzle/schema";
import { buildBackupWorkbook } from "./excelBackup";
import { githubBackupConfigured, githubBackupUrl, pushBackupToGithub } from "./githubBackup";
import { getDb } from "./db";
import { storageGetSignedUrl, storagePut } from "./storage";
import { ENV } from "./_core/env";

const BACKUP_SCHEDULE_ID = 1;
const ARGENTINA_TIME_ZONE = "America/Argentina/Buenos_Aires";
/** Cron diario 23:59 hora Argentina (02:59 UTC). */
export const BACKUP_CRON_UTC = "0 59 2 * * *";

export function dateKeyInArgentina(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: ARGENTINA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

async function tableRows(db: Awaited<ReturnType<typeof getDb>>, table: any) {
  if (!db) return [];
  return db.select().from(table);
}

export async function isAuthorizedBackupTask(taskUid: string | undefined) {
  if (!taskUid) return false;
  const db = await getDb();
  if (!db) return false;
  const rows = await db
    .select({ taskUid: backupSchedules.taskUid })
    .from(backupSchedules)
    .where(and(
      eq(backupSchedules.id, BACKUP_SCHEDULE_ID),
      eq(backupSchedules.taskUid, taskUid),
      eq(backupSchedules.enabled, true),
    ))
    .limit(1);
  return rows.length > 0;
}

export async function saveBackupSchedule(taskUid: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(backupSchedules).values({
    id: BACKUP_SCHEDULE_ID,
    taskUid,
    name: "Backup diario The Point Company",
    cronExpression: "0 59 23 * * *",
    timezone: ARGENTINA_TIME_ZONE,
    enabled: true,
  }).onConflictDoUpdate({
    target: backupSchedules.id,
    set: { taskUid, enabled: true, updatedAt: new Date() },
  }).returning({ id: backupSchedules.id });
}

async function collectTables() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const [
    productRows,
    flavorRows,
    saleRows,
    saleItemRows,
    customerRows,
    expenseRows,
    loanRows,
    receivableRows,
    adRows,
    metaRows,
    objectiveRows,
    stockMovementRows,
    proposalRows,
  ] = await Promise.all([
    tableRows(db, products),
    tableRows(db, productFlavors),
    tableRows(db, sales),
    tableRows(db, saleItems),
    tableRows(db, customers),
    tableRows(db, expenses),
    tableRows(db, loans),
    tableRows(db, receivables),
    tableRows(db, adCampaigns),
    tableRows(db, metaAdInsights),
    tableRows(db, objectives),
    tableRows(db, stockMovements),
    tableRows(db, editorProposals),
  ]);
  return {
    products: productRows,
    product_flavors: flavorRows,
    sales: saleRows,
    sale_items: saleItemRows,
    customers: customerRows,
    expenses: expenseRows,
    loans: loanRows,
    receivables: receivableRows,
    ad_campaigns: adRows,
    meta_ad_insights: metaRows,
    objectives: objectiveRows,
    stock_movements: stockMovementRows,
    editor_proposals: proposalRows,
  } as Record<string, Array<Record<string, unknown>>>;
}

export type BackupResult = {
  backupDate: string;
  checksum: string;
  rowCount: number;
  xlsxKey: string;
  jsonKey: string;
  github: { configured: boolean; paths: string[]; error?: string };
};

/**
 * Genera el respaldo del día: JSON, Excel (.xlsx) y sus SHA-256.
 * Guarda una copia privada en el almacenamiento del proyecto y la sube al repositorio de GitHub.
 * En `backup_snapshots`, `storageKey` guarda la clave del Excel y `storageUrl` la del JSON.
 */
export async function createDailyBackup(taskUid?: string): Promise<BackupResult> {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const backupDate = dateKeyInArgentina();
  const generatedAt = new Date().toISOString();
  const tables = await collectTables();
  const snapshot = { schemaVersion: 1, backupDate, generatedAt, tables };
  const jsonBody = JSON.stringify(snapshot);
  const checksum = createHash("sha256").update(jsonBody).digest("hex");
  const rowCount = Object.values(tables).reduce((total, rows) => total + rows.length, 0);

  const xlsx = await buildBackupWorkbook({
    exportedAt: generatedAt,
    backupDate,
    tables,
    jsonChecksum: checksum,
  });
  const xlsxChecksum = createHash("sha256").update(xlsx).digest("hex");

  const base = `pointdesk-${backupDate}`;
  // La copia en el almacenamiento de Manus es opcional: en otro servidor el respaldo
  // queda solo en el repositorio de GitHub.
  let storedXlsx = { key: "" };
  let storedJson = { key: "" };
  if (ENV.forgeApiUrl && ENV.forgeApiKey) {
    try {
      [storedXlsx, storedJson] = await Promise.all([
        storagePut(`private/backups/${base}.xlsx`, xlsx, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"),
        storagePut(`private/backups/${base}.json`, jsonBody, "application/json"),
      ]);
    } catch (storageError) {
      console.warn("[Backup] storage copy skipped", storageError instanceof Error ? storageError.message : storageError);
    }
  }

  const github: BackupResult["github"] = { configured: githubBackupConfigured(), paths: [] };
  let status: "completed" | "failed" = "completed";
  let error: string | null = null;
  if (githubBackupConfigured()) {
    try {
      const pushed = await pushBackupToGithub(backupDate, [
        { name: `${base}.xlsx`, content: xlsx },
        { name: `${base}.xlsx.sha256`, content: `${xlsxChecksum}  ${base}.xlsx\n` },
        { name: `${base}.json`, content: jsonBody },
        { name: `${base}.json.sha256`, content: `${checksum}  ${base}.json\n` },
      ]);
      github.paths = pushed.uploaded.map(path => githubBackupUrl(path));
    } catch (pushError) {
      status = "failed";
      error = pushError instanceof Error ? pushError.message : "GitHub backup failed";
      github.error = error;
      console.error("[Backup] GitHub upload failed", error);
    }
  }

  await db.insert(backupSnapshots).values({
    backupDate,
    storageKey: storedXlsx.key,
    storageUrl: storedJson.key,
    checksum,
    rowCount,
    status,
    error,
  }).onConflictDoUpdate({
    target: backupSnapshots.backupDate,
    set: {
      storageKey: storedXlsx.key,
      storageUrl: storedJson.key,
      checksum,
      rowCount,
      status,
      error,
      createdAt: new Date(),
    },
  }).returning({ id: backupSnapshots.id });
  if (taskUid) {
    await db.update(backupSchedules).set({ lastRunAt: new Date() }).where(eq(backupSchedules.taskUid, taskUid));
  }
  return { backupDate, checksum, rowCount, xlsxKey: storedXlsx.key, jsonKey: storedJson.key, github };
}

export async function listBackups() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(backupSnapshots).orderBy(sql`${backupSnapshots.backupDate} desc`).limit(60);
}

export async function backupDownloadUrl(kind: "xlsx" | "json", backupDate: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const rows = await db
    .select()
    .from(backupSnapshots)
    .where(eq(backupSnapshots.backupDate, backupDate))
    .limit(1);
  const row = rows[0];
  if (!row) throw new Error("Respaldo no encontrado");
  const key = kind === "xlsx" ? row.storageKey : row.storageUrl;
  if (!key) throw new Error("Este respaldo está solo en GitHub; abrí el enlace de GitHub");
  return { url: await storageGetSignedUrl(key), checksum: row.checksum, file: `pointdesk-${backupDate}.${kind}` };
}
