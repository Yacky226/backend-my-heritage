import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { network } from "hardhat";
import { getAddress } from "viem";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";
const CID = "QmAegisVaultCid";
const UPDATED_CID = "QmUpdatedAegisVaultCid";
const DELAY = 60n;

describe("AegisVault", async function () {
  const { viem } = await network.create();
  const [owner, heir, otherAccount, newHeir] = await viem.getWalletClients();
  const testClient = await viem.getTestClient();

  async function deployAegisVault() {
    return viem.deployContract("AegisVault");
  }

  async function createDefaultVault() {
    const aegisVault = await deployAegisVault();

    await aegisVault.write.createVault([heir.account.address, CID, DELAY]);

    return aegisVault;
  }

  function getVaultField<T>(vault: unknown, field: string, index: number): T {
    const value = vault as Record<string, T>;
    return value[field] ?? value[index.toString()];
  }

  it("creates a vault and stores the expected data", async function () {
    const aegisVault = await deployAegisVault();

    await viem.assertions.emitWithArgs(
      aegisVault.write.createVault([heir.account.address, CID, DELAY]),
      aegisVault,
      "VaultCreated",
      [1n, getAddress(owner.account.address), getAddress(heir.account.address)],
    );

    const vault = await aegisVault.read.getVault([1n]);

    assert.equal(getVaultField<bigint>(vault, "id", 0), 1n);
    assert.equal(getVaultField<string>(vault, "owner", 1), getAddress(owner.account.address));
    assert.equal(getVaultField<string>(vault, "heir", 2), getAddress(heir.account.address));
    assert.equal(getVaultField<string>(vault, "ipfsCid", 3), CID);
    assert.equal(getVaultField<bigint>(vault, "inactivityDelay", 5), DELAY);
    assert.equal(getVaultField<boolean>(vault, "revoked", 6), false);
    assert.equal(getVaultField<boolean>(vault, "claimed", 7), false);
    assert.equal(getVaultField<boolean>(vault, "locked", 8), false);
  });

  it("tracks owner and heir vault IDs", async function () {
    const aegisVault = await deployAegisVault();

    await aegisVault.write.createVault([heir.account.address, CID, DELAY]);
    await aegisVault.write.createVault([newHeir.account.address, UPDATED_CID, DELAY]);

    assert.deepEqual(await aegisVault.read.getOwnerVaults([owner.account.address]), [1n, 2n]);
    assert.deepEqual(await aegisVault.read.getHeirVaults([heir.account.address]), [1n]);
    assert.deepEqual(await aegisVault.read.getHeirVaults([newHeir.account.address]), [2n]);
    assert.equal(await aegisVault.read.getVaultCount(), 2n);
  });

  it("rejects invalid vault creation parameters", async function () {
    const aegisVault = await deployAegisVault();

    await assert.rejects(
      aegisVault.write.createVault([ZERO_ADDRESS, CID, DELAY]),
      /Invalid heir/,
    );

    await assert.rejects(
      aegisVault.write.createVault([owner.account.address, CID, DELAY]),
      /Heir cannot be owner/,
    );

    await assert.rejects(
      aegisVault.write.createVault([heir.account.address, "", DELAY]),
      /IPFS CID required/,
    );

    await assert.rejects(
      aegisVault.write.createVault([heir.account.address, CID, 0n]),
      /Delay required/,
    );
  });

  it("lets the owner ping a vault and blocks non-owners", async function () {
    const aegisVault = await createDefaultVault();
    const beforePingVault = await aegisVault.read.getVault([1n]);
    const beforePing = getVaultField<bigint>(beforePingVault, "lastPing", 4);

    await assert.rejects(
      aegisVault.write.ping([1n], { account: otherAccount.account }),
      /Only vault owner/,
    );

    await aegisVault.write.ping([1n]);

    const afterPingVault = await aegisVault.read.getVault([1n]);
    const afterPing = getVaultField<bigint>(afterPingVault, "lastPing", 4);

    assert.ok(afterPing >= beforePing);
  });

  it("only lets the heir claim after the inactivity delay expires", async function () {
    const aegisVault = await createDefaultVault();

    assert.equal(await aegisVault.read.isClaimable([1n]), false);

    await assert.rejects(
      aegisVault.write.claimVault([1n], { account: heir.account }),
      /Owner still active/,
    );

    await testClient.increaseTime({ seconds: Number(DELAY) + 1 });
    await testClient.mine({ blocks: 1 });

    assert.equal(await aegisVault.read.isClaimable([1n]), true);

    await assert.rejects(
      aegisVault.write.claimVault([1n], { account: otherAccount.account }),
      /Only vault heir/,
    );

    await viem.assertions.emitWithArgs(
      aegisVault.write.claimVault([1n], { account: heir.account }),
      aegisVault,
      "VaultClaimed",
      [1n, getAddress(heir.account.address)],
    );

    const vault = await aegisVault.read.getVault([1n]);

    assert.equal(getVaultField<boolean>(vault, "claimed", 7), true);
    assert.equal(await aegisVault.read.isClaimable([1n]), false);
  });

  it("lets the owner revoke a vault and prevents claim", async function () {
    const aegisVault = await createDefaultVault();

    await aegisVault.write.revokeVault([1n]);

    const vault = await aegisVault.read.getVault([1n]);
    assert.equal(getVaultField<boolean>(vault, "revoked", 6), true);

    await testClient.increaseTime({ seconds: Number(DELAY) + 1 });
    await testClient.mine({ blocks: 1 });

    assert.equal(await aegisVault.read.isClaimable([1n]), false);

    await assert.rejects(
      aegisVault.write.claimVault([1n], { account: heir.account }),
      /Vault revoked/,
    );
  });

  it("updates heir and CID when the vault is not locked", async function () {
    const aegisVault = await createDefaultVault();

    await viem.assertions.emitWithArgs(
      aegisVault.write.updateHeir([1n, newHeir.account.address, UPDATED_CID]),
      aegisVault,
      "VaultHeirUpdated",
      [1n, getAddress(heir.account.address), getAddress(newHeir.account.address)],
    );

    const vault = await aegisVault.read.getVault([1n]);

    assert.equal(getVaultField<string>(vault, "heir", 2), getAddress(newHeir.account.address));
    assert.equal(getVaultField<string>(vault, "ipfsCid", 3), UPDATED_CID);
    assert.deepEqual(await aegisVault.read.getHeirVaults([heir.account.address]), []);
    assert.deepEqual(await aegisVault.read.getHeirVaults([newHeir.account.address]), [1n]);
  });

  it("updates only the CID for the owner", async function () {
    const aegisVault = await createDefaultVault();

    await aegisVault.write.updateCid([1n, UPDATED_CID]);

    const vault = await aegisVault.read.getVault([1n]);

    assert.equal(getVaultField<string>(vault, "ipfsCid", 3), UPDATED_CID);

    await assert.rejects(
      aegisVault.write.updateCid([1n, CID], { account: otherAccount.account }),
      /Only vault owner/,
    );
  });

  it("locks a vault and prevents future heir updates", async function () {
    const aegisVault = await createDefaultVault();

    await aegisVault.write.lockVault([1n]);

    const vault = await aegisVault.read.getVault([1n]);
    assert.equal(getVaultField<boolean>(vault, "locked", 8), true);

    await assert.rejects(
      aegisVault.write.updateHeir([1n, newHeir.account.address, UPDATED_CID]),
      /Vault locked/,
    );
  });
});
