import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  await requireAdmin();
  const rows = await query<{
    id: string;
    email: string;
    name: string | null;
    source: string | null;
    created_at: string;
  }>("select id, email, name, source, created_at from subscribers order by created_at desc");

  const escape = (v: string | null | undefined) =>
    v ? '"' + v.replace(/"/g, '""') + '"' : "";
  const header = "ID,Email,Name,Source,Joined\n";
  const body = rows
    .map((r) => `${escape(r.id)},${escape(r.email)},${escape(r.name)},${escape(r.source)},${escape(r.created_at)}`)
    .join("\n");
  const csv = header + body;

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="subscribers.csv"',
    },
  });
}