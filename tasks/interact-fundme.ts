
import { parseEther, formatEther } from "viem";

import type { HardhatRuntimeEnvironment } from "hardhat/types/hre";
import type { TaskArguments } from "hardhat/types/tasks";
export default async function (
  taskArguments: TaskArguments,
  hre: HardhatRuntimeEnvironment,
) {
    const { viem } = await hre.network.create();
    const client = await viem.getPublicClient();
    const accounts = await viem.getWalletClients();
    const firstAccount = accounts[0];
    const secondAccount = accounts[1];
    const fundMe = await viem.getContractAt("FundMe", taskArguments.address);
     console.log("FundMe address:", fundMe.address);
    if (!secondAccount) {
        throw new Error("没有配置第二个账户");
    }
    // fund contract with first account
    const txHash1 = await fundMe.write.fund({
        account: firstAccount.account,
        value: parseEther("0.05"),
    });
    await client.waitForTransactionReceipt({ hash: txHash1 });
    
    // check balance of contract
    const balanceOfContractAfterFirstAccount = await client.getBalance({ address: fundMe.address });
    console.log(`Balance of the contract is ${balanceOfContractAfterFirstAccount}`);
    // fund contract with second account
    const txHash2 = await fundMe.write.fund({
        account: secondAccount.account,
        value: parseEther("0.01"),
    });
    await client.waitForTransactionReceipt({ hash: txHash2 });
    // check balance of contract
    const balanceOfContractAfterSecondAccount = await client.getBalance({ address: fundMe.address });
    console.log(`Balance of the contract is ${balanceOfContractAfterSecondAccount}`);
    
    // check mapping 
    
    const firstBalance = await fundMe.read.fundersToAmount([firstAccount.account.address,
    ]);
    const secondBalance = await fundMe.read.fundersToAmount([secondAccount.account.address,
    ]);
    
    console.log(`第一个账户转账：${formatEther(firstBalance)} ETH`);
    console.log(`第二个账户转账：${formatEther(secondBalance)} ETH`);
}