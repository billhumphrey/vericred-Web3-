// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {CredentialRegistry} from "../src/CredentialRegistry.sol";

/// @notice Deploys CredentialRegistry.
/// Usage:
///   forge script script/Deploy.s.sol:Deploy \
///     --rpc-url sepolia \
///     --private-key $PRIVATE_KEY \
///     --broadcast \
///     --verify
contract Deploy is Script {
    function run() external returns (CredentialRegistry) {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");

        vm.startBroadcast(deployerPrivateKey);
        CredentialRegistry registry = new CredentialRegistry();
        vm.stopBroadcast();

        console.log("CredentialRegistry deployed to:", address(registry));
        return registry;
    }
}
