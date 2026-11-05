import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { network } from "hardhat";

import { parseEther, formatEther } from "viem";
const { viem, networkHelpers } = await network.create();
describe("FundMe", async function () {


    it("test if the owner is the msg.sender", async function () {
        const publicClient = await viem.getPublicClient();

        // 等待部署 FundMe 合约
        const fundMe = await viem.deployContract("FundMe", [360n], {
            confirmations: 1,
        });

        //测试owner是否是msg.sender
        const accounts = await viem.getWalletClients();
        const firstAccount = accounts[0];
        const owner = await fundMe.read.owner();
        assert.equal(owner.toLowerCase(), firstAccount.account.address.toLowerCase());

        const [deployer] = await viem.getWalletClients();


        /***
         * 对于相等性、数组长度等通用 TypeScript 断言，推荐使用 node:assert/strict
         */

        assert.equal(
            owner.toLowerCase(),
            deployer.account.address.toLowerCase()
        );

        /***
         * viem.assertions 本身没有提供“读取状态变量并比较相等”的通用断言方法。
         * 它的设计目标是校验交易行为（如是否 revert、是否触发特定事件、余额变化），而不是做普通的 TypeScript 值比较
         * 
         * 在 Hardhat 3 中使用 viem.assertions.balancesHaveChanged，核心是把它当作一个“余额变化断言器”。
         * 它专门用来验证一笔交易执行后，指定地址的 ETH 余额是否发生了预期数值的变化
         * 
         * 1. revert / revertWith	确认交易回滚，或回滚原因匹配指定字符串
         * 2. revertWithCustomError	确认交易因特定自定义错误而回滚
         * 3. balancesHaveChanged	确认交易执行后，指定地址的 ETH 余额发生了预期数值的变化
         * 4. emit / emitWithArgs	确认交易触发了特定事件，或事件参数匹配
         *  viem.assertions.emitWithArgs 来验证部署交易的事件
         */

        // 把未 await 的交易 Promise 直接传给断言 
        // 验证fund函数
        /**
         * 第一个参数：交易
            可以是未 await 的 sendTransaction 或合约 write 调用 Promise，
            也可以是已经 await 得到的交易哈希。
            传 Promise 的好处是断言函数内部会自己等待交易确认。
            
            第二个参数：余额变化数组
            每个元素包含 address 和 amount：
            amount 单位是 wei，类型是 bigint
            正数表示余额增加，负数表示减少
            数组里可以列出多个地址，分别校验
         */
        await viem.assertions.balancesHaveChanged(
            fundMe.write.fund({ value: parseEther("0.05") }), // 1 ETH
            [
                {
                    address: fundMe.address,
                    amount: 50000000000000000n, // 合约余额 +1 ETH
                },
                {
                    address: deployer.account.address,
                    amount: -50000000000000000n, // 用户余额 -1 ETH（不含 gas）
                },
            ],
        );


        // await viem.assertions.emitWithArgs(fundMe, "FundMeDeployed", {
        //     owner: firstAccount.account.address,
        // });
        console.log("FundMe address:", fundMe.address);
        console.log("First account address:", firstAccount.account.address);
        // assert.equal( fundMe.address, firstAccount.account.address);

        // const deploymentBlockNumber = await publicClient.getBlockNumber();
        // await fundMe.write.fund({ value: parseEther("0.5") });

        // const events = await publicClient.getContractEvents({
        //     address: fundMe.address,
        //     abi: fundMe.abi,
        //     eventName: "FundAmount",
        //     fromBlock: deploymentBlockNumber,
        //     strict: true,

        // });
        //     let total = 0n;
        // for (const event of events) {
        //   total += event.args.amount;
        // }
        // assert.equal(total, await fundMe.read.getBalance());

    });

});