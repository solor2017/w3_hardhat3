import { task } from "hardhat/config";
import { definePlugin } from "hardhat/plugins";

import { verifyContract,type VerifyContractArgs,} from "@nomicfoundation/hardhat-verify/verify";
import type { HardhatRuntimeEnvironment } from "hardhat/types/hre";
import type { TaskArguments } from "hardhat/types/tasks";


export default async function (
  taskArguments: TaskArguments,
  hre: HardhatRuntimeEnvironment,
) {
   const { viem, networkName, networkConfig } = await hre.network.create();
   const client = await viem.getPublicClient();
   
   console.log(`Deploying FundMe to ${networkName}...`);
   // 部署 FundMe 合约
   const fundMe = await viem.deployContract("FundMe", [360n], {
       confirmations: 5,
   });
   console.log("FundMe address:", fundMe.address);
   
   
   // verify fundme
   const chainId = networkConfig.chainId;
   console.log("Sepolia configured chainId:", chainId);
   
   if (chainId === 11155111) {
       console.log("Waiting for 5 confirmations")
       await verifyFundMe(fundMe.address, [360n], "blockscout", hre)
       console.log(`The contract at ${fundMe.address} has already been verified on Blockscout`);
       await verifyFundMe(fundMe.address, [360n], "sourcify", hre)
       console.log(`The contract at ${fundMe.address} has already been verified on Sourcify`);
       const balance = await fundMe.read.getBalance();
       console.log("FundMe balance:", balance);
   } else {
       console.log("verification skipped..")
   }
    }


async function verifyFundMe(
    fundMeAddr: string,
    args: unknown[],
    provider: NonNullable<VerifyContractArgs["provider"]>,
    hre: typeof import("hardhat").default,
) {
    await verifyContract(
  {
    address: fundMeAddr,
    constructorArgs: args,
    provider,
  },
  hre,
);
}
