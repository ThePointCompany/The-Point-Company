#!/usr/bin/env sh
set -eu

# Migrations are idempotent. Running them on startup keeps a fresh external
# deployment consistent after every approved schema change.
if [ -z "${DATABASE_URL:-}" ]; then
  echo "[Startup] ERROR: DATABASE_URL no está configurada."
  exit 1
fi
echo "[Startup] Verificando conexión PostgreSQL..."
if ! node --input-type=module -e 'import pg from "pg"; const c = new pg.Client({ connectionString: process.env.DATABASE_URL }); try { await c.connect(); const r = await c.query("select current_database() as database"); console.log(`[Startup] PostgreSQL conectado: ${r.rows[0].database}`); } catch (error) { console.error("[Startup] ERROR de conexión PostgreSQL:", error); process.exitCode = 1; } finally { await c.end().catch(() => {}); }'; then
  exit 1
fi
echo "[Startup] Aplicando migraciones PostgreSQL..."
if ! pnpm db:migrate; then
  echo "[Startup] ERROR: falló la migración PostgreSQL. Revisá las líneas inmediatamente anteriores de este deploy."
  exit 1
fi
exec node dist/index.js
