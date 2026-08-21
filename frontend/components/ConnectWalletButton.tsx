"use client";

import { useAccount, useConnect, useDisconnect } from "wagmi";
import { truncateAddress } from "@/lib/format";

export function ConnectWalletButton() {
  const { address, isConnected } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();

  if (isConnected && address) {
    return (
      <button
        onClick={() => disconnect()}
        className="group flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-panel)] px-4 py-2 text-sm text-[var(--color-ink)] transition hover:border-[var(--color-brass)]"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-valid)]" />
        <span className="font-mono">{truncateAddress(address)}</span>
        <span className="hidden text-[var(--color-ink-faint)] group-hover:inline">Disconnect</span>
      </button>
    );
  }

  const connector = connectors[0];

  return (
    <button
      onClick={() => connector && connect({ connector })}
      disabled={isPending || !connector}
      className="rounded-full bg-[var(--color-brass)] px-4 py-2 text-sm font-medium text-[#16110a] transition hover:bg-[var(--color-brass-strong)] disabled:opacity-60"
    >
      {isPending ? "Connecting…" : "Connect Wallet"}
    </button>
  );
}
