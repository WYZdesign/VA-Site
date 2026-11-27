import { NextResponse } from "next/server";
import { getCurrentUser, isPrivileged } from "@/lib/auth";
import { isDbConfigured } from "@/lib/db";
import { upsertConnection, listConnections } from "@/lib/connections";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  if (!isPrivileged(user)) {
    return NextResponse.json({ ok: false, error: "Not authorized" }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, connections: [] });
  }
  const connections = await listConnections();
  return NextResponse.json({ ok: true, connections });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!isPrivileged(user)) {
    return NextResponse.json({ ok: false, error: "Not authorized" }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, error: "DB not configured" }, { status: 503 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const provider = form.get("provider");
  if (typeof provider !== "string" || !provider) {
    return NextResponse.json({ ok: false, error: "Missing provider" }, { status: 400 });
  }

  const labelRaw = form.get("label");
  const label = typeof labelRaw === "string" ? labelRaw : "";

  const config: Record<string, string> = Object.fromEntries(
    Array.from(form.entries())
      .filter(([, value]) => typeof value === "string")
      .map(([key, value]) => [key, value as string])
  );

  await upsertConnection(provider, label || provider, config, user!.id);
  return NextResponse.json({ ok: true });
}