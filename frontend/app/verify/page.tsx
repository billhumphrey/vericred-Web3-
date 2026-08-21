"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FormField } from "@/components/FormField";

/**
 * Accepts a bare credential ID, a "/verify/0x…?…" path, or a full
 * verification URL, and extracts the ID plus any query string to forward.
 */
function parseCredentialInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const marker = "/verify/";
  const markerIndex = trimmed.indexOf(marker);
  const tail = markerIndex >= 0 ? trimmed.slice(markerIndex + marker.length) : trimmed;

  const [id] = tail.split("?");
  if (!/^0x[0-9a-fA-F]{64}$/.test(id)) return null;

  const queryIndex = tail.indexOf("?");
  const query = queryIndex >= 0 ? tail.slice(queryIndex) : "";
  return `/verify/${id}${query}`;
}

export default function VerifyEntryPage() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const path = parseCredentialInput(value);
    if (!path) {
      setError("That doesn't look like a valid credential ID or verification link.");
      return;
    }
    setError(null);
    router.push(path);
  }

  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--color-brass)]">
        Verifier
      </p>
      <h1 className="mt-3 font-[var(--font-display)] text-3xl text-[var(--color-ink)]">
        Verify a credential
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-muted)]">
        Paste a credential ID or verification link, or scan the QR code from the certificate
        directly — scanning takes you straight here.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-8 space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-panel)] p-6"
      >
        <FormField
          label="Credential ID or verification link"
          placeholder="0x… or https://…/verify/0x…"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        {error && <p className="text-sm text-[var(--color-revoked)]">{error}</p>}
        <button
          type="submit"
          className="w-full rounded-full bg-[var(--color-brass)] px-6 py-3 text-sm font-medium text-[#16110a] transition hover:bg-[var(--color-brass-strong)]"
        >
          Verify
        </button>
      </form>
    </div>
  );
}
