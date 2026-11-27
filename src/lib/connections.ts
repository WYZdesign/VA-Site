import { query } from "./db";
import { encryptSecret, decryptSecret } from "./crypto";
import type { Connection } from "./types";

export type ConnectionConfig = Record<string, string>;

export async function getConnection(provider: string): Promise<{ status: string; config: ConnectionConfig } | null> {
  const rows = await query<{ status: string; config: unknown }>(
    "select status, config from connections where provider = $1",
    [provider]
  );
  if (!rows[0]) return null;
  const raw = rows[0].config as Record<string, string>;
  if (!raw.__enc) return { status: rows[0].status, config: {} };
  try {
    const dec = decryptSecret(raw.__enc);
    return { status: rows[0].status, config: JSON.parse(dec) };
  } catch {
    return { status: "error", config: {} };
  }
}

export async function listConnections(): Promise<Connection[]> {
  return query<Connection>("select * from connections order by created_at desc");
}

export async function upsertConnection(
  provider: string,
  label: string,
  config: Record<string, string>,
  userId: string
): Promise<void> {
  const enc = encryptSecret(JSON.stringify(config));
  await query(
    `insert into connections (provider, label, config, status, connected_by)
     values ($1, $2, jsonb_build_object('__enc', $3::text), 'connected', $4)
     on conflict (provider) do update set
       label = excluded.label,
       config = jsonb_build_object('__enc', $3::text),
       status = 'connected',
       connected_by = $4,
       updated_at = now()`,
    [provider, label, enc, userId]
  );
}

export async function deleteConnection(provider: string): Promise<void> {
  await query("delete from connections where provider = $1", [provider]);
}

export function decryptConnectionConfig(rawConfig: unknown): Record<string, string> {
  if (!rawConfig || typeof rawConfig !== "object") return {};
  const obj = rawConfig as Record<string, string>;
  if (!obj.__enc) return {};
  try {
    return JSON.parse(decryptSecret(obj.__enc));
  } catch {
    return {};
  }
}