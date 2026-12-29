import { ENV } from "./_core/env";

const API = "https://api.github.com";

export function githubBackupConfigured() {
  return Boolean(ENV.githubBackupToken && ENV.githubBackupRepo);
}

function repoPath() {
  return ENV.githubBackupRepo.split("/").map(encodeURIComponent).join("/");
}

async function github<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API}/repos/${repoPath()}${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${ENV.githubBackupToken}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "pointdesk-backup",
      ...(init.headers ?? {}),
    },
  });
  if (response.status === 404 && init.method !== "PUT") return null as T;
  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`GitHub ${init.method ?? "GET"} ${path} fallo (${response.status}): ${body.slice(0, 200)}`);
  }
  return (await response.json()) as T;
}

type ContentFile = { name: string; sha: string; type: string };

export async function listGithubBackupFiles(folder = ENV.githubBackupFolder) {
  const listing = await github<ContentFile[] | null>(`/contents/${encodeURIComponent(folder)}?ref=${encodeURIComponent(ENV.githubBackupBranch)}`);
  return listing ?? [];
}

async function putFile(path: string, content: Buffer | string, message: string) {
  const existing = await github<{ sha: string } | null>(
    `/contents/${encodeURIComponent(path)}?ref=${encodeURIComponent(ENV.githubBackupBranch)}`,
  );
  await github(`/contents/${encodeURIComponent(path)}`, {
    method: "PUT",
    body: JSON.stringify({
      message,
      content: Buffer.isBuffer(content)
        ? content.toString("base64")
        : Buffer.from(content, "utf8").toString("base64"),
      branch: ENV.githubBackupBranch,
      ...(existing?.sha ? { sha: existing.sha } : {}),
    }),
  });
}

async function deleteFile(path: string, sha: string, message: string) {
  await github(`/contents/${encodeURIComponent(path)}`, {
    method: "DELETE",
    body: JSON.stringify({ message, sha, branch: ENV.githubBackupBranch }),
  });
}

export type GithubBackupFile = { name: string; content: Buffer | string };

/** Sube los archivos del respaldo y aplica retencion por fecha en el nombre (pointdesk-AAAA-MM-DD.*). */
export async function pushBackupToGithub(backupDate: string, files: GithubBackupFile[]) {
  if (!githubBackupConfigured()) throw new Error("GitHub backup token not configured");
  const folder = ENV.githubBackupFolder;
  const message = `backup: ${backupDate}`;
  for (const file of files) {
    await putFile(`${folder}/${file.name}`, file.content, message);
  }

  const keepFrom = new Date(`${backupDate}T00:00:00Z`);
  keepFrom.setUTCDate(keepFrom.getUTCDate() - ENV.githubBackupRetentionDays);
  const keepFromKey = keepFrom.toISOString().slice(0, 10);
  const stale = (await listGithubBackupFiles()).filter(file => {
    const match = file.name.match(/^pointdesk-(\d{4}-\d{2}-\d{2})/);
    return file.type === "file" && match && match[1] < keepFromKey;
  });
  for (const file of stale) {
    await deleteFile(`${folder}/${file.name}`, file.sha, `backup: purgar ${file.name}`);
  }
  return { uploaded: files.map(file => `${folder}/${file.name}`), purged: stale.map(file => file.name) };
}

export function githubBackupUrl(path: string) {
  return `https://github.com/${ENV.githubBackupRepo}/blob/${ENV.githubBackupBranch}/${path}`;
}
