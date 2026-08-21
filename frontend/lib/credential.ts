import { encodePacked, keccak256, toHex } from "viem";

export interface CredentialFields {
  recipientName: string;
  credentialName: string;
  institution: string;
  issueDate: string; // ISO date, e.g. "2026-08-21"
}

/**
 * Generates a unique, unpredictable credential ID as a bytes32 hex string.
 * This becomes the on-chain lookup key and the /verify/[credentialId] slug.
 */
export function generateCredentialId(): `0x${string}` {
  const random = crypto.getRandomValues(new Uint8Array(32));
  return toHex(random);
}

/**
 * Hashes the credential's plaintext details together with its ID and the
 * issuer's wallet, so the same details issued by two different wallets (or
 * reused for a different credential ID) produce different hashes.
 *
 * Only this hash is ever sent to the blockchain — the plaintext fields
 * themselves travel exclusively through the verification link / QR code,
 * never through a server or database.
 */
export function computeCredentialHash(
  credentialId: `0x${string}`,
  issuer: `0x${string}`,
  fields: CredentialFields
): `0x${string}` {
  return keccak256(
    encodePacked(
      ["bytes32", "address", "string", "string", "string", "string"],
      [
        credentialId,
        issuer,
        fields.recipientName.trim(),
        fields.credentialName.trim(),
        fields.institution.trim(),
        fields.issueDate.trim(),
      ]
    )
  );
}

/**
 * Builds the shareable verification URL. Plaintext fields are embedded as
 * query params so the verifier's browser can recompute and compare the hash
 * without any backend or database involved.
 */
export function buildVerifyPath(
  credentialId: `0x${string}`,
  issuer: `0x${string}`,
  fields: CredentialFields
): string {
  const params = new URLSearchParams({
    issuer,
    name: fields.recipientName.trim(),
    cred: fields.credentialName.trim(),
    inst: fields.institution.trim(),
    date: fields.issueDate.trim(),
  });
  return `/verify/${credentialId}?${params.toString()}`;
}

/**
 * Parses credential fields (and issuer) back out of verify-page search
 * params, if present. Returns null if the link was a bare credential ID
 * with no embedded details.
 */
export function parseVerifyParams(
  searchParams: URLSearchParams
): { issuer: `0x${string}`; fields: CredentialFields } | null {
  const issuer = searchParams.get("issuer");
  const name = searchParams.get("name");
  const cred = searchParams.get("cred");
  const inst = searchParams.get("inst");
  const date = searchParams.get("date");

  if (!issuer || !name || !cred || !inst || !date) return null;

  return {
    issuer: issuer as `0x${string}`,
    fields: {
      recipientName: name,
      credentialName: cred,
      institution: inst,
      issueDate: date,
    },
  };
}
