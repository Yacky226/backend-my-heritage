//SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract LearningVault{
  address public owner;
  address public heir;
  string  public ipfsCid;

  constructor(){
    owner=msg.sender;
  }

  function setVault(address  _heir, string calldata _ifsCid) external{

    require(msg.sender==owner,"Only owner can set the vault");
    require(_heir!=address(0),"Heir address cannot be zero");
    require(bytes(_ifsCid).length>0,"IPFS CID cannot be empty");

    heir=_heir;
    ipfsCid=_ifsCid;

  }

  
  function getVault() external view returns(address, string memory){
    return (heir, ipfsCid);
  }

}