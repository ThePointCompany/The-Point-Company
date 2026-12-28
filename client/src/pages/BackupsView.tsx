import { CloudUpload, Download, FileSpreadsheet, Github, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

const dateLabel = (value: string) =>
  new Date(`${value.slice(0, 10)}T12:00:00Z`).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

function downloadFromUrl(url: string) {
  const link = document.createElement("a");
  link.href = url;
  link.rel = "noopener";
  link.download = "";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export default function BackupsView() {
  const utils = trpc.useUtils();
  const status = trpc.backup.status.useQuery();
  const runNow = trpc.backup.runNow.useMutation({
    onSuccess: result => {
      if (result.github.error) toast.error(`Respaldo guardado, pero GitHub falló: ${result.github.error}`);
      else if (result.github.paths.length) toast.success(`Respaldo del ${result.backupDate} subido a GitHub (${result.rowCount} registros)`);
      else toast.success(`Respaldo del ${result.backupDate} generado (${result.rowCount} registros)`);
      utils.backup.status.invalidate();
    },
    onError: error => toast.error(error.message || "No se pudo generar el respaldo"),
  });
  const download = trpc.backup.download.useMutation({
    onSuccess: result => downloadFromUrl(result.url),
    onError: error => toast.error(error.message || "No se pudo descargar el respaldo"),
  });

  const items = status.data?.items ?? [];
  const last = items[0];

  return (
    <>
      <div className="finance-cards">
        <div className="finance-stat">
          <span>Último respaldo</span>
          <strong>{last ? dateLabel(last.backupDate) : "Sin respaldos"}</strong>
          <small>{last ? `${last.rowCount} registros · ${last.status === "completed" ? "completo" : "con error"}` : "Todavía no se generó ningún respaldo"}</small>
        </div>
        <div className="finance-stat">
          <span>Destino en GitHub</span>
          <strong>{status.data?.githubConfigured ? "Conectado" : "Sin conectar"}</strong>
          <small>
            {status.data?.githubConfigured
              ? status.data.githubRepo
              : "Falta guardar el token de GitHub en los secretos del proyecto"}
          </small>
        </div>
      </div>

      <section className="panel action-panel" style={{ minHeight: 0, padding: 20, marginBottom: 15 }}>
        <div className="section-header">
          <div>
            <span className="eyebrow">respaldo diario · 23:59 hora Argentina</span>
            <h3>Excel de cada día en tu repositorio</h3>
          </div>
        </div>
        <p className="muted" style={{ fontSize: 12, lineHeight: 1.6, margin: "10px 0 16px" }}>
          Cada noche el sistema arma un Excel con productos, ventas, clientes, gastos, préstamos y cuentas por cobrar, y lo guarda como{" "}
          <code>pointdesk-AAAA-MM-DD.xlsx</code> junto a su copia JSON y el SHA-256 en{" "}
          <code>{status.data?.githubRepo ?? "ThePointCompany/ThePointCompany-backups"}</code>. Se conservan los últimos{" "}
          {status.data?.retentionDays ?? 180} días.
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="button primary" disabled={runNow.isPending} onClick={() => runNow.mutate()}>
            <CloudUpload size={16} /> {runNow.isPending ? "Generando…" : "Generar respaldo ahora"}
          </button>
          {status.data?.githubFolderUrl && (
            <a className="button secondary" href={status.data.githubFolderUrl} target="_blank" rel="noreferrer">
              <Github size={16} /> Ver carpeta en GitHub
            </a>
          )}
        </div>
      </section>

      <section className="panel table-panel">
        <div className="section-header">
          <div>
            <span className="eyebrow">historial</span>
            <h3>Respaldos guardados</h3>
          </div>
        </div>
        {status.isLoading ? (
          <div className="empty-state">Cargando respaldos…</div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <FileSpreadsheet size={22} />
            <p>Cuando se genere el primer respaldo vas a verlo acá.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Registros</th>
                  <th>Estado</th>
                  <th>Integridad</th>
                  <th>Archivos</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id}>
                    <td>
                      <strong>{dateLabel(item.backupDate)}</strong>
                      <small>pointdesk-{item.backupDate}</small>
                    </td>
                    <td>{item.rowCount.toLocaleString("es-AR")}</td>
                    <td>
                      <span className={`status-tag ${item.status === "completed" ? "ok" : "danger"}`}>
                        {item.status === "completed" ? "Completo" : "Con error"}
                      </span>
                      {item.error && <small title={item.error}>{item.error.slice(0, 60)}</small>}
                    </td>
                    <td>
                      <span className="soft-tag" title={item.checksum}>
                        <ShieldCheck size={12} /> SHA-256
                      </span>
                    </td>
                    <td>
                      <div className="row-actions" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button
                          className="button secondary"
                          disabled={download.isPending}
                          onClick={() => download.mutate({ kind: "xlsx", backupDate: item.backupDate })}
                        >
                          <Download size={14} /> Excel
                        </button>
                        <button
                          className="button secondary"
                          disabled={download.isPending}
                          onClick={() => download.mutate({ kind: "json", backupDate: item.backupDate })}
                        >
                          <Download size={14} /> JSON
                        </button>
                        {item.githubUrl && (
                          <a className="button secondary" href={item.githubUrl} target="_blank" rel="noreferrer">
                            <Github size={14} /> GitHub
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
