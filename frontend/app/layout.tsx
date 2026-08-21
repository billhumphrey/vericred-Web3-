import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "VeriCred — Web3 Credential Verification",
  description:
    "Issue and verify digital credentials anchored on-chain. No databases, no middlemen — just a wallet and a hash.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-[var(--color-border-soft)] py-8 text-center text-xs text-[var(--color-ink-faint)]">
            VeriCred MVP · Ethereum Sepolia Testnet · Credential hashes only, no personal data
            on-chain
          </footer>
        </Providers>
      </body>
    </html>
  );
}
