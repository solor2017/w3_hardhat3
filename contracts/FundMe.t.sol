// SPDX-License-Identifier: SEE LICENSE IN LICENSE
pragma solidity ^0.8;
import{ FundMe } from "./FundMe.sol";
import {Test} from "forge-std/Test.sol";

contract FundMeTest is Test {
    FundMe fundMe;

    function setUp() public {
        fundMe = new FundMe(2);
    }

    function testFund() public {
        //vm.deal(address account, uint256 newBalance)。调用后，account 地址的 ETH 余额会立刻变成你指定的 newBalance（单位是 wei）
        vm.deal(address(this), 100 ether);
        fundMe.fund{value: 0.05 ether}();
        assertEq(fundMe.fundersToAmount(address(this)), 0.05 ether);
    }
}
