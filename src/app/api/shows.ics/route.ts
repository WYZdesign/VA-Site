import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

function escapeICal(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "");
}

export async function GET() {
  const rows = await query<{
    id: string;
    name: string;
    date: string;
    venue: string;
    city: string;
    state: string;
    act: string;
    notes: string | null;
  }>(
    "select id, name, date, venue, city, state, act, notes from shows where status <> 'cancelled' order by date"
  );

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Vermont Avenue Records//Shows//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  for (const show of rows) {
    const dt = show.date; // YYYY-MM-DD
    const uid = `show-${show.id}@vermontavenuerecords.com`;
    const dtStart = show.date.replace(/-/g, "");
    const dtStamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    lines.push(
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART;VALUE=DATE:${dtStart}`,
      `SUMMARY:${escapeICal(show.name)}`,
      `LOCATION:${escapeICal([show.venue, show.city, show.state].filter(Boolean).join(", "))}`,
      `DESCRIPTION:${escapeICal([show.act, show.notes].filter(Boolean).join("\\n"))}`,
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");

  return new Response(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": "inline; filename=\"vermont-shows.ics\"",
      "Cache-Control": "public, max-age=3600",
    },
  });
}