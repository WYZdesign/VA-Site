import { query } from "@/lib/db";
import { requirePrivileged } from "@/lib/auth";
import { ConnectionsManager } from "@/components/admin/ConnectionsManager";
import { PROVIDERS } from "@/lib/providers";

export const dynamic = "force-dynamic";

export default async function AdminConnectionsPage() {
  await requirePrivileged();

  let rows: { provider: string; status: string; label: string }[] = [];
  try {
    rows = await query<{ provider: string; status: string; label: string }>(
      "select provider, status, label from connections order by created_at desc"
    );
  } catch {
    rows = [];
  }

  const connections: Record<string, { status: string; label: string }> = {};
  for (const r of rows) {
    connections[r.provider] = { status: r.status, label: r.label };
  }

  // Ensure all providers have an entry
  for (const p of PROVIDERS) {
    if (!connections[p.id]) connections[p.id] = { status: "not_connected", label: "" };
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Connections</span>
          <h1 className="h2 mt-3">Integrations.</h1>
          <p className="mt-2 text-sm muted">
            Connect external services. Secrets are encrypted and never leave the server.
          </p>
        </div>
      </div>
      <ConnectionsManager initialConnections={connections} />
    </div>
  );
}