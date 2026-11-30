import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  await requireAdmin();
  const rows = await query<{
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    role: string;
    instruments: string | null;
    genres: string | null;
    bio: string | null;
    avatar_url: string | null;
    active: boolean;
    created_at: string;
  }>(
    "select id, name, email, phone, role, instruments, genres, bio, avatar_url, active, created_at from roster order by name asc"
  );

  const escape = (v: string | null | undefined | boolean) =>
    v !== null && v !== undefined ? '"' + String(v).replace(/"/g, '""') + '"' : "";
  const header = "ID,Name,Email,Phone,Role,Instruments,Genres,Bio,Avatar URL,Active,Joined\n";
  const body = rows
    .map(
      (r) =>
        `${escape(r.id)},${escape(r.name)},${escape(r.email)},${escape(r.phone)},${escape(r.role)},${escape(r.instruments)},${escape(r.genres)},${escape(r.bio)},${escape(r.avatar_url)},${escape(r.active)},${escape(r.created_at)}`
    )
    .join("\n");
  const csv = header + body;

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="roster.csv"',
    },
  });
}