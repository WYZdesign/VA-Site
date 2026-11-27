"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, requirePrivileged } from "@/lib/auth";
import { query } from "@/lib/db";
import { buildPerformanceContract } from "@/lib/contracts";

function str(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function createClientAction(form: FormData): Promise<void> {
  await requireAdmin();
  const name = str(form, "name");
  if (!name) return;
  await query(
    `insert into clients (name, email, phone, company, notes)
     values ($1, $2, $3, $4, $5)`,
    [name, str(form, "email") || null, str(form, "phone") || null, str(form, "company") || null, str(form, "notes") || null]
  );
  revalidatePath("/admin/clients");
}

export async function createInvoiceAction(form: FormData): Promise<void> {
  await requireAdmin();
  const number = str(form, "number") || "INV-" + Date.now().toString().slice(-8);
  const amount = Math.round(Number(str(form, "amount") || "0") * 100);
  await query(
    `insert into invoices (number, amount_cents, status, due_date, stripe_payment_link, notes)
     values ($1, $2, $3, $4, $5, $6)`,
    [
      number,
      Number.isFinite(amount) ? amount : 0,
      str(form, "status") || "draft",
      str(form, "due_date") || null,
      str(form, "stripe_payment_link") || null,
      str(form, "notes") || null,
    ]
  );
  revalidatePath("/admin/invoices");
}

export async function createContractAction(form: FormData): Promise<void> {
  await requireAdmin();
  const body =
    str(form, "body") ||
    "Agreement between Vermont Avenue Records and the Client for the performance described in the booking. A 50% deposit secures the date; the balance is due before the event.";
  await query(
    "insert into contracts (title, body, status) values ($1, $2, $3)",
    [str(form, "title") || "Performance agreement", body, str(form, "status") || "draft"]
  );
  revalidatePath("/admin/contracts");
}

export async function createCampaignAction(form: FormData): Promise<void> {
  await requireAdmin();
  const name = str(form, "name");
  if (!name) return;
  await query(
    "insert into campaigns (name, channel, status, audience, notes) values ($1, $2, $3, $4, $5)",
    [name, str(form, "channel") || null, str(form, "status") || "draft", str(form, "audience") || null, str(form, "notes") || null]
  );
  revalidatePath("/admin/campaigns");
}

export async function addSubscriberAction(form: FormData): Promise<void> {
  await requireAdmin();
  const email = str(form, "email").toLowerCase();
  if (!email) return;
  await query(
    `insert into subscribers (email, name, source) values ($1, $2, $3)
     on conflict (email) do nothing`,
    [email, str(form, "name") || null, str(form, "source") || "manual"]
  );
  revalidatePath("/admin/subscribers");
}

export async function updateContentAction(form: FormData): Promise<void> {
  await requireAdmin();
  const key = str(form, "key");
  if (!key) return;
  await query(
    `insert into content_blocks (key, value, updated_at) values ($1, $2, now())
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [key, str(form, "value")]
  );
  revalidatePath("/admin/content");
}

export async function saveAllContentAction(form: FormData): Promise<void> {
  const user = await requireAdmin();
  const { CONTENT_FIELDS } = await import("@/lib/content-fields");
  for (const field of CONTENT_FIELDS) {
    const value = str(form, field.key);
    await query(
      `insert into content_blocks (key, value, group_name, label, type, updated_at)
       values ($1, $2, $3, $4, $5, now())
       on conflict (key) do update set
         value = excluded.value,
         group_name = excluded.group_name,
         label = excluded.label,
         type = excluded.type,
         updated_at = now()`,
      [field.key, value, field.group, field.label, field.type]
    );
  }
  try {
    await query(
      "insert into activity (user_id, actor, action, entity) values ($1, $2, $3, $4)",
      [user.id, user.name, "content.save", "content_blocks"]
    );
  } catch {
    // Activity logging is best-effort.
  }
  revalidatePath("/admin/content");
  revalidatePath("/");
  revalidatePath("/about");
}

export async function saveConnectionAction(form: FormData): Promise<void> {
  const user = await requirePrivileged();
  const provider = str(form, "provider");
  if (!provider) return;

  const { getProvider } = await import("@/lib/providers");
  const providerDef = getProvider(provider);
  if (!providerDef) return;

  const config: Record<string, string> = {};
  for (const field of providerDef.fields) {
    const value = str(form, field.key);
    if (field.required && !value) return;
    config[field.key] = value;
  }

  const { upsertConnection } = await import("@/lib/connections");
  await upsertConnection(provider, str(form, "label") || providerDef.label, config, user.id);

  try {
    await query(
      "insert into activity (user_id, actor, action, entity) values ($1, $2, $3, $4)",
      [user.id, user.name, "connection.save", "connections"]
    );
  } catch {}

  revalidatePath("/admin/connections");
}

export async function deleteConnectionAction(form: FormData): Promise<void> {
  const user = await requirePrivileged();
  const provider = str(form, "provider");
  if (!provider) return;

  const { deleteConnection } = await import("@/lib/connections");
  await deleteConnection(provider);

  try {
    await query(
      "insert into activity (user_id, actor, action, entity) values ($1, $2, $3, $4)",
      [user.id, user.name, "connection.delete", "connections"]
    );
  } catch {}

  revalidatePath("/admin/connections");
}

export async function sendTestEmailAction(form: FormData): Promise<void> {
  const user = await requirePrivileged();
  const provider = str(form, "provider");
  const email = str(form, "test_email");
  if (!provider || !email) return;

  const { sendTestEmail } = await import("@/lib/mail");
  const result = await sendTestEmail(email, user.name);
  if (!result.ok) throw new Error(result.error);

  revalidatePath("/admin/connections");
}

/* -------------------------------------------------------------------------- */
/* LOGISTICS                                                                  */
/* -------------------------------------------------------------------------- */

export async function createLogisticsAction(form: FormData): Promise<void> {
  await requireAdmin();
  const eventDate = str(form, "event_date");
  await query(
    `insert into logistics (event_date, venue, crew, equipment, checklist, status, notes)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [
      eventDate || null,
      str(form, "venue") || null,
      str(form, "crew") || null,
      str(form, "equipment") || null,
      str(form, "checklist") || null,
      str(form, "status") || "planning",
      str(form, "notes") || null,
    ]
  );
  revalidatePath("/admin/logistics");
}

/* -------------------------------------------------------------------------- */
/* CONTRACTS                                                                  */
/* -------------------------------------------------------------------------- */

function cents(form: FormData, key: string): number {
  const value = Math.round(Number(str(form, key) || "0") * 100);
  return Number.isFinite(value) ? value : 0;
}

export async function createContractFromBookingAction(form: FormData): Promise<void> {
  await requireAdmin();
  const bookingId = str(form, "booking_id");
  if (!bookingId) return;

  const rows = await query<{
    name: string;
    email: string;
    phone: string | null;
    event_date: string | null;
    event_type: string;
    act: string;
    venue: string | null;
  }>(
    "select name, email, phone, event_date, event_type, act, venue from bookings where id = $1",
    [bookingId]
  );
  const booking = rows[0];
  if (!booking) return;

  const feeCents = cents(form, "fee");
  const depositCents = cents(form, "deposit") || Math.round(feeCents / 2);
  const setLength = Number(str(form, "set_length")) || null;

  const body = buildPerformanceContract({
    clientName: booking.name,
    clientEmail: booking.email,
    clientPhone: booking.phone,
    eventDate: booking.event_date,
    venue: booking.venue,
    act: booking.act,
    eventType: booking.event_type,
    feeCents,
    depositCents,
    setLengthMinutes: setLength,
  });

  await query(
    `insert into contracts
      (booking_id, title, body, status, client_name, client_email, client_phone,
       event_date, venue, act, contract_type, fee_cents, deposit_cents, set_length_minutes)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
    [
      bookingId,
      "Live performance agreement - " + booking.name,
      body,
      "draft",
      booking.name,
      booking.email,
      booking.phone,
      booking.event_date,
      booking.venue,
      booking.act,
      str(form, "contract_type") || "performance",
      feeCents,
      depositCents,
      setLength,
    ]
  );
  revalidatePath("/admin/contracts");
}

export async function updateContractStatusAction(form: FormData): Promise<void> {
  await requireAdmin();
  const id = str(form, "id");
  const status = str(form, "status");
  if (!id || !["draft", "sent", "signed", "void"].includes(status)) return;
  await query(
    "update contracts set status = $1, signed_at = case when $1 = 'signed' then now() else signed_at end, updated_at = now() where id = $2",
    [status, id]
  );
  revalidatePath("/admin/contracts");
}

export async function saveContractBodyAction(form: FormData): Promise<void> {
  await requireAdmin();
  const id = str(form, "id");
  const body = str(form, "body");
  if (!id || !body) return;
  await query("update contracts set body = $1, updated_at = now() where id = $2", [body, id]);
  revalidatePath("/admin/contracts");
}

/* -------------------------------------------------------------------------- */
/* INVOICES                                                                   */
/* -------------------------------------------------------------------------- */

type LineItem = { description: string; quantity: number; unit_cents: number };

export async function createInvoiceFullAction(form: FormData): Promise<void> {
  await requireAdmin();
  const number = str(form, "number") || "INV-" + Date.now().toString().slice(-8);

  let items: LineItem[] = [];
  try {
    const parsed = JSON.parse(str(form, "items_json") || "[]");
    if (Array.isArray(parsed)) {
      items = parsed
        .map((item) => ({
          description: String(item.description || "").slice(0, 200),
          quantity: Number(item.quantity) || 0,
          unit_cents: Math.round(Number(item.unit_cents) || 0),
        }))
        .filter((item) => item.description && item.quantity > 0);
    }
  } catch {
    items = [];
  }

  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unit_cents, 0);
  const taxCents = cents(form, "tax");
  const depositCents = cents(form, "deposit");
  const amount = subtotal + taxCents;

  await query(
    `insert into invoices
      (number, amount_cents, status, due_date, stripe_payment_link, notes,
       line_items, tax_cents, deposit_cents, client_name, client_email, service_date)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
    [
      number,
      amount,
      str(form, "status") || "draft",
      str(form, "due_date") || null,
      str(form, "stripe_payment_link") || null,
      str(form, "notes") || null,
      JSON.stringify(items),
      taxCents,
      depositCents,
      str(form, "client_name") || null,
      str(form, "client_email") || null,
      str(form, "service_date") || null,
    ]
  );
  revalidatePath("/admin/invoices");
}

export async function updateInvoiceStatusAction(form: FormData): Promise<void> {
  await requireAdmin();
  const id = str(form, "id");
  const status = str(form, "status");
  if (!id || !["draft", "sent", "paid", "void"].includes(status)) return;
  await query(
    "update invoices set status = $1, paid_at = case when $1 = 'paid' then now() else paid_at end, updated_at = now() where id = $2",
    [status, id]
  );
  revalidatePath("/admin/invoices");
  revalidatePath("/admin/invoices/" + id);
}

/* -------------------------------------------------------------------------- */
/* SOCIAL HUB                                                                 */
/* -------------------------------------------------------------------------- */

export async function createSocialPostAction(form: FormData): Promise<void> {
  await requireAdmin();
  const content = str(form, "content");
  const platform = str(form, "platform");
  if (!content || !platform) return;

  let media: string[] = [];
  try {
    const parsed = JSON.parse(str(form, "media_json") || "[]");
    if (Array.isArray(parsed)) media = parsed.map(String).filter(Boolean).slice(0, 10);
  } catch {
    media = [];
  }

  const scheduled = str(form, "scheduled_for");
  const status = scheduled ? "scheduled" : "draft";

  await query(
    `insert into social_posts (platform, content, media_urls, scheduled_for, status, notes)
     values ($1,$2,$3,$4,$5,$6)`,
    [platform, content, JSON.stringify(media), scheduled || null, status, str(form, "notes") || null]
  );
  revalidatePath("/admin/social");
}

export async function updateSocialPostAction(form: FormData): Promise<void> {
  await requireAdmin();
  const id = str(form, "id");
  const status = str(form, "status");
  if (!id) return;
  if (!["draft", "scheduled", "published", "failed", "archived"].includes(status)) return;
  await query("update social_posts set status = $1, updated_at = now() where id = $2", [status, id]);
  revalidatePath("/admin/social");
}

export async function saveSocialPostAction(form: FormData): Promise<void> {
  await requireAdmin();
  const id = str(form, "id");
  const content = str(form, "content");
  if (!id || !content) return;
  await query("update social_posts set content = $1, updated_at = now() where id = $2", [content, id]);
  revalidatePath("/admin/social");
}

/* -------------------------------------------------------------------------- */
/* SHOWS                                                                      */
/* -------------------------------------------------------------------------- */

const showStatuses = ["tentative", "confirmed", "cancelled"];

export async function createShowAction(form: FormData): Promise<void> {
  await requireAdmin();
  const name = str(form, "name");
  const date = str(form, "date");
  const venue = str(form, "venue");
  const city = str(form, "city");
  const state = str(form, "state");
  const act = str(form, "act");
  if (!name || !date || !venue || !city || !state || !act) return;
  const status = str(form, "status");
  await query(
    `insert into shows (name, date, venue, city, state, status, act, notes)
     values ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [
      name,
      date,
      venue,
      city,
      state,
      showStatuses.includes(status) ? status : "tentative",
      act,
      str(form, "notes") || null,
    ]
  );
  revalidatePath("/admin/shows");
  revalidatePath("/shows");
  redirect("/admin/shows");
}

export async function updateShowAction(form: FormData): Promise<void> {
  await requireAdmin();
  const id = str(form, "id");
  if (!id) return;
  const status = str(form, "status");
  await query(
    `update shows set name = $1, date = $2, venue = $3, city = $4, state = $5,
       status = $6, act = $7, notes = $8, updated_at = now()
     where id = $9`,
    [
      str(form, "name"),
      str(form, "date"),
      str(form, "venue"),
      str(form, "city"),
      str(form, "state"),
      showStatuses.includes(status) ? status : "tentative",
      str(form, "act"),
      str(form, "notes") || null,
      id,
    ]
  );
  revalidatePath("/admin/shows");
  revalidatePath("/admin/shows/" + id);
  revalidatePath("/shows");
}

export async function deleteShowAction(form: FormData): Promise<void> {
  await requireAdmin();
  const id = str(form, "id");
  if (!id) return;
  await query("delete from shows where id = $1", [id]);
  revalidatePath("/admin/shows");
  revalidatePath("/shows");
}

/* -------------------------------------------------------------------------- */
/* ROSTER                                                                     */
/* -------------------------------------------------------------------------- */

export async function createRosterAction(form: FormData): Promise<void> {
  await requireAdmin();
  const name = str(form, "name");
  const role = str(form, "role");
  if (!name || !role) return;
  await query(
    `insert into roster (name, email, phone, role, instruments, genres, bio, avatar_url, active)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [
      name,
      str(form, "email") || null,
      str(form, "phone") || null,
      role,
      str(form, "instruments") || null,
      str(form, "genres") || null,
      str(form, "bio") || null,
      str(form, "avatar_url") || null,
      str(form, "active") === "on",
    ]
  );
  revalidatePath("/admin/roster");
  redirect("/admin/roster");
}

export async function updateRosterAction(form: FormData): Promise<void> {
  await requireAdmin();
  const id = str(form, "id");
  const name = str(form, "name");
  if (!id || !name) return;
  await query(
    `update roster set name = $1, email = $2, phone = $3, role = $4,
       instruments = $5, genres = $6, bio = $7, avatar_url = $8, active = $9, updated_at = now()
     where id = $10`,
    [
      name,
      str(form, "email") || null,
      str(form, "phone") || null,
      str(form, "role") || "member",
      str(form, "instruments") || null,
      str(form, "genres") || null,
      str(form, "bio") || null,
      str(form, "avatar_url") || null,
      str(form, "active") === "on",
      id,
    ]
  );
  revalidatePath("/admin/roster");
  revalidatePath("/admin/roster/" + id);
}

export async function deleteRosterAction(form: FormData): Promise<void> {
  await requireAdmin();
  const id = str(form, "id");
  if (!id) return;
  await query("delete from roster where id = $1", [id]);
  revalidatePath("/admin/roster");
}
