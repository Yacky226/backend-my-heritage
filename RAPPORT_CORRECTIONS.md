# Rapport De Correction - Hardhat Backend

## Contexte

Lors de l'execution des tests du backend avec Hardhat, la commande suivante a ete lancee :

```bash
npx hardhat test
```

Elle a produit une erreur liee au plugin Hardhat utilise dans le projet.

## Erreur Initiale

```txt
Error HHE201: Plugin "hardhat-toolbox-viem" is missing a peer dependency "@nomicfoundation/hardhat-keystore".
```

Cette erreur indique que le plugin `@nomicfoundation/hardhat-toolbox-viem` etait bien installe, mais que certaines dependances obligatoires attendues par ce plugin etaient absentes du projet.

## Cause Du Probleme

Le fichier `package.json` contenait deja :

```txt
@nomicfoundation/hardhat-toolbox-viem
hardhat
viem
```

Cependant, le plugin `hardhat-toolbox-viem` depend aussi de plusieurs packages Hardhat installes comme peer dependencies. Ces packages doivent etre ajoutes explicitement dans le projet.

## Corrections Apportees

Les dependances manquantes suivantes ont ete installees :

```txt
@nomicfoundation/hardhat-keystore
@nomicfoundation/hardhat-network-helpers
@nomicfoundation/hardhat-node-test-runner
@nomicfoundation/hardhat-viem
@nomicfoundation/hardhat-viem-assertions
@nomicfoundation/hardhat-verify
@nomicfoundation/ignition-core
```

Commande utilisee :

```bash
npm.cmd install --save-dev @nomicfoundation/hardhat-keystore @nomicfoundation/hardhat-network-helpers @nomicfoundation/hardhat-node-test-runner @nomicfoundation/hardhat-viem @nomicfoundation/hardhat-viem-assertions @nomicfoundation/hardhat-verify @nomicfoundation/ignition-core
```

## Particularite Windows / PowerShell

Sur cette machine, PowerShell bloque l'execution des scripts `npm.ps1` et `npx.ps1` avec une erreur de politique d'execution.

Pour contourner ce probleme sans modifier la configuration systeme Windows, il faut utiliser :

```bash
npm.cmd
npx.cmd
```

Exemple :

```bash
npx.cmd hardhat test
```

Il est aussi possible d'executer les commandes depuis `cmd.exe` au lieu de PowerShell.

## Verification Apres Correction

La commande suivante a ete executee :

```bash
npx.cmd hardhat test
```

Resultat obtenu :

```txt
Compiled 2 Solidity files with solc 0.8.28

Running Solidity tests

  contracts/Counter.t.sol:CounterTest
    ✔ test_InitialValue()
    ✔ test_IncByZero()
    ✔ testFuzz_Inc(uint8)

Running node:test tests

  Counter
    ✔ Should emit the Increment event when calling the inc() function
    ✔ The sum of the Increment events should match the current value

5 passing
```

## Conclusion

La configuration Hardhat du backend est maintenant fonctionnelle. Les contrats se compilent correctement et les tests Solidity ainsi que les tests TypeScript s'executent sans erreur.

Pour les prochaines commandes dans ce backend, utiliser de preference :

```bash
npx.cmd hardhat test
npx.cmd hardhat compile
npx.cmd hardhat node
```

Cela evitera les blocages PowerShell lies aux scripts non signes.

---

# Journal D'Apprentissage - Premiere Integration Blockchain

## Objectif

L'objectif de cette phase etait de commencer l'apprentissage blockchain avec une progression simple avant de passer au vrai contrat final `AegisVault`.

Au lieu de developper directement tout le systeme d'heritage numerique, nous avons commence par un contrat minimal appele `LearningVault`.

Ce contrat sert a comprendre :

- la creation d'un smart contract Solidity ;
- le stockage de donnees on-chain ;
- l'utilisation de `msg.sender` ;
- les restrictions avec `require` ;
- les tests Hardhat avec Viem ;
- le deploiement local avec Hardhat Ignition.

## 1. Nettoyage Du Backend

Le backend Hardhat contenait au depart les fichiers d'exemple du template `Counter`.

Les fichiers d'exemple ont ete retires du projet :

```txt
contracts/Counter.sol
contracts/Counter.t.sol
test/Counter.ts
ignition/modules/Counter.ts
scripts/send-op-tx.ts
artifacts/
cache/
```

Le but etait de repartir sur un backend vide, propre et dedie au projet Aegis Protocol.

Les dossiers conserves sont :

