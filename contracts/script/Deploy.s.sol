// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";
import {NectarBounty} from "../src/NectarBounty.sol";
import {IWorldID} from "../src/interfaces/IWorldID.sol";

contract DeployNectarBounty is Script {
    // WorldChain testnet (Sepolia) addresses
    address constant WORLDID_TESTNET = 0x469449f251692E0779667583026b5A1E99512157;
    address constant USDC_TESTNET    = 0x66c7CF60C6c28a56a3A0ef65B97fE0Ff04a7a6B;

    // WorldChain mainnet addresses
    address constant WORLDID_MAINNET = 0x17B354dD2595411a0a2B8963B1E8A956Fd1A5A50;
    address constant USDC_MAINNET    = 0x79A02482A880bCE3F13e09Da970dC34db4CD24d1;

    function run() external {
        uint256 deployerKey = vm.envUint("PRIVATE_KEY");
        string memory appId = vm.envString("WORLD_APP_ID");
        bool isMainnet = vm.envOr("MAINNET", false);

        address worldIdAddr = isMainnet ? WORLDID_MAINNET : WORLDID_TESTNET;
        address usdcAddr = isMainnet ? USDC_MAINNET : USDC_TESTNET;

        vm.startBroadcast(deployerKey);

        NectarBounty bounty = new NectarBounty(
            IWorldID(worldIdAddr),
            usdcAddr,
            appId,
            "referral-claim"
        );

        console2.log("NectarBounty deployed at:", address(bounty));
        console2.log("Network:", isMainnet ? "WorldChain Mainnet" : "WorldChain Testnet");

        vm.stopBroadcast();
    }
}
