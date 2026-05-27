import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const AegisVaultModule = buildModule("AegisVaultModule", (m) => {
  const aegisVault = m.contract("AegisVault");

  return { aegisVault };
});

export default AegisVaultModule;
