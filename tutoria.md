# 		用hardhat3构建项目并部署验证测试

**hardhat2官方接口很多已经废弃，在depoly和verify时有些接口调不了，对于hardhat2构建的项目，官方有迁移文档https://hardhat.org/docs/hardhat3/migration**

## 1.确认开发环境,3要求node版本大于22.13.0

> node --version
>
> npx --version



## 2.建议先npm初始化工程

> npm init
>
> mkdir hardhat-tutorial
>
> cd hardhat-tutorial
>
> npx hardhat --init

## 3.写合约

contracts/Counter.sol

```solidity
// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.34;

contract Counter {
  uint public x;
  //todo
  }
```

## 4.部署

Hardhat 的灵活性允许您以多种方式部署智能合约。我们还提供官方部署方案：Hardhat Ignition，我们强烈推荐使用该方案。

在本节中，我们将准备部署和初始化 Sepolia 合约的常用设置和配置，后续两篇指南将介绍：

配置ETH账户：使用 Alchemy 等服务获取 Sepolia RPC URL，并通过他们的水龙头获取一些 Sepolia ETH。

在hardhat.config.ts配置如下

```json
  networks: {
    sepolia: {
      type: "http",
      chainType: "l1",
      url: configVariable("SEPOLIA_RPC_URL"),
      accounts: [configVariable("SEPOLIA_PRIVATE_KEY")],
    },
    
  },
```

将所需密钥存储在 Hardhat Keystore 中 如果您在按照其他指南操作时没有执行此操作，请使用 hardhat-keystore 插件将 SEPOLIA_RPC_URL 和 SEPOLIA_PRIVATE_KEY 的值存储到加密密钥库中。

```bat
npx hardhat keystore set SEPOLIA_PRIVATE_KEY
npx hardhat keystore set SEPOLIA_PRIVATE_KEY
```



### 4.1使用 Hardhat Ignition部署合约

Hardhat Ignition 是一个用于部署智能合约的声明式系统。它已在 Hardhat 2 中提供，并已被众多项目采用。Hardhat 3 中的 API 没有变化：如果您熟悉 Hardhat 2，就不会遇到任何意外。

使用 Hardhat Ignition，您可以定义要部署的智能合约实例，以及要对其执行的任何操作。这些定义会被分组到 Ignition 模块中，然后系统会分析这些模块并以最高效的方式执行。这包括并行发送独立交易、从错误中恢复以及恢复中断的部署。

ignition/modules/Counter.ts

```javascript
import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("CounterModule", (m) => {
  const counter = m.contract("Counter");
  //m.call(counter, "incBy", [5n]);
  return { counter };
});
```

这里我们使用 `buildModule` 函数构建一个 Ignition 模块，该模块声明要部署 Counter 合约。

定义模块并不会执行部署，它只是声明部署的格式。Ignition 会分析该格式，并创建一个计划，按正确的顺序执行每个操作。

部署模块

```bat
npx hardhat ignition deploy ignition/modules/Counter.ts --network sepolia
```

您需要先输入密钥库密码并确认部署。

然后，Ignition 将执行部署，显示进度并在完成后退出。

它还会将部署结果存储在 ignition/deployments/chain-11155111 目录中。我们建议您提交 ignition/deployments/<deployment-id> 目录以进行部署版本控制，并确保您始终可以重现和验证部署结果。

使用 Ignition 的优势之一在于，您可以通过添加新模块和修改现有模块来扩展部署系统。 例如，让我们在上面的模块中添加对 `inc()` 的调用：

如果我们再次运行完全相同的命令，Ignition 将明白它不需要重新部署所有内容，而只需要执行对 inc() 的调用.

以上只是对 Ignition 的简要介绍。它还有更多功能：

- 它可以从多种类型的网络错误中恢复

- 自动为卡住的交易增加 gas 费用

- 检测并恢复从网络中丢失的交易

- 从 nonce 管理问题中恢复

- 允许您将大型部署组织成多个模块

- 自动在 Etherscan 上验证您的合约

- 允许您查看模块的图形化表示，以便准确了解即将部署的内容


您可以在 TypeScript 测试中使用它来测试集成和部署模块本身

要了解更多信息，请查看 Hardhat Ignition 文档。

