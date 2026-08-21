# VeriCred — Web3 Credential Verification Platform

VeriCred is a minimal MVP that lets an organization issue a digital
credential and lets anyone verify whether it's authentic, using a smart
contract on the Ethereum Sepolia testnet as the source of truth.

An issuer connects a wallet, fills in a credential's details, and signs a
transaction that stores only a cryptographic hash of those details on-chain.
The recipient gets a credential ID, a shareable verification link, and a QR
code. Anyone who opens that link — or scans that QR code — gets an instant
VALID / INVALID / REVOKED verdict read straight from the blockchain, with no
login, database, or backend involved.

## Features

- **Connect Wallet** — connect MetaMask; see your connected address and
  network.
- **Issue Credential** — enter recipient name, credential name, institution,
  and issue date. VeriCred hashes the details and writes the hash on-chain,
  generating a unique credential ID.
- **Verify Credential** — enter a credential ID (or open a verification
  link) to see VALID / INVALID / REVOKED, plus the credential name,
  institution, issue date, issuer wallet, credential ID, and the on-chain
  transaction.
- **Revoke Credential** — the original issuer wallet can revoke a
  credential it issued; verification immediately shows CREDENTIAL REVOKED.
- **QR Code** — every issued credential gets a QR code that opens
  `/verify/[credentialId]` directly.

## Technology stack

| Layer      | Choice                                   |
| ---------- | ----------------------------------------- |
| Contracts  | Solidity, Foundry, OpenZeppelin           |
| Network    | Ethereum Sepolia testnet                  |
| Frontend   | Next.js (App Router), TypeScript, Tailwind CSS |
| Wallet     | wagmi, viem, MetaMask                     |
| QR codes   | qrcode.react                              |

## How credential verification works

VeriCred **never puts personal or credential data on the blockchain.**
Instead:

1. When a credential is issued, the frontend computes
   `keccak256(credentialId, issuerAddress, recipientName, credentialName, institution, issueDate)`
   entirely in the browser, and only that 32-byte hash is sent to the smart
   contract, alongside a freshly generated `credentialId`.
2. The plaintext details (recipient name, credential name, institution,
   date) travel only inside the verification link's query string and the QR
   code that encodes it — never through a server or database.
