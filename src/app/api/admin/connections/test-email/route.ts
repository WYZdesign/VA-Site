import { NextResponse } from "next/server";
import { getCurrentUser, isPrivileged } from "@/lib/auth";
import { sendTestEmail } from "@/lib/mail";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || !isPrivileged(user)) {
    return NextResponse.json({ ok: false, error: "Not authorized" }, { status: 401 });
  }

  let body: { provider: string; email: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const { provider, email } = body;
  if (!provider || !email) {
    return NextResponse.json({ ok: false, error: "Missing provider or email" }, { status: 400 });
  }

  // Verify connection exists
  const { getConnection } = await import("@/lib/connections");
  const conn = await getConnection(provider);
  if (!conn || conn.status !== "connected") {
    return NextResponse.json({ ok: false, error: "Connection not configured" }, { status: 400 });
  }

  const { sendTestEmail } = await import("@/lib/mail");
  const result = await sendTestEmail(email, user.name);

  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}