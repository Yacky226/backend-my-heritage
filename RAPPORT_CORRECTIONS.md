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

---

# Journal D'Apprentissage - Lecture Et Ecriture Du Contrat Depuis React

## Objectif

Cette phase consiste a connecter le frontend React au contrat `LearningVault` deploye localement.

Le but est de remplacer petit a petit les donnees mockees par des donnees reelles lues depuis la blockchain.

Contrat cible :

```txt
LearningVault
```

Adresse locale :

```txt
0x5FbDB2315678afecb367f032d93F642f64180aa3
```

## 1. Creation Du Hook useLearningVault

Un hook dedie a l'interaction avec le contrat a ete cree :

```txt
My-Heritage/src/hooks/useLearningVault.ts
```

Ce hook centralise les appels au smart contract.

Son role :

- lire le proprietaire du contrat ;
- lire l'adresse de l'heritier ;
- lire le CID IPFS ;
- preparer l'ecriture dans le contrat avec `setVault` ;
- exposer les etats de chargement, erreur et confirmation.

## 2. Lecture Du Contrat

La lecture se fait avec le hook Wagmi :

```ts
useReadContract
```

Fonctions lues :

```txt
owner()
heir()
ipfsCid()
```

Chaque lecture retourne une query separee :

```txt
ownerQuery
heirQuery
ipfsCidQuery
```

Ces queries permettent de recuperer :

- `data`
- `isLoading`
- `error`
- `refetch`

Le hook retourne ensuite des donnees simples pour le reste de l'application :

```ts
owner
heir
ipfsCid
isLoading
error
refetch
```

## 3. Affichage Temporaire Dans Le Dashboard

Pour tester rapidement la lecture blockchain, les donnees du contrat ont ete affichees temporairement dans :

```txt
My-Heritage/src/pages/Dashboard.tsx
```

Donnees affichees :

```txt
Owner
Heir
IPFS CID
```

Cette integration est temporaire. Plus tard, elle sera deplacee vers les vraies pages metier :

```txt
CreateVault.tsx
Vaults.tsx
HeirInbox.tsx
```

## 4. Preparation De L'Ecriture setVault

La prochaine fonction a connecter est :

```solidity
setVault(address _heir, string calldata _ifsCid)
```

Cote React, elle permettra d'envoyer une transaction MetaMask pour modifier :

```txt
heir
ipfsCid
```

Le hook Wagmi utilise pour ecrire dans le contrat est :

```ts
useWriteContract
```

Le hook utilise pour attendre la confirmation de transaction est :

```ts
useWaitForTransactionReceipt
```

## 5. Important : Changement D'API Wagmi v3

Avec Wagmi v3, certains anciens alias sont marques comme deprecated.

Pour l'ecriture de contrat, l'ancien appel etait :

```ts
writeContract.writeContractAsync(...)
```

Mais dans Wagmi v3, il faut utiliser :

```ts
writeContractMutation.mutateAsync(...)
```

Convention a retenir :

```txt
writeContractAsync -> mutateAsync
writeContract      -> mutate
```

Exemple recommande :

```ts
const writeContractMutation = useWriteContract();

const setVault = async (heirAddress: Address, cid: string) => {
  return writeContractMutation.mutateAsync({
    address: LEARNING_VAULT_ADDRESS,
    abi: learningVaultAbi,
    functionName: 'setVault',
    args: [heirAddress, cid],
  });
};
```

## 6. Suivi De La Transaction

Apres l'envoi d'une transaction, Wagmi retourne un hash.

Ce hash est disponible avec :

```ts
writeContractMutation.data
```

Il peut etre passe a :

```ts
useWaitForTransactionReceipt
```

pour savoir si la transaction est :

- en attente ;
- confirmee ;
- en erreur.

Etats utiles :

```ts
isWriting
writeHash
isConfirming
isConfirmed
writeError
```

## 7. Prochaine Etape

La prochaine etape pratique est d'ajouter un petit formulaire temporaire dans `Dashboard.tsx` pour appeler :

```txt
setVault()
```

Champs du formulaire :

```txt
Heir address
IPFS CID
```

Adresse heritier de test possible :

```txt
0x70997970C51812dc3A010C7d01b50e0d17dc79C8
```

CID de test possible :

```txt
QmLearningVaultCid
```

Une fois cette transaction validee, le frontend devra relire le contrat et afficher les nouvelles valeurs.

## Resume De Cette Phase

Etat actuel :

