//使用viem构建部署和验证脚本
import hre from "hardhat";
import { verifyContract,type VerifyContractArgs,} from "@nomicfoundation/hardhat-verify/verify";
import { network } from "hardhat";
import { parseEther, formatEther } from "viem";

const { viem, networkName, networkConfig } = await network.create();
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
    await verifyFundMe(fundMe.address, [360n], "blockscout")
    console.log(`The contract at ${fundMe.address} has already been verified on Blockscout`);
    await verifyFundMe(fundMe.address, [360n], "sourcify")
    console.log(`The contract at ${fundMe.address} has already been verified on Sourcify`);
    const balance = await fundMe.read.getBalance();
    console.log("FundMe balance:", balance);
} else {
    console.log("verification skipped..")
}
// const accounts = await viem.getWalletClients();
//     for (const account of accounts) {
//     console.log(account.account.address);
// }
// viem、fundMe 已初始化，publicClient 用于等待交易确认
const accounts = await viem.getWalletClients();
const firstAccount = accounts[0];
const secondAccount = accounts[1];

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

async function verifyFundMe(
    fundMeAddr: string,
    args: unknown[],
    provider: NonNullable<VerifyContractArgs["provider"]>,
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
