import hardhatToolboxViemPlugin from "@nomicfoundation/hardhat-toolbox-viem";
import { configVariable, defineConfig ,task} from "hardhat/config";
import { ArgumentType } from "hardhat/types/arguments";
import hardhatVerify from "@nomicfoundation/hardhat-verify";

import hardhatViem from "@nomicfoundation/hardhat-viem";
import hardhatViemAssertions from "@nomicfoundation/hardhat-viem-assertions";
import hardhatNodeTestRunner from "@nomicfoundation/hardhat-node-test-runner";
import hardhatNetworkHelpers from "@nomicfoundation/hardhat-network-helpers";

const deployFundmeTask = task("deploy-fundme", "Deploy and verify FundMe contract")
  .setAction(() => import("./tasks/depoly-fundme.ts"))
  .build();

  const interactFundmeTask = task("interact-fundme", "Interact with FundMe contract")
  .addOption({
    name: "address",
    description: "FundMe contract address (optional, reads from file if omitted)",
    type: ArgumentType.STRING,
    defaultValue: "",
  })
  .setAction(() => import("./tasks/interact-fundme.ts"))
  .build();

export default defineConfig({
  tasks: [deployFundmeTask, interactFundmeTask],
  plugins: [hardhatToolboxViemPlugin, hardhatVerify ,hardhatViem,
    hardhatViemAssertions,
    hardhatNodeTestRunner,
    hardhatNetworkHelpers],
  solidity: {
    profiles: {
      default: {
        version: "0.8.34",
      },
      production: {
        version: "0.8.34",
        settings: {
          optimizer: {
            enabled: true,
            runs: 200,
          },
        },
      },
    },
  },
  networks: {
    hardhatMainnet: {
      type: "edr-simulated",
      chainType: "l1",
    },
    hardhatOp: {
      type: "edr-simulated",
      chainType: "op",
    },
    sepolia: {
      type: "http",
      chainType: "l1",
      chainId: 11155111,
      url: configVariable("SEPOLIA_RPC_URL"),
      accounts: [configVariable("SEPOLIA_PRIVATE_KEY"),configVariable("SEPOLIA_PRIVATE_KEY1")],
    },
    
  },
    verify: {
    etherscan: {
      apiKey: configVariable("ETHERSCAN_API_KEY"),
    },
  },
});
