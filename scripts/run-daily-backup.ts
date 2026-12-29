import "dotenv/config";
import { createDailyBackup } from "../server/backup";

const result = await createDailyBackup();

if (!result.github.configured || result.github.paths.length === 0) {
  throw new Error(
    result.github.error ??
      "El respaldo no se subió a GitHub: falta GITHUB_BACKUP_TOKEN o el repositorio no está configurado.",
  );
}

console.log(JSON.stringify({
  ok: true,
  backupDate: result.backupDate,
  rowCount: result.rowCount,
  files: result.github.paths,
}, null, 2));
