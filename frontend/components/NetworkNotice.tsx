"use client";

import { sepolia } from "wagmi/chains";
import { useAccount, useSwitchChain } from "wagmi";

export function NetworkNotice() {
  const { isConnected, chainId } = useAccount();
  const { switchChain, isPending } = useSwitchChain();

  if (!isConnected || chainId === sepolia.id) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--color-pending)]/40 bg-[var(--color-pending-bg)] px-4 py-3 text-sm text-[var(--color-pending)]">
      <span>
        Your wallet is connected to the wrong network. VeriCred runs on <strong>Sepolia</strong>.
      </span>
      <button
        onClick={() => switchChain({ chainId: sepolia.id })}
        disabled={isPending}
        className="rounded-full border border-[var(--color-pending)] px-3 py-1 font-medium transition hover:bg-[var(--color-pending)] hover:text-[#16110a] disabled:opacity-60"
      >
        {isPending ? "Switching…" : "Switch to Sepolia"}
      </button>
    </div>
  );
}
