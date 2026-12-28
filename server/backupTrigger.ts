import { timingSafeEqual } from "node:crypto";
import type { Request } from "express";

/**
 * Programación externa (por ejemplo GitHub Actions apuntando a Render):
 * el header X-Backup-Secret debe coincidir con BACKUP_TRIGGER_SECRET.
 */
export function isBackupTriggerRequest(req: Pick<Request, "header">, expected = process.env.BACKUP_TRIGGER_SECRET ?? "") {
  const provided = req.header("x-backup-secret") ?? "";
  if (!expected || !provided || provided.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(provided), Buffer.from(expected));
}
