// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title CredentialRegistry
/// @notice Minimal on-chain registry for issuing, verifying, and revoking
///         credential hashes. No personal data is ever stored on-chain —
///         only a keccak256 hash of the credential details, computed by the
///         frontend before the transaction is sent.
/// @dev Any wallet can issue credentials under its own address, so an
///      "issuer" here simply means "the wallet that called issueCredential".
///      The frontend is responsible for only showing an organization's own
///      wallet as a trusted issuer. Keeping issuance permissionless avoids
///      adding an admin/allowlist system that this MVP does not need.
contract CredentialRegistry is ReentrancyGuard {
    struct Credential {
        bytes32 credentialHash; // keccak256 hash of the off-chain credential data
        address issuer; // wallet that issued the credential
        uint256 issuedAt; // block timestamp of issuance
        bool revoked; // revocation flag
        bool exists; // existence flag, since structs default to zero values
    }

    /// @dev credentialId => Credential
    mapping(bytes32 => Credential) private credentials;

    event CredentialIssued(
        bytes32 indexed credentialId,
        bytes32 credentialHash,
        address indexed issuer,
        uint256 issuedAt
    );

    event CredentialRevoked(
        bytes32 indexed credentialId,
        address indexed issuer,
        uint256 revokedAt
    );

    error CredentialAlreadyExists();
    error CredentialDoesNotExist();
    error NotCredentialIssuer();
    error CredentialAlreadyRevoked();

    /// @notice Issues a new credential by storing its hash on-chain.
    /// @param credentialId Unique identifier for the credential (e.g. keccak256 of a UUID).
    /// @param credentialHash keccak256 hash of the credential's off-chain data.
    function issueCredential(bytes32 credentialId, bytes32 credentialHash) external nonReentrant {
        if (credentials[credentialId].exists) revert CredentialAlreadyExists();

        credentials[credentialId] = Credential({
            credentialHash: credentialHash,
            issuer: msg.sender,
            issuedAt: block.timestamp,
            revoked: false,
            exists: true
        });

        emit CredentialIssued(credentialId, credentialHash, msg.sender, block.timestamp);
    }

    /// @notice Revokes a previously issued credential. Only the original issuer can revoke it.
    /// @param credentialId Identifier of the credential to revoke.
    function revokeCredential(bytes32 credentialId) external nonReentrant {
        Credential storage cred = credentials[credentialId];

        if (!cred.exists) revert CredentialDoesNotExist();
        if (cred.issuer != msg.sender) revert NotCredentialIssuer();
        if (cred.revoked) revert CredentialAlreadyRevoked();

        cred.revoked = true;

        emit CredentialRevoked(credentialId, msg.sender, block.timestamp);
    }

    /// @notice Reads back everything needed to verify a credential.
    /// @param credentialId Identifier of the credential to look up.
    /// @return exists Whether a credential with this ID has ever been issued.
    /// @return revoked Whether the credential has been revoked.
    /// @return credentialHash The stored hash of the off-chain credential data.
    /// @return issuer The wallet address that issued the credential.
    /// @return issuedAt The timestamp the credential was issued.
    function verifyCredential(bytes32 credentialId)
        external
        view
        returns (bool exists, bool revoked, bytes32 credentialHash, address issuer, uint256 issuedAt)
    {
        Credential storage cred = credentials[credentialId];
        return (cred.exists, cred.revoked, cred.credentialHash, cred.issuer, cred.issuedAt);
    }
}
