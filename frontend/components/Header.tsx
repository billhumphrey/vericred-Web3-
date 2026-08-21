import Link from "next/link";
import { ConnectWalletButton } from "./ConnectWalletButton";

export function Header() {
  return (
    <header className="border-b border-[var(--color-border-soft)]">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
        <Link href="/" className="flex items-center gap-2.5">
          <svg width="22" height="22" viewBox="0 0 100 100" aria-hidden="true">
            <path
              d="M50 4 L61 14 76 12 82 26 96 32 92 47 100 60 87 69 85 84 70 85 61 96 50 87 39 96 30 85 15 84 13 69 0 60 8 47 4 32 18 26 24 12 39 14 Z"
              fill="none"
              stroke="var(--color-brass)"
              strokeWidth={3}
            />
            <path
              d="M35 51 L45 61 L66 39"
              fill="none"
              stroke="var(--color-brass)"
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-[var(--font-display)] text-lg tracking-tight text-[var(--color-ink)]">
            VeriCred
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-[var(--color-ink-muted)] sm:flex">
          <Link href="/issue" className="transition hover:text-[var(--color-ink)]">
            Issue
          </Link>
          <Link href="/verify" className="transition hover:text-[var(--color-ink)]">
            Verify
          </Link>
        </nav>

        <ConnectWalletButton />
      </div>
    </header>
  );
}
