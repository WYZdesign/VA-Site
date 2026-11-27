import { NextResponse } from "next/server";
import { getCurrentUser, isPrivileged } from "@/lib/auth";
import { deleteConnection } from "@/lib/connections";

export const runtime = "nodejs";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!isPrivileged(user)) {
    return NextResponse.json({ ok: false, error: "Not authorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ ok: false, error: "Invalid id" }, { status: 400 });
  }

  await deleteConnection(id);
  return NextResponse.json({ ok: true });
}