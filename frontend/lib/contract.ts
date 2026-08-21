// ABI for CredentialRegistry.sol — kept in sync manually with contracts/src/CredentialRegistry.sol.
// After deploying, paste the deployed address into NEXT_PUBLIC_CONTRACT_ADDRESS in your .env.local.

export const CREDENTIAL_REGISTRY_ADDRESS = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ??
  "0x0000000000000000000000000000000000000000") as `0x${string}`;

export const credentialRegistryAbi = [
  {
    type: "function",
    name: "issueCredential",
    stateMutability: "nonpayable",
    inputs: [
      { name: "credentialId", type: "bytes32" },
      { name: "credentialHash", type: "bytes32" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "revokeCredential",
    stateMutability: "nonpayable",
    inputs: [{ name: "credentialId", type: "bytes32" }],
    outputs: [],
  },
  {
    type: "function",
    name: "verifyCredential",
    stateMutability: "view",
    inputs: [{ name: "credentialId", type: "bytes32" }],
    outputs: [
      { name: "exists", type: "bool" },
      { name: "revoked", type: "bool" },
      { name: "credentialHash", type: "bytes32" },
      { name: "issuer", type: "address" },
      { name: "issuedAt", type: "uint256" },
    ],
  },
  {
    type: "event",
    name: "CredentialIssued",
    inputs: [
      { name: "credentialId", type: "bytes32", indexed: true },
      { name: "credentialHash", type: "bytes32", indexed: false },
      { name: "issuer", type: "address", indexed: true },
      { name: "issuedAt", type: "uint256", indexed: false },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "CredentialRevoked",
    inputs: [
      { name: "credentialId", type: "bytes32", indexed: true },
      { name: "issuer", type: "address", indexed: true },
      { name: "revokedAt", type: "uint256", indexed: false },
    ],
    anonymous: false,
  },
] as const;
