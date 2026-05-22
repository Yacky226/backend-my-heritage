import { buildModule } from "@nomicfoundation/ignition-core";

const LearningVaultModule = buildModule("LearningVaultModule", (m) => {
  const learningVault = m.contract("LearningVault");
  return { learningVault };
});

export default LearningVaultModule;
