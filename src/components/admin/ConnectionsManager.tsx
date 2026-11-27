"use client";

import { useState } from "react";
import { PROVIDERS, type Provider } from "@/lib/providers";

type Status = "not_connected" | "connected" | "error";

interface Props {
  initialConnections: Record<string, { status: string; label: string }>;
}

export function ConnectionsManager({ initialConnections }: Props) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const statuses: Record<string, Status> = {};
  for (const [id, info] of Object.entries(initialConnections)) {
    statuses[id] = info.status as Status;
  }

  async function handleSave(providerId: string, event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(providerId);
    setError("");
    setSuccess("");
    const fd = new FormData(event.currentTarget);
    fd.append("provider", providerId);
    try {
      const res = await fetch("/api/admin/connections", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Failed to save");
      setSuccess("Saved. Connection active.");
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(null);
    }
  }

  async function handleDelete(providerId: string) {
    if (!window.confirm("Disconnect this integration? You will need to reconfigure it later.")) return;
    setBusy(providerId);
    try {
      const res = await fetch("/api/admin/connections/" + providerId, { method: "DELETE" });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Delete failed");
      setSuccess("Disconnected.");
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setBusy(null);
    }
  }

  async function handleTestEmail(providerId: string, event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fd = new FormData(event.currentTarget);
    const email = fd.get("test_email") as string;
    if (!email) {
      setError("Enter an email address to test.");
      return;
    }
    setBusy(providerId);
    try {
      const res = await fetch("/api/admin/connections/test-email", {
        method: "POST",
        body: JSON.stringify({ provider: providerId, email }),
        headers: { "Content-Type": "application/json" },
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Test send failed");
      setSuccess(`Test email sent to ${email}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Test send failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Connections</span>
          <h1 className="h2 mt-3">Integrations.</h1>
          <p className="mt-2 text-sm muted">
            Connect external services. Secrets are encrypted and never leave the server.
          </p>
        </div>
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}
      {success && <p className="text-sm text-green-700">{success}</p>}

      <div className="grid gap-6 lg:grid-cols-2">
        {PROVIDERS.map((provider) => {
          const status = statuses[provider.id] || "not_connected";
          const isConnected = status === "connected";
          const info = initialConnections[provider.id];
          const label = info?.label || provider.label;

          return (
            <div key={provider.id} className="border border-[var(--line)] bg-bone p-5">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h3 className="h4">{provider.label}</h3>
                  <p className="text-sm muted mt-1">{provider.description}</p>
                  {provider.statusNote && <p className="text-[0.64rem] text-fog mt-1">{provider.statusNote}</p>}
                  <div className="mt-2 flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 text-[0.56rem] uppercase tracking-[0.12em] rounded ${
                        isConnected
                          ? "bg-forest/10 text-forest"
                          : status === "error"
                          ? "bg-red-100 text-red-700"
                          : "bg-bone text-fog"
                      }`}
                    >
                      {isConnected ? "Connected" : status}
                    </span>
                    {info?.label && <span className="text-[0.56rem] text-fog">{label}</span>}
                  </div>
                </div>
              </div>

              {isConnected ? (
                <div className="space-y-3 pt-2 border-t border-[var(--line)]">
                  <div className="text-[0.62rem] uppercase tracking-[0.14em] text-fog">Connected as {initialConnections[provider.id]?.label}</div>
                  {provider.id === "gmail" && (
                    <form onSubmit={(e) => handleTestEmail(provider.id, e)} className="flex gap-2">
                      <input
                        name="test_email"
                        type="email"
                        placeholder="test@example.com"
                        className="field flex-1"
                        required
                      />
                      <button type="submit" className="btn" disabled={busy === provider.id}>
                        {busy === provider.id ? "Sending..." : "Send test email"}
                      </button>
                    </form>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(provider.id)}
                    className="border border-[var(--line)] px-3 py-2 text-[0.6rem] uppercase tracking-[0.14em] hover:bg-red-100 hover:text-red-700 disabled:opacity-50"
                    disabled={busy === provider.id}
                  >
                    Disconnect
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => handleSave(provider.id, e)}
                  className="space-y-3"
                >
                  {provider.fields.map((field) => (
                    <div key={field.key} className="flex flex-col gap-1">
                      <label className="label" htmlFor={provider.id + "-" + field.key}>
                        {field.label} {field.required && <span className="text-red-500">*</span>}
                      </label>
                      <input
                        name={field.key}
                        id={provider.id + "-" + field.key}
                        type={field.type}
                        required={field.required}
                        className="field"
                        placeholder={field.help || ""}
                      />
                      {field.help && <p className="text-[0.62rem] text-fog">{field.help}</p>}
                    </div>
                  ))}
                  <button type="submit" className="btn w-full" disabled={busy === provider.id}>
                    {busy === provider.id ? "Saving..." : "Connect"}
                  </button>
                </form>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}