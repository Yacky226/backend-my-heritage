import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { network } from "hardhat";
import { getAddress } from "viem";

describe("LearningVault", async function () {
  
  const { viem } = await network.create();
  const [owner, heir, otherAccount] = await viem.getWalletClients();

  it("sets the deployer as the owner", async function () {
    const vault = await viem.deployContract("LearningVault");

    assert.equal(await vault.read.owner(), getAddress(owner.account.address));
  });

  it("lets the owner save an heir and an IPFS CID", async function () {
    const vault = await viem.deployContract("LearningVault");
    const cid = "QmLearningVaultCid";

    await vault.write.setVault([heir.account.address, cid]);

    assert.equal(await vault.read.heir(), getAddress(heir.account.address));
    assert.equal(await vault.read.ipfsCid(), cid);
    assert.deepEqual(await vault.read.getVault(), [
      getAddress(heir.account.address),
      cid,
    ]);
  });

  it("rejects updates from a non-owner account", async function () {
    const vault = await viem.deployContract("LearningVault");

    await assert.rejects(
      vault.write.setVault([heir.account.address, "QmUnauthorizedCid"], {
        account: otherAccount.account,
      }),
      /Only owner can set the vault/,
    );
  });

  it("rejects a zero address heir", async function () {
    const vault = await viem.deployContract("LearningVault");

    await assert.rejects(
      vault.write.setVault([
        "0x0000000000000000000000000000000000000000",
        "QmInvalidHeirCid",
      ]),
      /Heir address cannot be zero/,
    );
  });

  it("rejects an empty IPFS CID", async function () {
    const vault = await viem.deployContract("LearningVault");

    await assert.rejects(
      vault.write.setVault([heir.account.address, ""]),
      /IPFS CID cannot be empty/,
    );
  });
});
