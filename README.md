# Backend Hardhat - Aegis Protocol

Backend blockchain vide et pret pour demarrer l'implementation des smart contracts du projet Aegis Protocol.

## Structure

```txt
backend/
  contracts/          # Smart contracts Solidity
  test/               # Tests TypeScript ou Solidity
  ignition/modules/   # Modules de deploiement Hardhat Ignition
  scripts/            # Scripts utiles
  hardhat.config.ts   # Configuration Hardhat
  package.json        # Dependances backend
  tsconfig.json       # Configuration TypeScript
```

## Commandes

Compiler les contrats :

```bash
npx.cmd hardhat compile
```

Lancer les tests :

```bash
npx.cmd hardhat test
```

Lancer une blockchain locale :

```bash
npx.cmd hardhat node
```

## Prochaine Etape

Creer le contrat principal :

```txt
contracts/AegisVault.sol
```

Puis ajouter les tests dans :

```txt
test/AegisVault.ts
```

ou :

```txt
contracts/AegisVault.t.sol
```

Note Windows : utiliser `npx.cmd` et `npm.cmd` si PowerShell bloque `npx` ou `npm`.
