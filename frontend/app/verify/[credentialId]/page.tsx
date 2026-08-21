"use client";

import { useMemo } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useAccount, useReadContract, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import { SealBadge } from "@/components/SealBadge";
import { CREDENTIAL_REGISTRY_ADDRESS, credentialRegistryAbi } from "@/lib/contract";
import { computeCredentialHash, parseVerifyParams } from "@/lib/credential";
import {
  formatIssueDate,
  formatTimestamp,
  sepoliaAddressUrl,
  sepoliaTxUrl,
  truncateAddress,
  truncateHex,
} from "@/lib/format";

type Status = "loading" | "valid" | "revoked" | "invalid";

const STATUS_COPY: Record<Exclude<Status, "loading">, { label: string; tone: string }> = {
  valid: { label: "VALID CREDENTIAL", tone: "text-[var(--color-valid)]" },
  revoked: { label: "CREDENTIAL REVOKED", tone: "text-[var(--color-pending)]" },
  invalid: { label: "INVALID CREDENTIAL", tone: "text-[var(--color-revoked)]" },
};

export default function VerifyResultPage() {
  const params = useParams<{ credentialId: string }>();
  const searchParams = useSearchParams();
  const credentialId = params.credentialId as `0x${string}`;
  const { address: connectedAddress } = useAccount();

  const embedded = useMemo(() => parseVerifyParams(searchParams), [searchParams]);

  const {
    data: onChain,
    isLoading,
    refetch,
  } = useReadContract({
    address: CREDENTIAL_REGISTRY_ADDRESS,
    abi: credentialRegistryAbi,
    functionName: "verifyCredential",
    args: [credentialId],
    query: { enabled: /^0x[0-9a-fA-F]{64}$/.test(credentialId ?? "") },
  });

  const { writeContract, data: revokeTxHash, isPending: isRevoking, error: revokeError } =
    useWriteContract();
  const { isLoading: isConfirmingRevoke, isSuccess: revokeConfirmed } = useWaitForTransactionReceipt({
    hash: revokeTxHash,
  });

  if (revokeConfirmed) {
    refetch();
  }

  const [exists, revokedOnChain, storedHash, issuer, issuedAt] = onChain ?? [
    false,
    false,
    "0x" as `0x${string}`,
    "0x0000000000000000000000000000000000000000" as `0x${string}`,
    BigInt(0),
  ];

  const hashMatches = useMemo(() => {
    if (!exists || !embedded) return null;
    const expected = computeCredentialHash(credentialId, embedded.issuer, embedded.fields);
    return expected.toLowerCase() === storedHash.toLowerCase();
  }, [exists, embedded, credentialId, storedHash]);

  let status: Status = "loading";
  if (!isLoading) {
    if (!exists || hashMatches === false) status = "invalid";
    else if (revokedOnChain) status = "revoked";
    else status = "valid";
  }

  const isIssuer = exists && connectedAddress?.toLowerCase() === issuer.toLowerCase();
  const canRevoke = isIssuer && !revokedOnChain && status !== "invalid";

  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--color-brass)]">
        Verification result
      </p>

      <div className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-panel)] p-8">
        {isLoading ? (
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <SealBadge status="pending" size={80} />
            <p className="text-sm text-[var(--color-ink-muted)]">Checking Sepolia…</p>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center gap-4 border-b border-dashed border-[var(--color-border)] pb-6 text-center">
              <SealBadge status={status === "loading" ? "pending" : status} size={88} />
              <p className={`font-[var(--font-display)] text-xl ${STATUS_COPY[status === "loading" ? "invalid" : status].tone}`}>
                {STATUS_COPY[status === "loading" ? "invalid" : status].label}
              </p>
              {status === "invalid" && !exists && (
                <p className="max-w-sm text-sm text-[var(--color-ink-muted)]">
                  No credential with this ID has ever been issued on this contract.
                </p>
              )}
              {status === "invalid" && exists && hashMatches === false && (
                <p className="max-w-sm text-sm text-[var(--color-ink-muted)]">
                  The credential details in this link don&apos;t match what was recorded
                  on-chain for this ID. The data may have been altered.
                </p>
              )}
            </div>

            <div className="space-y-3 pt-6 text-sm">
              {embedded ? (
                <>
                  <Row label="Recipient">{embedded.fields.recipientName}</Row>
                  <Row label="Credential">{embedded.fields.credentialName}</Row>
                  <Row label="Institution">{embedded.fields.institution}</Row>
                  <Row label="Issue date">{formatIssueDate(embedded.fields.issueDate)}</Row>
                </>
              ) : exists ? (
                <p className="rounded-lg border border-[var(--color-border-soft)] bg-[var(--color-bg-raised)] px-3.5 py-2.5 text-xs text-[var(--color-ink-muted)]">
                  This link doesn&apos;t include the credential&apos;s details. Open the full
                  verification link or scan the original QR code to see the recipient,
                  credential name, and institution.
                </p>
              ) : null}

              <Row label="Issuer wallet">
                {exists ? (
                  <a
                    href={sepoliaAddressUrl(issuer)}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-[var(--color-brass)] underline decoration-dotted underline-offset-4"
                  >
                    {truncateAddress(issuer)}
                  </a>
                ) : (
                  "—"
                )}
              </Row>
              <Row label="Credential ID">
                <span className="font-mono text-[var(--color-ink)]">
                  {truncateHex(credentialId, 10)}
                </span>
              </Row>
              {exists && (
                <Row label="Issued">{formatTimestamp(issuedAt)}</Row>
              )}
            </div>

            {canRevoke && (
              <div className="mt-6 border-t border-dashed border-[var(--color-border)] pt-6">
                <p className="mb-3 text-xs text-[var(--color-ink-faint)]">
                  You issued this credential. You can revoke it permanently.
                </p>
                {revokeError && (
                  <p className="mb-3 rounded-lg border border-[var(--color-revoked)]/40 bg-[var(--color-revoked-bg)] px-3.5 py-2.5 text-sm text-[var(--color-revoked)]">
                    {revokeError.message.split("\n")[0]}
                  </p>
                )}
                <button
                  onClick={() =>
                    writeContract({
                      address: CREDENTIAL_REGISTRY_ADDRESS,
                      abi: credentialRegistryAbi,
                      functionName: "revokeCredential",
                      args: [credentialId],
                    })
                  }
                  disabled={isRevoking || isConfirmingRevoke}
                  className="w-full rounded-full border border-[var(--color-revoked)] px-6 py-3 text-sm font-medium text-[var(--color-revoked)] transition hover:bg-[var(--color-revoked)] hover:text-[#16110a] disabled:opacity-60"
                >
                  {isRevoking
                    ? "Confirm in wallet…"
                    : isConfirmingRevoke
                      ? "Revoking…"
                      : "Revoke credential"}
                </button>
              </div>
            )}

            {revokeTxHash && (
              <a
                href={sepoliaTxUrl(revokeTxHash)}
                target="_blank"
                rel="noreferrer"
                className="mt-4 block text-center text-xs text-[var(--color-ink-muted)] underline decoration-dotted underline-offset-4"
              >
                View revocation transaction
              </a>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-[var(--color-ink-faint)]">{label}</span>
      <span className="text-right text-[var(--color-ink)]">{children}</span>
    </div>
  );
}
