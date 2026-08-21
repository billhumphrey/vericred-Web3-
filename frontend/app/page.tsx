import Link from "next/link";
import { SealBadge } from "@/components/SealBadge";

const STEPS = [
  {
    n: "01",
    title: "Connect your wallet",
    body: "An organization connects MetaMask. That wallet address becomes the credential's issuer of record — no separate sign-up.",
  },
  {
    n: "02",
    title: "Issue the credential",
    body: "Fill in the recipient, credential name, institution, and date. VeriCred hashes those details and writes only the hash on-chain.",
  },
  {
    n: "03",
    title: "Share the proof",
    body: "The recipient gets a credential ID, a QR code, and a verification link — a self-contained certificate they can hand to anyone.",
  },
  {
    n: "04",
    title: "Anyone can verify",
    body: "Scanning the QR recomputes the hash in-browser and checks Sepolia for a match, and for revocation — instantly, with no login.",
  },
];

export default function LandingPage() {
  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-5xl px-6 pt-20 pb-16 sm:pt-28">
        <div className="grid items-center gap-14 sm:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="mb-5 font-mono text-xs uppercase tracking-[0.2em] text-[var(--color-brass)]">
              Web3 Credential Verification
            </p>
            <h1 className="font-[var(--font-display)] text-4xl leading-[1.1] tracking-tight text-[var(--color-ink)] sm:text-5xl">
              A credential worth trusting, without asking anyone to trust you.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-[var(--color-ink-muted)]">
              VeriCred lets an organization stamp a certificate hash into a public smart
              contract, and lets anyone check that stamp — instantly, forever, without a
              database that can be edited or a server that can go down.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/issue"
                className="rounded-full bg-[var(--color-brass)] px-6 py-3 text-sm font-medium text-[#16110a] transition hover:bg-[var(--color-brass-strong)]"
              >
                Issue a credential
              </Link>
              <Link
                href="/verify"
                className="rounded-full border border-[var(--color-border)] px-6 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:border-[var(--color-brass)]"
              >
                Verify a credential
              </Link>
            </div>
          </div>

          <div className="relative mx-auto flex w-full max-w-xs flex-col items-center gap-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] px-8 py-10 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)]">
            <SealBadge status="valid" size={104} />
            <div className="text-center">
              <p className="font-[var(--font-display)] text-lg text-[var(--color-ink)]">
                VALID CREDENTIAL
              </p>
              <p className="mt-1 font-mono text-xs text-[var(--color-ink-faint)]">
                0x8f21…c94a
              </p>
            </div>
            <div className="w-full border-t border-dashed border-[var(--color-border)] pt-4 text-xs text-[var(--color-ink-muted)]">
              <div className="flex justify-between py-1">
                <span>Institution</span>
                <span className="text-[var(--color-ink)]">VeriCred University</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Issued</span>
                <span className="text-[var(--color-ink)]">Aug 21, 2026</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-[var(--color-border-soft)] bg-[var(--color-bg-raised)]">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <h2 className="font-[var(--font-display)] text-2xl text-[var(--color-ink)]">
            How it works
          </h2>
          <p className="mt-2 max-w-xl text-sm text-[var(--color-ink-muted)]">
            Four steps, in order, from a connected wallet to a verifiable certificate.
          </p>

          <ol className="mt-10 grid gap-8 sm:grid-cols-2">
            {STEPS.map((step) => (
              <li key={step.n} className="flex gap-4">
                <span className="font-[var(--font-display)] text-3xl text-[var(--color-brass-dim)]">
                  {step.n}
                </span>
                <div>
                  <h3 className="text-base font-medium text-[var(--color-ink)]">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Trust model */}
      <section className="mx-auto max-w-5xl px-6 py-20">
        <div className="grid gap-10 sm:grid-cols-3">
          <div>
            <h3 className="text-sm font-medium uppercase tracking-wide text-[var(--color-brass)]">
              Hash-only, on-chain
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
              The smart contract never sees a recipient&apos;s name or institution — only a
              keccak256 fingerprint of that data, computed in the browser before it&apos;s
              sent.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-medium uppercase tracking-wide text-[var(--color-brass)]">
              Issuer-controlled
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
              Only the wallet that issued a credential can revoke it. Nobody else — not even
              VeriCred — can alter or delete a record once it&apos;s on Sepolia.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-medium uppercase tracking-wide text-[var(--color-brass)]">
              Verifiable by anyone
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
              A credential ID or QR code is all a verifier needs. No account, no API key —
              just a read from the blockchain.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
