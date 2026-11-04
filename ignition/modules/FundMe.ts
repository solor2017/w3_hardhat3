import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";
import { parseEther, formatEther } from "viem";
//depoly后，Ignition 会按模块定义的步骤先部署 FundMe，然后自动调用：fund 函数注入资金
export default buildModule("FundMeModule", (m) => {
  const fundMe = m.contract("FundMe", [360n]);

  m.call(fundMe, "fund", [], { value: parseEther("0.05") });
  m.staticCall(fundMe, "getBalance");
  return { fundMe };
});