```txt
contracts/
test/
ignition/modules/
scripts/
```

## 2. Creation Du Premier Contrat : LearningVault

Un premier contrat d'apprentissage a ete cree :

```txt
contracts/LearningVault.sol
```

Role du contrat :

- stocker l'adresse du proprietaire ;
- stocker l'adresse d'un heritier ;
- stocker un CID IPFS ;
- permettre uniquement au proprietaire de modifier le vault.

Elements Solidity appris :

```solidity
address public owner;
address public heir;
string public ipfsCid;
```

Le `constructor` initialise le proprietaire :

```solidity
constructor() {
    owner = msg.sender;
}
```

La fonction principale du contrat est :

```solidity
function setVault(address _heir, string calldata _ifsCid) external
```

Elle verifie :

- que l'appelant est le proprietaire ;
- que l'adresse de l'heritier n'est pas nulle ;
- que le CID IPFS n'est pas vide.

## 3. Tests Du Contrat

Un fichier de test a ete ajoute :

```txt
test/LearningVault.ts
```

Les tests verifient :

- le deployeur devient bien `owner` ;
- le proprietaire peut enregistrer un heritier et un CID ;
- un autre compte ne peut pas modifier le vault ;
- une adresse heritier nulle est refusee ;
- un CID vide est refuse.

Commande utilisee :

```bash
npx.cmd hardhat test
```

Resultat obtenu :

```txt
5 passing
```

Conclusion : le premier contrat compile et son comportement de base est valide par les tests.

## 4. Module De Deploiement Hardhat Ignition

Un module de deploiement a ete cree :

```txt
ignition/modules/LearningVault.ts
```

Son role est de deployer le contrat `LearningVault` avec Hardhat Ignition.

Structure du module :

```ts
import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const LearningVaultModule = buildModule("LearningVaultModule", (m) => {
  const learningVault = m.contract("LearningVault");

  return { learningVault };
});

export default LearningVaultModule;
```

## 5. Configuration Du Reseau Localhost

Le reseau local `localhost` a ete ajoute dans :

```txt
hardhat.config.ts
```

Configuration ajoutee :

```ts
localhost: {
  type: "http",
  chainType: "l1",
  url: "http://127.0.0.1:8545",
}
```

Ce reseau permet de deployer sur une blockchain locale lancee avec :

```bash
npx.cmd hardhat node
```

## 6. Deploiement Local

Le contrat a ete deploye localement avec :

```bash
npx hardhat ignition deploy ignition/modules/LearningVault.ts --network localhost
```

Resultat :

```txt
LearningVaultModule#LearningVault - 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

Adresse locale du contrat :

```txt
0x5FbDB2315678afecb367f032d93F642f64180aa3
```

Cette adresse sera utilisee par le frontend pour lire et ecrire dans le contrat.

## 7. Prochaine Etape

La prochaine phase consiste a connecter le frontend React au contrat local.

Etapes a faire cote frontend :

1. Creer un dossier :

```txt
src/contracts/
```

2. Ajouter l'adresse du contrat :

```txt
src/contracts/addresses.ts
```

3. Copier l'ABI depuis le backend :

```txt
backend/artifacts/contracts/LearningVault.sol/LearningVault.json
```

vers :

```txt
My-Heritage/src/contracts/LearningVault.json
```

4. Installer les dependances Web3 :

```bash
npm.cmd install wagmi viem @tanstack/react-query
```

5. Configurer Wagmi/Viem dans le frontend.

6. Lire les valeurs `owner`, `heir` et `ipfsCid` depuis React.

7. Appeler `setVault` depuis React via MetaMask.

## Resume De La Progression

Etat actuel :

- backend Hardhat nettoye ;
- premier contrat Solidity cree ;
- tests du contrat ecrits ;
- tests valides ;
- module Ignition cree ;
- reseau local configure ;
- contrat deploye localement ;
- adresse du contrat obtenue.

Prochain objectif :

```txt
Connecter le frontend React au contrat LearningVault.
```

---

# Journal D'Apprentissage - Connexion Wallet Cote Frontend

## Objectif

L'objectif de cette phase est de remplacer progressivement les donnees mockees du frontend par une vraie connexion Web3.

Avant cette etape, le frontend simulait une connexion wallet avec de fausses adresses. Maintenant, l'application commence a utiliser Wagmi et Viem pour se connecter a un vrai wallet comme MetaMask.

## 1. Installation Des Dependances Frontend

Les dependances Web3 installees cote frontend sont :

```txt
wagmi
viem
@tanstack/react-query
```

Le role de chaque dependance :

- `wagmi` : hooks React pour connecter le wallet et interagir avec la blockchain ;
- `viem` : librairie Ethereum moderne utilisee par Wagmi ;
- `@tanstack/react-query` : gestion du cache, des mutations et des requetes asynchrones utilisees par Wagmi.

## 2. Ajout Des Providers Dans React

Le fichier suivant a ete mis a jour :

```txt
My-Heritage/src/main.tsx
```

L'application est maintenant entouree par :

```tsx
<WagmiProvider config={wagmiConfig}>
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>
</WagmiProvider>
```

Cela permet a tous les composants React d'utiliser les hooks Wagmi.

## 3. Configuration Wagmi

Un fichier de configuration Web3 a ete cree :

```txt
My-Heritage/src/web3/config.ts
```

Il configure :

- le reseau Hardhat local ;
- le RPC local `http://127.0.0.1:8545` ;
- le connecteur injected, utilise par MetaMask.

