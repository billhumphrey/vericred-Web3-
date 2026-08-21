// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {CredentialRegistry} from "../src/CredentialRegistry.sol";

contract CredentialRegistryTest is Test {
    CredentialRegistry registry;

    address issuer = makeAddr("issuer");
    address stranger = makeAddr("stranger");

    bytes32 credentialId = keccak256("cred-001");
    bytes32 credentialHash = keccak256(
        abi.encodePacked("Ada Lovelace", "Solidity Fundamentals", "VeriCred University", "2026-08-21")
    );

    function setUp() public {
        registry = new CredentialRegistry();
    }

    function test_IssueCredential() public {
        vm.prank(issuer);
        registry.issueCredential(credentialId, credentialHash);

        (bool exists, bool revoked, bytes32 storedHash, address storedIssuer, uint256 issuedAt) =
            registry.verifyCredential(credentialId);

        assertTrue(exists);
        assertFalse(revoked);
        assertEq(storedHash, credentialHash);
        assertEq(storedIssuer, issuer);
        assertEq(issuedAt, block.timestamp);
    }

    function test_IssueCredential_EmitsEvent() public {
        vm.expectEmit(true, true, false, true);
        emit CredentialRegistry.CredentialIssued(credentialId, credentialHash, issuer, block.timestamp);

        vm.prank(issuer);
        registry.issueCredential(credentialId, credentialHash);
    }

    function test_RevertWhen_IssuingDuplicateCredentialId() public {
        vm.prank(issuer);
        registry.issueCredential(credentialId, credentialHash);

        vm.expectRevert(CredentialRegistry.CredentialAlreadyExists.selector);
        vm.prank(issuer);
        registry.issueCredential(credentialId, credentialHash);
    }

    function test_VerifyCredential_ValidAndUnrevoked() public {
        vm.prank(issuer);
        registry.issueCredential(credentialId, credentialHash);

        (bool exists, bool revoked,,,) = registry.verifyCredential(credentialId);
        assertTrue(exists);
        assertFalse(revoked);
    }

    function test_VerifyCredential_UnknownIdDoesNotExist() public view {
        (bool exists,,,,) = registry.verifyCredential(keccak256("does-not-exist"));
        assertFalse(exists);
    }

    function test_RevokeCredential_ByIssuer() public {
        vm.prank(issuer);
        registry.issueCredential(credentialId, credentialHash);

        vm.prank(issuer);
        registry.revokeCredential(credentialId);

        (bool exists, bool revoked,,,) = registry.verifyCredential(credentialId);
        assertTrue(exists);
        assertTrue(revoked);
    }

    function test_RevokeCredential_EmitsEvent() public {
        vm.prank(issuer);
        registry.issueCredential(credentialId, credentialHash);

        vm.expectEmit(true, true, false, true);
        emit CredentialRegistry.CredentialRevoked(credentialId, issuer, block.timestamp);

        vm.prank(issuer);
        registry.revokeCredential(credentialId);
    }

    function test_RevertWhen_UnauthorizedAddressRevokes() public {
        vm.prank(issuer);
        registry.issueCredential(credentialId, credentialHash);

        vm.expectRevert(CredentialRegistry.NotCredentialIssuer.selector);
        vm.prank(stranger);
        registry.revokeCredential(credentialId);

        // Confirm it is still not revoked after the failed attempt.
        (,bool revoked,,,) = registry.verifyCredential(credentialId);
        assertFalse(revoked);
    }

    function test_RevertWhen_RevokingNonexistentCredential() public {
        vm.expectRevert(CredentialRegistry.CredentialDoesNotExist.selector);
        vm.prank(issuer);
        registry.revokeCredential(credentialId);
    }

    function test_RevertWhen_RevokingAlreadyRevokedCredential() public {
        vm.prank(issuer);
        registry.issueCredential(credentialId, credentialHash);

        vm.prank(issuer);
        registry.revokeCredential(credentialId);

        vm.expectRevert(CredentialRegistry.CredentialAlreadyRevoked.selector);
        vm.prank(issuer);
        registry.revokeCredential(credentialId);
    }
}
