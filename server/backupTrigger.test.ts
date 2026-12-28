import { describe, expect, it } from "vitest";
import { isBackupTriggerRequest } from "./backupTrigger";

const req = (secret?: string) => ({ header: (name: string) => (name === "x-backup-secret" ? secret : undefined) });

describe("isBackupTriggerRequest", () => {
  it("acepta solo el secreto exacto", () => {
    expect(isBackupTriggerRequest(req("clave-larga-123"), "clave-larga-123")).toBe(true);
    expect(isBackupTriggerRequest(req("clave-larga-124"), "clave-larga-123")).toBe(false);
    expect(isBackupTriggerRequest(req("clave"), "clave-larga-123")).toBe(false);
    expect(isBackupTriggerRequest(req(undefined), "clave-larga-123")).toBe(false);
  });

  it("rechaza todo si el servidor no tiene secreto configurado", () => {
    expect(isBackupTriggerRequest(req(""), "")).toBe(false);
    expect(isBackupTriggerRequest(req("x"), "")).toBe(false);
  });
});
