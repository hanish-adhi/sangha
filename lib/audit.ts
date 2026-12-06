import { createHash } from "crypto";
import type { AuditEntry } from "./types";
export const GENESIS = "0".repeat(64);
export function hashEntry(prevHash: string, payload: object) {
  return createHash("sha256").update(prevHash + JSON.stringify(payload)).digest("hex");
}
export function appendAudit(chain: AuditEntry[], e: Omit<AuditEntry, "seq" | "prevHash" | "hash" | "at"> & { at?: string }): AuditEntry {
  const prevHash = chain.length ? chain[chain.length - 1].hash : GENESIS;
  const at = e.at ?? new Date().toISOString();
  const body = { coopId: e.coopId, action: e.action, actor: e.actor, payload: e.payload, at };
  const entry: AuditEntry = { seq: chain.length, ...body, prevHash, hash: hashEntry(prevHash, body) };
  chain.push(entry);
  return entry;
}
export function verifyChain(chain: AuditEntry[]): { ok: boolean; brokenAt?: number } {
  let prev = GENESIS;
  for (const e of chain) {
    const body = { coopId: e.coopId, action: e.action, actor: e.actor, payload: e.payload, at: e.at };
    if (e.prevHash !== prev || hashEntry(prev, body) !== e.hash) return { ok: false, brokenAt: e.seq };
    prev = e.hash;
  }
  return { ok: true };
}