Configuration actuelle :

```ts
import { http, createConfig } from 'wagmi';
import { hardhat } from 'wagmi/chains';
import { injected } from 'wagmi/connectors';

export const wagmiConfig = createConfig({
  chains: [hardhat],
  connectors: [injected()],
  transports: {
    [hardhat.id]: http('http://127.0.0.1:8545'),
  },
});
```

## 4. Adresse Du Contrat Cote Frontend

L'adresse locale du contrat deploye a ete ajoutee dans le frontend :

```txt
My-Heritage/src/contracts/address.ts
```

Adresse utilisee :

```txt
0x5FbDB2315678afecb367f032d93F642f64180aa3
```

Cette adresse correspond au contrat `LearningVault` deploye sur le reseau Hardhat local.

## 5. ABI Du Contrat

L'ABI du contrat `LearningVault` a ete copiee depuis le backend :

```txt
backend/artifacts/contracts/LearningVault.sol/LearningVault.json
```

vers le frontend :

```txt
My-Heritage/src/contracts/LearningVault.json
```

L'ABI permettra au frontend de connaitre les fonctions disponibles dans le contrat :

- `owner`
- `heir`
- `ipfsCid`
- `setVault`
- `getVault`

## 6. Mise A Jour Du Hook Wallet

Le fichier concerne est :

```txt
My-Heritage/src/hooks/useWallet.tsx
```

Avant, ce hook simulait une connexion wallet avec :

- de fausses adresses ;
- un faux delai de connexion ;
- une fausse signature ;
- un reseau mocke.

Maintenant, le hook doit utiliser Wagmi pour fournir une vraie connexion wallet.

## 7. Adaptation A Wagmi v3

La version installee de Wagmi est :

```txt
wagmi v3.6.15
```

Dans cette version, certains anciens noms sont marques comme deprecated :

```txt
useAccount
connectors
connectAsync
disconnect
signMessageAsync
```

Il faut utiliser les nouveaux hooks et nouvelles proprietes :

```txt
useConnection
useConnectors
useConnect
useDisconnect
useSignMessage
mutate
mutateAsync
```

Correspondance importante :

```txt
useAccount        -> useConnection
connectors        -> useConnectors()
connectAsync      -> connectMutation.mutateAsync
disconnect        -> disconnectMutation.mutate
signMessageAsync  -> signMessageMutation.mutateAsync
```

## 8. Role Du Hook useWallet

Le hook `useWallet` sert d'adaptateur entre Wagmi et l'application.

Wagmi expose des concepts techniques :

```txt
connection
connector
chainId
mutation
```

L'application a besoin d'une API plus simple :

```txt
wallet.connected
wallet.address
wallet.provider
wallet.network
connectWallet()
disconnectWallet()
signMessageSimulated()
```

Le hook permet donc de garder les composants existants sans les connecter directement a Wagmi.

## 9. Etat Actuel

Etat de l'integration frontend :

- providers Wagmi ajoutes ;
- QueryClientProvider ajoute ;
- configuration Hardhat local ajoutee ;
- adresse du contrat ajoutee ;
- ABI du contrat copiee ;
- hook wallet en cours de migration vers Wagmi v3.

## 10. Prochaine Etape

Une fois la connexion wallet testee avec MetaMask, la prochaine phase sera :

```txt
Lire les donnees du contrat LearningVault depuis React.
```

Fonctions a lire :

```txt
owner()
heir()
ipfsCid()
getVault()
```

Puis, dans une seconde etape :

```txt
Appeler setVault() depuis le frontend.
```
