import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseEther, formatEther } from "viem";
import { network } from "hardhat";

describe("FundMe", async function()  {
    const {viem} = await network.create();
    const publicClient = await viem.getPublicClient();
    it("should fund and withdraw correctly", async function()  {

        const fundMe = await viem.deployContract("FundMe", [360n]);
        const deploymentBlockNumber = await publicClient.getBlockNumber();
        await fundMe.write.fund({ value: parseEther("0.5") });

        const events = await publicClient.getContractEvents({
            address: fundMe.address,
            abi: fundMe.abi,
            eventName: "FundAmount",
            fromBlock: deploymentBlockNumber,
            strict: true,

        });
        let total = 0n;
    for (const event of events) {
      total += event.args.amount;
    }
    assert.equal(total, await fundMe.read.getBalance());
    });
    
});