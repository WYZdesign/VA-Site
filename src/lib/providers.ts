export type ProviderField = {
  key: string;
  label: string;
  type: "text" | "password" | "url";
  required?: boolean;
  help?: string;
};

export type Provider = {
  id: string;
  label: string;
  description: string;
  fields: ProviderField[];
  available: boolean;
  statusNote?: string;
};

export const PROVIDERS: Provider[] = [
  {
    id: "gmail",
    label: "Gmail (SMTP)",
    description: "Send email from the desk using a Gmail app password.",
    fields: [
      { key: "email", label: "Gmail address", type: "text", required: true },
      { key: "app_password", label: "App password", type: "password", required: true, help: "Google Account → Security → App passwords" },
      { key: "from_name", label: "From name", type: "text" },
    ],
    available: true,
  },
  {
    id: "instagram",
    label: "Instagram",
    description: "Show your latest posts. Needs a long-lived token from Meta.",
    fields: [
      { key: "access_token", label: "Long-lived access token", type: "password", required: true },
      { key: "account_id", label: "Instagram business account ID", type: "text", required: true },
    ],
    available: true,
  },
  {
    id: "newsletter",
    label: "Newsletter (Listmonk)",
    description: "Sync subscribers to a self-hosted Listmonk list.",
    fields: [
      { key: "base_url", label: "Listmonk base URL", type: "url", required: true },
      { key: "username", label: "Username", type: "text", required: true },
      { key: "password", label: "Password", type: "password", required: true },
      { key: "list_id", label: "List ID", type: "text", required: true },
    ],
    available: true,
  },
  {
    id: "meta_pixel",
    label: "Meta Pixel",
    description: "Track conversions. Set NEXT_PUBLIC_META_PIXEL_ID in Vercel env; this card is informational.",
    fields: [{ key: "pixel_id", label: "Pixel ID", type: "text" }],
    available: true,
    statusNote: "Set NEXT_PUBLIC_META_PIXEL_ID in Vercel project settings.",
  },
  {
    id: "google_calendar",
    label: "Google Calendar",
    description: "Two-way sync needs Google OAuth. Your shows already expose an iCal feed for any calendar app.",
    fields: [],
    available: false,
    statusNote: "Needs Google Cloud project + OAuth consent. iCal feed available at /api/shows.ics.",
  },
  {
    id: "google_workspace",
    label: "Google Workspace",
    description: "Roster sync and shared contacts via Directory API. Needs OAuth.",
    fields: [],
    available: false,
    statusNote: "Needs Google Workspace domain + Admin SDK scope.",
  },
];

export const PROVIDER_ORDER = PROVIDERS.map((p) => p.id);

export function getProvider(id: string): Provider | undefined {
  return PROVIDERS.find((p) => p.id === id);
}