> **对于绝大多数新项目，尤其是稍具规模或有正式部署需求的项目，Hardhat Ignition 是更好的选择。** 官方也明确将其定位为推荐的部署方案。只有在部署逻辑极其简单、或需要高度动态生成部署参数的特殊场景下，手写脚本才更合适

### 4.2 使用脚本部署智能合约

如何使用 viem 和 ethers.js 运行与示例项目中包含的 Ignition 模块相同的部署。

官方推荐viem

scripts/deploy-counter.ts

要使用 viem 构建部署脚本

```javascript
import { network } from "hardhat";

const { viem, networkName } = await network.create();
const client = await viem.getPublicClient();
console.log(`Deploying Counter to ${networkName}...`);
const counter = await viem.deployContract("Counter");
console.log("Counter address:", counter.address);
console.log("Calling counter.incBy(5)");
const tx = await counter.write.incBy([5n]);
console.log("Waiting for the counter.incBy(5) tx to confirm");
await client.waitForTransactionReceipt({ hash: tx, confirmations: 1 });
console.log("Deployment successful!");
```

要使用 Ethers 构建部署脚本

```javascript
import { network } from "hardhat";

const { ethers, networkName } = await network.create();
console.log(`Deploying Counter to ${networkName}...`);
const counter = await ethers.deployContract("Counter");
console.log("Waiting for the deployment tx to confirm");
await counter.waitForDeployment();
console.log("Counter address:", await counter.getAddress());
console.log("Calling counter.incBy(5)");
const tx = await counter.incBy(5n);
console.log("Waiting for the counter.incBy(5) tx to confirm");
await tx.wait();
console.log("Deployment successful!");
```

部署

```bat
npx hardhat run scripts/deploy-counter.ts --build-profile production --network sepolia
```

使用脚本部署的缺点

对于像这里展示的简单场景，使用脚本部署可能很简单，但对于中型和大型项目来说，其扩展性并不理想。

一些问题包括：

- 脚本无法自动从错误中恢复

- 脚本在更新或修复后无法恢复部署（所有内容都会重新部署！）

- 脚本没有标准化的格式来跟踪和版本控制部署结果

- 脚本难以与 TypeScript 测试集成

## 5.验证

智能合约验证用于证明已部署合约的字节码源自特定的源代码。这使得用户和工具能够在 Etherscan 和 Blockscout 等区块浏览器以及 Sourcify 等验证服务上查看原始源代码。

在本指南中，您将学习如何使用 hardhat-verify 插件验证您的合约。

安装插件

```bat
npm add --save-dev @nomicfoundation/hardhat-verify
```

将插件添加到 Hardhat 配置中的插件列表中（参考4.1使用 hardhat-keystore插件将键值对存储到加密密钥库中或参考https://hardhat.org/docs/guides/configuration-variables）

> 要验证 Blockscout 和 Sourcify 上的合约，您无需设置 API 密钥或任何配置。
>
> 您还可以通过将区块浏览器的 enabled 属性设置为 false 来禁用它。例如，您可以像这样禁用 Blockscout 验证：

```javascript
import { defineConfig } from "hardhat/config";
import hardhatVerify from "@nomicfoundation/hardhat-verify";

export default defineConfig({
  plugins: [
    hardhatVerify,
    // ...other plugins...
  ],
  // ...other config...
}); 
verify: {
    etherscan: {
      apiKey: configVariable("ETHERSCAN_API_KEY"),
    },
    blockscout: {
      enabled: false,
    },
  },
```

验证

```javascript
npx hardhat verify --network sepolia 0x1234567890... "Hello" 1000
$env:HTTPS_PROXY="http://127.0.0.1:7897"
npx hardhat ignition deploy ignition/modules/FundMe.ts --network sepolia --verify --deployment-id FundMe-v3
```

## 6.测试



编写合约交互脚本

1 准备好两个账户

2 调用fund函数

3 查看balance





## 7.hardhat task

Hardhat 的核心是一个任务运行器，可帮助您自动化开发工作流程。它内置了编译和测试等任务，您也可以添加自定义任务。

我们将第六步骤里的测试脚本，用task的模式对脚本进行拆分

```bat
npx hardhat depoly-fundme --network sepolia
npx hardhat interact-fundme --network sepolia --address 0x85ae50ec880....
```