- le frontend connait l'adresse du contrat ;
- le frontend connait l'ABI du contrat ;
- un hook `useLearningVault` existe ;
- la lecture on-chain est preparee ;
- l'ecriture `setVault` est en cours d'ajout ;
- l'API Wagmi v3 a ete adaptee pour eviter `writeContractAsync`.

Prochain objectif :

```txt
Envoyer une premiere transaction setVault depuis React.
```

---

# Journal D'Apprentissage - MetaMask, Compte Hardhat Et Premiere Transaction

## Objectif

Cette phase a permis de comprendre comment utiliser MetaMask avec une blockchain locale Hardhat.

Le but etait de pouvoir signer une transaction depuis le frontend React vers le contrat local `LearningVault`.

## 1. Probleme Rencontre : Fonds Insuffisants

Lors de la tentative de transaction depuis MetaMask, l'erreur suivante est apparue :

```txt
Fonds insuffisants
Vous n'avez pas assez de ETH sur votre compte pour payer les frais de reseau.
```

Cause :

- le compte MetaMask connecte etait une adresse personnelle ou une adresse non financee sur le reseau local Hardhat ;
- sur une blockchain locale, seuls les comptes generes par `npx.cmd hardhat node` possedent automatiquement des faux ETH.

## 2. Solution : Importer Un Compte Hardhat Dans MetaMask

La commande suivante affiche les comptes locaux Hardhat :

```bash
npx.cmd hardhat node
```

Le premier compte Hardhat est generalement :

```txt
0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
```

Sa cle privee de developpement est :

