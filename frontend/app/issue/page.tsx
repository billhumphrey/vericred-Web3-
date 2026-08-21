"use client";

import { useMemo, useState } from "react";
import { useAccount, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import { sepolia } from "wagmi/chains";
import { NetworkNotice } from "@/components/NetworkNotice";
import { ConnectWalletButton } from "@/components/ConnectWalletButton";
import { QRCode } from "@/components/QRCode";
import { FormField } from "@/components/FormField";
import { SealBadge } from "@/components/SealBadge";
import { CREDENTIAL_REGISTRY_ADDRESS, credentialRegistryAbi } from "@/lib/contract";
import { buildVerifyPath, computeCredentialHash, generateCredentialId } from "@/lib/credential";
import { sepoliaTxUrl, truncateHex } from "@/lib/format";

type FormState = {
  recipientName: string;
  credentialName: string;
  institution: string;
  issueDate: string;
};

const EMPTY_FORM: FormState = {
  recipientName: "",
  credentialName: "",
  institution: "",
  issueDate: new Date().toISOString().slice(0, 10),
};

export default function IssuePage() {
  const { address, isConnected, chainId } = useAccount();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [credentialId, setCredentialId] = useState<`0x${string}` | null>(null);
  const [issuedFor, setIssuedFor] = useState<FormState | null>(null);

  const { writeContract, data: txHash, isPending: isSigning, error: writeError, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  const onWrongNetwork = isConnected && chainId !== sepolia.id;

  const verifyPath = useMemo(() => {
    if (!credentialId || !issuedFor || !address) return null;
    return buildVerifyPath(credentialId, address, issuedFor);
  }, [credentialId, issuedFor, address]);

  const verifyUrl = useMemo(() => {
    if (!verifyPath || typeof window === "undefined") return null;
    return `${window.location.origin}${verifyPath}`;
  }, [verifyPath]);

  function handleChange(key: keyof FormState) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!address) return;

    const id = generateCredentialId();
    const hash = computeCredentialHash(id, address, form);
    setCredentialId(id);
    setIssuedFor(form);

    writeContract({
      address: CREDENTIAL_REGISTRY_ADDRESS,
      abi: credentialRegistryAbi,
      functionName: "issueCredential",
      args: [id, hash],
    });
  }

  function handleIssueAnother() {
    setCredentialId(null);
    setIssuedFor(null);
    setForm({ ...EMPTY_FORM, issueDate: new Date().toISOString().slice(0, 10) });
    reset();
  }

  const showSuccess = isConfirmed && credentialId && issuedFor;

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--color-brass)]">
        Issuer
      </p>
      <h1 className="mt-3 font-[var(--font-display)] text-3xl text-[var(--color-ink)]">
        Issue a credential
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-muted)]">
        Fill in the details below. VeriCred hashes them locally and writes only that hash to
        the CredentialRegistry contract on Sepolia — the wallet you sign with becomes the
        credential&apos;s permanent issuer of record.
      </p>

      <div className="mt-8 space-y-4">
        <NetworkNotice />

        {!isConnected && (
          <div className="flex flex-col items-start gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-panel)] p-6">
            <p className="text-sm text-[var(--color-ink-muted)]">
              Connect your organization&apos;s wallet to issue a credential.
            </p>
            <ConnectWalletButton />
          </div>
        )}

        {isConnected && !showSuccess && (
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-panel)] p-6"
          >
            <FormField
              label="Recipient name"
              placeholder="Ada Lovelace"
              required
              value={form.recipientName}
              onChange={handleChange("recipientName")}
            />
            <FormField
              label="Credential name"
              placeholder="Solidity Fundamentals"
              required
              value={form.credentialName}
              onChange={handleChange("credentialName")}
            />
            <FormField
              label="Institution"
              placeholder="VeriCred University"
              required
              value={form.institution}
              onChange={handleChange("institution")}
            />
            <FormField
              label="Issue date"
              type="date"
              required
              value={form.issueDate}
              onChange={handleChange("issueDate")}
            />

            {writeError && (
              <p className="rounded-lg border border-[var(--color-revoked)]/40 bg-[var(--color-revoked-bg)] px-3.5 py-2.5 text-sm text-[var(--color-revoked)]">
                {writeError.message.split("\n")[0]}
              </p>
            )}

            <button
              type="submit"
              disabled={isSigning || isConfirming || onWrongNetwork}
              className="w-full rounded-full bg-[var(--color-brass)] px-6 py-3 text-sm font-medium text-[#16110a] transition hover:bg-[var(--color-brass-strong)] disabled:opacity-60"
            >
              {isSigning
                ? "Confirm in wallet…"
                : isConfirming
                  ? "Writing to Sepolia…"
                  : "Issue Credential"}
            </button>
          </form>
        )}

        {showSuccess && verifyPath && verifyUrl && (
          <div className="rounded-xl border border-[var(--color-valid)]/40 bg-[var(--color-panel)] p-6">
            <div className="flex flex-col items-center gap-4 border-b border-dashed border-[var(--color-border)] pb-6 text-center">
              <SealBadge status="valid" size={72} />
              <div>
                <p className="font-[var(--font-display)] text-xl text-[var(--color-ink)]">
                  Credential issued
                </p>
                <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                  {issuedFor!.credentialName} for {issuedFor!.recipientName}
                </p>
              </div>
            </div>

            <div className="grid gap-6 pt-6 sm:grid-cols-[auto_1fr]">
              <QRCode value={verifyUrl} />

              <div className="space-y-3 text-sm">
                <Row label="Credential ID">
                  <span className="font-mono text-[var(--color-ink)]">
                    {truncateHex(credentialId!, 10)}
                  </span>
                </Row>
                <Row label="Transaction">
                  <a
                    href={sepoliaTxUrl(txHash!)}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-[var(--color-brass)] underline decoration-dotted underline-offset-4"
                  >
                    {truncateHex(txHash!, 10)}
                  </a>
                </Row>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(verifyUrl)}
                    className="w-full rounded-full border border-[var(--color-border)] px-4 py-2.5 text-xs font-medium text-[var(--color-ink)] transition hover:border-[var(--color-brass)]"
                  >
                    Copy verification link
                  </button>
                </div>
                <a
                  href={verifyPath}
                  className="block text-center text-xs text-[var(--color-ink-muted)] underline decoration-dotted underline-offset-4"
                >
                  Open verification page
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={handleIssueAnother}
              className="mt-6 w-full rounded-full bg-[var(--color-brass)] px-6 py-3 text-sm font-medium text-[#16110a] transition hover:bg-[var(--color-brass-strong)]"
            >
              Issue another credential
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-[var(--color-ink-faint)]">{label}</span>
      {children}
    </div>
  );
}