3. To verify, the frontend reads the stored hash, issuer, timestamp, and
   revoked flag from the contract for that `credentialId`, recomputes the
   same hash from whatever details are embedded in the link, and compares
   the two:
   - **No on-chain record** → `INVALID CREDENTIAL`
   - **Record exists, but the recomputed hash doesn't match** → `INVALID CREDENTIAL`
     (the data was altered or doesn't belong to that ID)
   - **Hash matches and the credential is revoked** → `CREDENTIAL REVOKED`
   - **Hash matches and the credential is not revoked** → `VALID CREDENTIAL`

This keeps the chain as a tamper-evident, publicly auditable ledger of
*which hashes were issued by which wallet, and whether they've been
revoked* — without ever storing anyone's name or institution on a public,
permanent ledger.

## Architecture

```
                     ┌─────────────────────────┐
                     │        Organization      │
                     │   (connects MetaMask)    │
                     └────────────┬─────────────┘
                                  │ fills in credential form
                                  ▼
                     ┌─────────────────────────┐
                     │   Next.js Frontend       │
                     │  (issue / verify pages)  │
                     └────────────┬─────────────┘
                                  │
        keccak256(id, issuer,    │      recipient gets:
        name, cred, inst, date)  │      • credential ID
                                  │      • verification link
                                  ▼      • QR code
                     ┌─────────────────────────┐
                     │  CredentialRegistry.sol  │
                     │  (Ethereum Sepolia)      │
                     │                          │
                     │  issueCredential()       │
                     │  verifyCredential()      │
                     │  revokeCredential()      │
                     │                          │
                     │  stores per credential:  │
                     │  • credentialHash        │
                     │  • issuer                │
                     │  • issuedAt              │
                     │  • revoked               │
                     └────────────┬─────────────┘
                                  │ read (view call)
                                  ▼
                     ┌─────────────────────────┐
                     │        Verifier           │
                     │  (scans QR / opens link,  │
                     │   no wallet required)     │
                     │                            │
                     │  ✓ VALID · ⚠ REVOKED ·     │
                     │  ✗ INVALID                 │
                     └─────────────────────────┘
```

## Project structure

```
vericred/
├── contracts/
│   ├── src/
│   │   └── CredentialRegistry.sol
│   ├── test/
│   │   └── CredentialRegistry.t.sol
│   ├── script/
│   │   └── Deploy.s.sol
│   ├── foundry.toml
│   └── .env.example
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx                       # landing page
│   │   ├── issue/page.tsx                 # issue credential
│   │   ├── verify/page.tsx                # verify entry (paste ID/link)
│   │   ├── verify/[credentialId]/page.tsx # verification result
│   │   ├── layout.tsx, providers.tsx, globals.css
│   ├── components/                        # wallet button, seal badge, QR, etc.
│   ├── lib/                                # wagmi config, contract ABI, hashing
│   └── .env.local.example
│
└── README.md
```

## Setup instructions

### Prerequisites

- [Foundry](https://book.getfoundry.sh/getting-started/installation) (`forge`, `cast`, `anvil`)
- Node.js 18+ and npm
- MetaMask browser extension
- A Sepolia RPC URL (e.g. from [Alchemy](https://www.alchemy.com/) or [Infura](https://www.infura.io/))
- Sepolia test ETH ([sepoliafaucet.com](https://sepoliafaucet.com/) or similar)

### 1. Install contract dependencies

```bash
cd contracts
forge install
```

### 2. Run the contract tests

```bash
forge test -vv
```

You should see 10 passing tests covering issuance, verification, and
revocation (including that only the original issuer can revoke).

## How to deploy the smart contract

1. Copy the env template and fill in your values:

   ```bash
   cd contracts
   cp .env.example .env
   ```

   ```
   SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
   PRIVATE_KEY=0xyour_private_key_here
   ETHERSCAN_API_KEY=your_etherscan_api_key   # optional, only for --verify
   ```

   ⚠️ Use a dedicated test wallet's private key — never a wallet holding
   real funds.

2. Deploy:

   ```bash
   source .env
   forge script script/Deploy.s.sol:Deploy \
     --rpc-url sepolia \
     --private-key $PRIVATE_KEY \
     --broadcast
   ```

   Add `--verify` if you've set `ETHERSCAN_API_KEY` and want the contract
   source verified on Etherscan.

3. Copy the deployed contract address printed in the output (also under
   `broadcast/Deploy.s.sol/11155111/run-latest.json`) — you'll need it for
   the frontend in the next section.

## How to run the application

1. Install frontend dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. Copy the env template and fill in your deployed contract address:

   ```bash
   cp .env.local.example .env.local
   ```

   ```
   NEXT_PUBLIC_CONTRACT_ADDRESS=0xYourDeployedContractAddress
   NEXT_PUBLIC_SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
   ```

3. Run the dev server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

## How to connect MetaMask

1. Install the [MetaMask](https://metamask.io/) browser extension if you
   haven't already.
2. In MetaMask, add/select the **Sepolia** test network (enable "Show test
   networks" in Settings → Advanced if it's hidden).
3. Fund your wallet with Sepolia test ETH from a faucet.
4. On any VeriCred page, click **Connect Wallet** in the top-right corner
   and approve the connection in the MetaMask popup.
5. If MetaMask is on the wrong network, VeriCred shows a banner with a
   **Switch to Sepolia** button.

## Notes on scope

This is intentionally a minimal MVP: one contract, three core actions, no
NFTs, tokens, DAOs, databases, or microservices. Credential data lives
entirely in the verification link/QR code and the issuer's own records —
VeriCred stores nothing except the hash, issuer, timestamp, and revocation
flag needed to prove a credential's authenticity and status.