```txt
0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

Cette cle a ete importee dans MetaMask via :

```txt
Importer un compte -> Cle privee
```

Important :

```txt
Cette cle est publique et uniquement destinee au developpement local.
Ne jamais l'utiliser sur un vrai reseau.
```

## 3. Probleme Rencontre : Application Encore Connectee A L'Ancienne Adresse

Apres l'import du compte Hardhat, l'application React etait encore connectee a l'ancienne adresse MetaMask.

Cause :

- MetaMask garde les sites connectes avec les comptes precedemment autorises ;
- `localhost:5173` etait encore associe a l'ancien compte.

Solution :

1. Ouvrir MetaMask.
2. Aller dans les sites connectes.
3. Deconnecter le site :

```txt
localhost:5173
```

4. Recharger le frontend.
5. Reconnecter MetaMask.
6. Selectionner le compte Hardhat importe.

Compte attendu :

```txt
0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
```

## 4. Pourquoi Ce Compte Est Important

Le contrat `LearningVault` definit le proprietaire dans le constructeur :

```solidity
constructor() {
    owner = msg.sender;
}
```

Le compte qui deploye le contrat devient donc `owner`.

La fonction `setVault` contient :

```solidity
require(msg.sender == owner, "Only owner can set the vault");
```

Donc seul le compte deployeur peut appeler `setVault`.

Sur le reseau local Hardhat, le deployeur est generalement le compte :

```txt
0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
```

## 5. Resultat

Apres import du compte Hardhat et reconnexion du frontend avec le bon compte :

- MetaMask utilise maintenant un compte finance en faux ETH ;
- l'application est connectee au bon compte ;
- la transaction `setVault` peut etre signee ;
- l'interaction frontend -> MetaMask -> contrat local est fonctionnelle.

## 6. Lecon Apprise

Pour travailler en local avec Hardhat :

1. Lancer le node local :

```bash
npx.cmd hardhat node
```

2. Importer un compte Hardhat dans MetaMask.

3. Verifier que MetaMask est sur le reseau :

```txt
Hardhat
Chain ID: 31337
RPC URL: http://127.0.0.1:8545
```

4. Verifier que le frontend est connecte au bon compte.

5. Redepoyer le contrat si le node Hardhat a ete redemarre.

## 7. Prochaine Etape

La prochaine phase consiste a deplacer l'experimentation faite dans `Dashboard.tsx` vers la vraie page metier :

```txt
CreateVault.tsx
```

Objectif :

```txt
Utiliser le formulaire de creation de vault pour appeler setVault() au lieu d'utiliser un formulaire temporaire dans le Dashboard.
```

---

# Journal D'Implementation - Contrat Principal AegisVault

## Objectif

Cette phase marque le passage du contrat d'apprentissage `LearningVault` vers le vrai contrat du projet :

```txt
AegisVault
```

Le contrat implemente la logique centrale du protocole d'heritage numerique.

## Fichiers Ajoutes

```txt
contracts/AegisVault.sol
test/AegisVault.ts
ignition/modules/AegisVault.ts
```

## Fonctionnalites Backend Implementees

Le contrat contient maintenant :

```txt
createVault
ping
updateHeir
updateCid
revokeVault
lockVault
claimVault
getVault
getOwnerVaults
getHeirVaults
isClaimable
getVaultCount
```

La structure principale `Vault` contient :

```txt
id
owner
heir
ipfsCid
lastPing
inactivityDelay
revoked
claimed
locked
```

## Regles De Securite Implementees

Le contrat verifie :

- seul le proprietaire peut ping, modifier, revoquer ou verrouiller ;
- seul l'heritier peut claim ;
- un vault revoque ne peut plus etre claim ;
- un vault deja claim ne peut plus etre modifie ;
- un vault verrouille ne peut plus changer d'heritier ;
- un claim est possible seulement apres expiration du delai ;
- l'heritier ne peut pas etre `address(0)` ;
- l'heritier ne peut pas etre le proprietaire ;
- le CID IPFS ne peut pas etre vide ;
- le delai d'inactivite doit etre superieur a zero.

## Events Implementees

```txt
VaultCreated
PingExecuted
VaultClaimed
VaultRevoked
VaultHeirUpdated
VaultCidUpdated
VaultLocked
```

Ces events serviront plus tard a alimenter :

```txt
ActivityExplorer.tsx
ActivityTimeline.tsx
```

## Tests Ajoutes

Le fichier `test/AegisVault.ts` couvre :

- creation d'un vault ;
- stockage des champs ;
- listing par proprietaire ;
- listing par heritier ;
- rejet des parametres invalides ;
- ping par le proprietaire ;
- rejet du ping par un non-proprietaire ;
- claim impossible avant expiration ;
- claim possible apres expiration ;
- claim impossible par un non-heritier ;
- revoke ;
- blocage du claim apres revoke ;
- update heir ;
- update cid ;
- lock ;
- blocage de `updateHeir` apres lock.

Commande executee :

```bash
npx.cmd hardhat test
```

Resultat :

```txt
14 passing
```

## Prochaine Etape

La prochaine etape est de deployer `AegisVault` localement :

```bash
npx.cmd hardhat ignition deploy ignition/modules/AegisVault.ts --network localhost
```

Puis copier :

- l'adresse du contrat dans le frontend ;
- l'ABI du contrat dans `My-Heritage/src/contracts/AegisVault.json`.

Ensuite, le frontend pourra commencer a remplacer `useVaults.tsx` par un vrai hook :

```txt
useAegisVault.ts
```

---

# Journal D'Audit Frontend - Cartographie Des Mocks

## Objectif

Cette phase sert a comprendre le frontend avant de continuer les corrections.

But :

```txt
Identifier les donnees deja reelles et les donnees encore mockees.
```

## Etat Global

Le contrat principal `AegisVault` est implemente et teste.

Le frontend est dans un etat intermediaire :

- la connexion wallet est reelle ;
- la lecture des vaults proprietaire est reelle ;
- la creation de vault appelle le vrai contrat ;
- le ping appelle le vrai contrat ;
- la revoke appelle le vrai contrat ;
- l'update heir appelle le vrai contrat ;
- le claim heritier reste simule ;
- IPFS reste simule ;
- le chiffrement reste simule ;
- les activities/events restent non branchees.

## Fichiers Frontend Importants

```txt
My-Heritage/src/main.tsx
My-Heritage/src/App.tsx
My-Heritage/src/web3/config.ts
My-Heritage/src/contracts/address.ts
My-Heritage/src/hooks/useWallet.tsx
My-Heritage/src/hooks/useAegisVault.ts
My-Heritage/src/hooks/useVaults.tsx
My-Heritage/src/hooks/useClaims.ts
My-Heritage/src/pages/CreateVault.tsx
My-Heritage/src/pages/Vaults.tsx
My-Heritage/src/pages/HeirInbox.tsx
My-Heritage/src/pages/ActivityExplorer.tsx
```

## Ce Qui Est Deja Reel

### Wallet

`useWallet.tsx` utilise Wagmi :

- `useConnect` ;
- `useDisconnect` ;
- `useConnection` ;
- `useChainId` ;
- `useSignMessage`.

La connexion MetaMask fonctionne via le connecteur injecte.

### Contrat AegisVault

`useAegisVault.ts` est le hook de reference.

Il lit :

```txt
getOwnerVaults
getHeirVaults
getVault
```

Il ecrit :

```txt
createVault
ping
claimVault
revokeVault
updateHeir
updateCid
lockVault
```

### Vaults Proprietaire

`useVaults.tsx` utilise `useAegisVault`.

Les vaults affiches dans :

```txt
Dashboard.tsx
Vaults.tsx
HeartbeatPanel.tsx
```

proviennent maintenant du contrat pour l'adresse connectee.

## Mocks Restants Critiques

### CID IPFS Temporaire

Dans `useVaults.tsx` :

```txt
buildTemporaryCid(...)
mock-ipfs://...
```

Cela doit etre remplace par :

```txt
payload chiffre -> upload IPFS/Pinata -> CID reel -> createVault
```

### Claim Heritier Simule

Dans `useClaims.ts` :

- lecture depuis `useVaults` au lieu de `getHeirVaults` ;
- owner fake ;
- localStorage `aegis_claims_progress` ;
- cooldown local de 15 secondes ;
- pas d'appel `claimVault` ;
- pas de download IPFS ;
- pas de dechiffrement reel.

### Chiffrement Simule

Dans `utils/crypto.ts` :

```txt
simulateEncryption
generateLocalEncryptionKey
```

Ce code donne une animation realiste mais ne protege pas encore les fichiers.

### Events Non Branches

Dans `useVaults.tsx` :

```txt
activities: []
```

Les pages `ActivityExplorer` et `ActivityTimeline` sont pretes mais n'ont pas encore de source blockchain.

Events disponibles cote contrat :

```txt
VaultCreated
PingExecuted
VaultClaimed
VaultRevoked
VaultHeirUpdated
VaultCidUpdated
VaultLocked
```

## Mocks Secondaires

Ces elements ne bloquent pas le MVP :

- profil `Alex Web3` ;
- gas hardcode ;
- notifications hardcodees ;
- seed phrase hardcodee dans `Security.tsx` ;
- contrats audites fictifs dans `Security.tsx` ;
- sessions device fictives ;
- boutons WalletConnect/Coinbase visibles sans connecteurs configures.

## Ordre De Correction Frontend

### Etape 1 - Heir Inbox Reel

Remplacer `useClaims.ts` pour :

```txt
utiliser useAegisVault(null, wallet.address)
lire heirVaults
afficher owner reel
calculer claimable
appeler claimVault(vaultId)
supprimer le cooldown local
supprimer aegis_claims_progress
```

### Etape 2 - Events Solidity

Creer un hook :

```txt
useAegisEvents.ts
```

Il devra :

- lire les logs passes ;
- ecouter les nouveaux events ;
- convertir les logs en type `Activity` ;
- alimenter `ActivityExplorer` et `ActivityTimeline`.

### Etape 3 - IPFS Simple

Modifier `UploadZone` pour garder les vrais objets `File`.

Ajouter un service :

```txt
ipfs.ts
```

Puis remplacer :

```txt
buildTemporaryCid
```

par un CID Pinata reel.

Important :

```txt
Ne pas exposer un secret Pinata dans le frontend final.
Pour un vrai projet, passer par un backend proxy ou des uploads signes.
```

### Etape 4 - Chiffrement Local

Remplacer `simulateEncryption` par :

```txt
Web Crypto API
AES-GCM
payload JSON chiffre
upload du payload chiffre
```

Ensuite seulement ajouter le chiffrement asymetrique ou la gestion de cle heritier.

### Etape 5 - Maintenance Complete

Brancher dans `Vaults.tsx` :

```txt
updateCid
lockVault
updateHeir avec re-chiffrement + nouveau CID
```

### Etape 6 - Nettoyage UI

Supprimer ou remplacer :

```txt
Mock
Simulated Demo
fake gas
fake notifications
fake profile
fake security audit
fake seed phrase
```

## Verification

Commandes executees :

```bash
npm.cmd run build
npx.cmd hardhat test
```

Resultat :

```txt
Frontend build OK.
Backend tests OK : 14 passing.
```

---

# Journal D'Implementation Frontend - Heir Inbox Reel

## Objectif

Cette phase remplace le claim heritier simule par un claim connecte au contrat `AegisVault`.

Avant :

```txt
useClaims lisait les vaults proprietaire depuis useVaults
le claim etait un cooldown local de 15 secondes
l'owner etait une adresse fake
```

Apres :

```txt
useClaims lit les vrais vaults heritier depuis getHeirVaults
le bouton claim appelle claimVault(vaultId)
l'owner vient du smart contract
```

## Fichiers Modifies

```txt
My-Heritage/src/types/index.ts
My-Heritage/src/hooks/useAegisVault.ts
My-Heritage/src/hooks/useClaims.ts
My-Heritage/src/components/heir/HeirVaultCard.tsx
My-Heritage/src/pages/HeirInbox.tsx
My-Heritage/src/pages/Dashboard.tsx
My-Heritage/src/components/navigation/Sidebar.tsx
```

## Detail Technique

`useAegisVault.ts` expose maintenant les champs utiles au claim :

```txt
owner
ipfsCid
unlockTimestamp
inactivityDelaySeconds
isClaimable
revoked
claimed
locked
```

`useClaims.ts` utilise maintenant :

```txt
useAegisVault(null, wallet.address)
```

pour lire :

```txt
heirVaults
```

La fonction :

```txt
initiateClaim(vaultId)
```

verifie maintenant :

- wallet connecte ;
- vault present dans les inheritances du wallet ;
- vault non revoque ;
- vault non claim ;
- delai d'inactivite expire.

Puis elle appelle :

```txt
aegisVault.claimVault(BigInt(vaultId))
```

## Mocks Retires

Retires dans cette phase :

```txt
localStorage aegis_claims_progress
cooldown local
owner fake
filtrage mock par prefixe d'adresse
message Simulated Demo Note
bouton Switch Mock Wallet
```

## Etat Restant

Le claim on-chain est maintenant reel.

Restent a faire :

```txt
download IPFS reel
dechiffrement reel
events Solidity dans ActivityExplorer
```

Pour eviter de tromper l'utilisateur, l'etape de recuperation affiche maintenant que l'IPFS/dechiffrement sera la prochaine implementation.

## Verification

Commande executee :

```bash
npm.cmd run build
```

Resultat :

```txt
Frontend build OK.
```

# 20. Correction Frontend - Onglets My Vaults, Heir Inbox Et Notifications

## Probleme

Apres creation d'un coffre, l'onglet `My Vaults` ne montrait rien.

Diagnostic sur le node Hardhat :

```txt
block: 1
hasCode: false
```

L'adresse `AEGIS_VAULT_ADDRESS` ne contenait plus le contrat.
Le node Hardhat local avait ete redemarre sans redeploiement complet.

## Correction Backend Locale

Redeploiement du contrat Aegis :

```bash
npx.cmd hardhat ignition deploy .\ignition\modules\AegisVault.ts --network localhost --reset
```

Verification :

```txt
hasCode: true
vaultCount: 0
```

Le vault cree avant ce redeploiement n'existe pas on-chain et doit etre recree.

## Corrections Frontend

Fichiers modifies :

```txt
My-Heritage/src/hooks/useAegisVault.ts
My-Heritage/src/hooks/useVaults.tsx
My-Heritage/src/hooks/useAegisNotifications.ts
My-Heritage/src/components/navigation/TopHeader.tsx
My-Heritage/src/components/navigation/Sidebar.tsx
My-Heritage/src/pages/Vaults.tsx
My-Heritage/src/pages/HeirInbox.tsx
My-Heritage/src/pages/CreateVault.tsx
My-Heritage/src/layouts/AppLayout.tsx
```

## Details

`useAegisVault.ts` :

- verifie le bytecode du contrat avant les transactions ;
- attend le receipt de transaction avant le refresh UI ;
- evite d'afficher des vaults obsoletes quand un wallet n'a aucun id.

`My Vaults` :

- lit les vrais vaults du proprietaire ;
- ajoute un bouton `Refresh` ;
- affiche un etat de chargement on-chain ;
- recoit la navigation apres creation.

`Heir Inbox` :

- lit les vrais vaults ou le wallet connecte est heritier ;
- ajoute un bouton `Refresh` ;
- affiche un etat de chargement on-chain.

`TopHeader` :

- supprime les notifications mockees ;
- utilise `useAegisNotifications`.

`Sidebar` :

- badge `My Vaults` = nombre reel de coffres proprietaire ;
- badge `Heir Inbox` = nombre reel d'heritages ;
- badge urgent si un claim est disponible.

## Verification

Commande executee :

```bash
npm.cmd run build
```

Resultat :

```txt
Frontend build OK.
```

# 18. Correction Frontend - Erreurs Runtime Security Et Pinata

## Probleme Observe

Dans le navigateur :

```txt
Uncaught ReferenceError: deviceSessions is not defined
```

Et pendant l'upload IPFS :

```txt
Pinata upload failed (500)
Unterminated string in JSON
```

## Cause

Pour `deviceSessions`, le code source actuel de `Security.tsx` ne contient plus cette variable.
Le serveur Vite sert bien la nouvelle version de la page. L'erreur vient donc d'un ancien module garde par le navigateur ou le hot reload.

Pour Pinata, l'erreur venait probablement du champ optionnel `pinataMetadata` envoye dans le `FormData`.
Pinata essayait de parser ce JSON et renvoyait une erreur serveur.

## Corrections Appliquees

Fichier corrige :

```txt
My-Heritage/src/services/ipfs.ts
```

Changements :

- suppression de `pinataMetadata` dans l'upload Pinata ;
- payload JSON envoye en format compact avec `JSON.stringify(payload)` ;
- nettoyage des variables `.env` avec `.trim()` pour eviter les espaces invisibles dans le JWT ou la gateway.

Verification effectuee :

```bash
npm.cmd run build
```

Resultat :

```txt
Frontend build OK.
```

## Action Cote Navigateur

Faire un rafraichissement complet de l'application :

```txt
Ctrl + F5
```

ou fermer puis rouvrir l'onglet.

## Note De Securite

Les variables commencant par `VITE_` sont exposees dans le navigateur.
Il ne faut pas garder `VITE_PINATA_API_SECRET` dans le frontend.
Pour le MVP local, le frontend utilise seulement :

```txt
VITE_PINATA_JWT
VITE_PINATA_GATEWAY
```

Pour une version production, l'upload Pinata devra passer par un backend proxy.

# 19. Correction Frontend - JWT Pinata Invalide Et HMR useVaults

## Probleme Pinata Reel

Apres suppression de `pinataMetadata`, l'erreur Pinata persistait :

```txt
Pinata upload failed (500): Unterminated string in JSON at position 439
```

Un diagnostic local du token a montre que :

```txt
jwtSegments: 3
jwtHeaderJsonOk: true
jwtPayloadJsonOk: false
```

Conclusion :

```txt
Le JWT Pinata dans My-Heritage/.env est mal copie, incomplet ou corrompu.
```

## Correction Ajoutee

Fichier modifie :

```txt
My-Heritage/src/services/ipfs.ts
```

Le frontend valide maintenant `VITE_PINATA_JWT` avant l'appel reseau :

- nombre de segments JWT ;
- JSON du header ;
- JSON du payload ;
- expiration via `exp`.

Si le JWT est invalide, l'erreur affiche directement qu'il faut generer un nouveau token Pinata.

## Probleme useVaults

Erreur observee :

```txt
useVaults must be used within a VaultsProvider
```

Le provider existe bien dans :

```txt
My-Heritage/src/App.tsx
```

Cause probable :

```txt
React Refresh a garde un ancien Context en memoire pendant une mise a jour HMR.
```

Correction :

```txt
My-Heritage/src/hooks/useVaults.tsx
```

Ajout d'une invalidation HMR pour forcer un reload complet du module de Context en developpement.

## Action Cote Projet

Remplacer `VITE_PINATA_JWT` par un nouveau JWT Pinata valide dans :

```txt
My-Heritage/.env
```

Puis redemarrer le serveur frontend.

Ne pas garder ces variables cote frontend :

```txt
VITE_PINATA_API_KEY
VITE_PINATA_API_SECRET
```

## Verification

Commande executee :

```bash
npm.cmd run build
```

Resultat :

```txt
Frontend build OK.
```

---

# Journal De Correction Frontend - Page Security Sans Donnees Mockees

## Objectif

Nettoyer les donnees fictives restantes dans l'onglet `Security`.

## Fichier Modifie

```txt
My-Heritage/src/pages/Security.tsx
```

## Corrections

Suppression de :

```txt
contrats audites fictifs
auditeurs fictifs
adresses de contrats fictives
sessions appareils fictives
IP fictives
```

Ajout de donnees reelles :

```txt
AEGIS_VAULT_ADDRESS
wallet.address
wallet.provider
wallet.network
bytecode du contrat via publicClient.getBytecode
dernier block via publicClient.getBlockNumber
```

## Resultat UI

La page affiche maintenant :

```txt
Aegis Contract Status
Current Wallet Session
Cryptographic Suite Overview
Heir Encryption Key Pair
```

La generation de cles heritier reste locale et reelle.

## Verification

Commande executee :

```bash
npm.cmd run build
```

Resultat :

```txt
Frontend build OK.
```

---

# Journal D'Implementation Frontend - Chiffrement Hybride Reel

## Objectif

L'utilisateur ne voulait pas un chiffrement par passphrase. Cette phase ajoute donc un vrai chiffrement hybride local.

Principe :

```txt
Le testateur chiffre les fichiers avec la cle publique de l'heritier.
L'heritier dechiffre plus tard avec sa cle privee, apres claim on-chain.
```

## Implementation

Nouveau service :

```txt
My-Heritage/src/services/crypto.ts
```

Il utilise :

```txt
ECDH P-256
HKDF SHA-256
AES-GCM 256-bit
Web Crypto API
```

Le service IPFS :

```txt
My-Heritage/src/services/ipfs.ts
```

ne construit plus un payload lisible en clair. Il upload maintenant un JSON contenant :

```txt
encryption: ecdh-p256-aes-gcm-v1
envelope
fichiers chiffres
```

Les noms de fichiers, le nom du vault et la description sont aussi places dans les donnees chiffrees. Le JSON IPFS public garde seulement l'enveloppe cryptographique, l'adresse heritier et les ciphertexts.

## Parcours UI

Dans :

```txt
My-Heritage/src/pages/Security.tsx
```

l'heritier genere une paire de cles locale :

```txt
publicKey JWK
privateKey JWK
```

Dans :

```txt
My-Heritage/src/pages/CreateVault.tsx
```

le testateur colle la cle publique de l'heritier avant de creer le vault.

Dans :

```txt
My-Heritage/src/components/heir/HeirVaultCard.tsx
```

l'heritier colle sa cle privee JWK apres claim pour dechiffrer localement le payload IPFS.

## Securite

La cle privee :

```txt
n'est pas envoyee au smart contract
n'est pas envoyee a Pinata
n'est pas stockee par le frontend
```

Le smart contract continue de stocker uniquement :

```txt
heir
ipfsCid
inactivityDelay
timestamps
status
```

## Verification

Commande executee cote frontend :

```bash
npm.cmd run build
```

Resultat :

```txt
Frontend build OK.
```

Le warning Vite sur la taille du bundle n'est pas bloquant pour cette correction.

---

# Journal D'Implementation Frontend - Mode Test End-To-End

## Objectif

Ajouter une option locale pour tester le `claim` sans attendre le delai minimum de l'UI.

Le contrat `AegisVault` stocke deja :

```txt
inactivityDelay
```

en secondes. Le changement est donc uniquement cote frontend.

## Fichiers Modifies

```txt
My-Heritage/src/hooks/useVaults.tsx
My-Heritage/src/pages/CreateVault.tsx
```

## Correction

`useVaults.createVault` accepte maintenant :

```txt
inactivityDelaySeconds
```

au lieu d'un nombre de jours.

Dans `CreateVault.tsx`, une option visible uniquement en dev Vite permet de choisir :

```txt
Unlock Delay In Seconds
```

Cette option est protegee par :

```txt
import.meta.env.DEV
```

## Utilite

Le flow complet devient testable rapidement :

```txt
create vault -> attendre 30/60 secondes -> claim heritier -> download IPFS -> dechiffrement local
```

## Verification

Commande executee :

```bash
npm.cmd run build
```

Resultat :

```txt
Frontend build OK.
```

---

# Journal D'Implementation Frontend - IPFS Simple Avec Pinata

## Objectif

Cette phase remplace le CID temporaire du frontend par un vrai CID IPFS retourne par Pinata.

Avant :

```txt
buildTemporaryCid(...)
mock-ipfs://...
```

Apres :

```txt
upload payload -> Pinata -> CID reel -> createVault(...)
```

## Fichiers Modifies

```txt
My-Heritage/.gitignore
My-Heritage/.env.example
My-Heritage/src/types/index.ts
My-Heritage/src/services/ipfs.ts
My-Heritage/src/components/vault/UploadZone.tsx
My-Heritage/src/pages/CreateVault.tsx
My-Heritage/src/hooks/useVaults.tsx
My-Heritage/src/pages/Vaults.tsx
My-Heritage/src/components/heir/HeirVaultCard.tsx
```

## Variables D'Environnement

Fichier ajoute :

```txt
My-Heritage/.env.example
```

Variables :

```env
VITE_PINATA_JWT=
VITE_PINATA_GATEWAY=https://gateway.pinata.cloud/ipfs/
```

Le `.gitignore` ignore maintenant les fichiers `.env`.

## Service IPFS

Nouveau fichier :

```txt
My-Heritage/src/services/ipfs.ts
```

Fonctions :

```txt
uploadVaultPayloadToIpfs
downloadIpfsPayload
getIpfsGatewayUrl
```

Le service utilise :

```txt
https://api.pinata.cloud/pinning/pinFileToIPFS
```

avec :

```txt
Authorization: Bearer VITE_PINATA_JWT
```

## Upload Des Fichiers

`UploadZone.tsx` conserve maintenant les vrais objets navigateur :

```txt
source: File
bytes: number
```

Cela permet au service IPFS de lire le contenu et de construire un payload JSON.

## Creation On-Chain

Dans `useVaults.tsx`, la creation fait maintenant :

1. validation wallet ;
2. validation adresse heritier ;
3. upload Pinata ;
4. recuperation du CID ;
5. appel `createVault(heir, cid, inactivityDelay)`.

Le smart contract stocke donc maintenant un CID reel.

## Recuperation Apres Claim

Dans `HeirVaultCard.tsx`, apres un claim on-chain, l'heritier peut lancer :

```txt
Download IPFS Payload
```

Ce bouton telecharge le payload JSON depuis le gateway IPFS.

## Limite De Securite

Cette etape etait un MVP IPFS initial sans chiffrement final.

Etat historique :

```txt
encryption: none-ipfs-mvp
```

Cette limite est maintenant remplacee par le chiffrement hybride reel :

```txt
encryption: ecdh-p256-aes-gcm-v1
```

Le contenu IPFS est chiffre localement avant l'upload Pinata.

## Verification

Commande executee :

```bash
npm.cmd run build
```

Resultat :

```txt
Frontend build OK.
```

---

# Journal De Correction Frontend - Retour Accueil Apres Deconnexion

## Probleme

Quand l'utilisateur cliquait sur :

```txt
Disconnect Wallet
```

l'application restait visuellement sur le Dashboard.

## Cause

La navigation frontend est geree par :

```txt
currentPage
```

dans :

```txt
My-Heritage/src/App.tsx
```

Cette valeur est aussi persistee dans :

```txt
localStorage aegis_current_page
```

Donc apres deconnexion, le wallet etait bien deconnecte, mais la page courante restait `dashboard`.

## Correction

Ajout dans `App.tsx` d'un effet qui surveille :

```txt
wallet.connected
```

Regle :

```txt
si wallet.connected === false
et si currentPage !== landing
alors currentPage = landing
```

## Resultat

Apres deconnexion :

- l'utilisateur revient sur l'accueil ;
- `aegis_current_page` est remis a `landing` ;
- une reconnexion repart depuis le flow normal de lancement.

## Verification

Commande executee :

```bash
npm.cmd run build
```

Resultat :

```txt
Frontend build OK.
```

---

# Journal D'Implementation Frontend - Events Solidity Reels

## Objectif

Cette phase branche le journal d'activite frontend sur les vrais events emis par `AegisVault`.

Avant :

```txt
useVaults retournait activities: []
ActivityExplorer et ActivityTimeline etaient vides
```

Apres :

```txt
les activities viennent des logs Solidity du contrat
```

## Fichiers Modifies

```txt
My-Heritage/src/types/index.ts
My-Heritage/src/hooks/useAegisEvents.ts
My-Heritage/src/hooks/useVaults.tsx
My-Heritage/src/pages/ActivityExplorer.tsx
My-Heritage/src/components/dashboard/ActivityTimeline.tsx
```

## Hook useAegisEvents

Nouveau hook :

```txt
My-Heritage/src/hooks/useAegisEvents.ts
```

Il utilise :

```txt
usePublicClient
useWatchContractEvent
decodeEventLog
publicClient.getLogs
publicClient.getBlock
publicClient.getTransactionReceipt
```

Objectif :

- lire les anciens logs depuis le block `0` ;
- decoder les events du contrat ;
- afficher le vrai hash de transaction ;
- afficher le vrai numero de block ;
- afficher le vrai timestamp du block ;
- afficher le gas utilise depuis le receipt ;
- rafraichir quand un nouvel event est detecte.

## Events Pris En Charge

```txt
VaultCreated
PingExecuted
VaultClaimed
VaultRevoked
VaultHeirUpdated
VaultCidUpdated
VaultLocked
```

## Branchement Dans useVaults

Avant :

```txt
activities: []
```

Apres :

```txt
activities: aegisEvents.activities
```

`useVaults` rafraichit aussi les events apres :

```txt
createVault
pingVault
revokeVault
updateVaultHeir
```

## UI

`ActivityExplorer.tsx` filtre maintenant les vrais events.

`ActivityTimeline.tsx` affiche les nouveaux events avec leurs icones.

## Verification

Commande executee :

```bash
npm.cmd run build
```

Resultat :

```txt
Frontend build OK.
```
