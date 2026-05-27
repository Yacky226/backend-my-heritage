// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract AegisVault {
    struct Vault {
        uint256 id;
        address owner;
        address heir;
        string ipfsCid;
        uint256 lastPing;
        uint256 inactivityDelay;
        bool revoked;
        bool claimed;
        bool locked;
    }

    uint256 private vaultCounter;
    bool private reentrancyLock;

    mapping(uint256 => Vault) private vaults;
    mapping(address => uint256[]) private ownerVaults;
    mapping(address => uint256[]) private heirVaults;

    event VaultCreated(uint256 indexed vaultId, address indexed owner, address indexed heir);
    event PingExecuted(uint256 indexed vaultId, uint256 timestamp);
    event VaultClaimed(uint256 indexed vaultId, address indexed heir);
    event VaultRevoked(uint256 indexed vaultId);
    event VaultHeirUpdated(uint256 indexed vaultId, address indexed oldHeir, address indexed newHeir);
    event VaultCidUpdated(uint256 indexed vaultId);
    event VaultLocked(uint256 indexed vaultId);

    modifier nonReentrant() {
        require(!reentrancyLock, "Reentrancy blocked");
        reentrancyLock = true;
        _;
        reentrancyLock = false;
    }

    modifier vaultExists(uint256 vaultId) {
        require(vaults[vaultId].owner != address(0), "Vault does not exist");
        _;
    }

    modifier onlyVaultOwner(uint256 vaultId) {
        require(msg.sender == vaults[vaultId].owner, "Only vault owner");
        _;
    }

    modifier onlyVaultHeir(uint256 vaultId) {
        require(msg.sender == vaults[vaultId].heir, "Only vault heir");
        _;
    }

    modifier notRevoked(uint256 vaultId) {
        require(!vaults[vaultId].revoked, "Vault revoked");
        _;
    }

    modifier notClaimed(uint256 vaultId) {
        require(!vaults[vaultId].claimed, "Vault already claimed");
        _;
    }

    function createVault(
        address heir,
        string calldata ipfsCid,
        uint256 inactivityDelay
    ) external returns (uint256) {
        require(heir != address(0), "Invalid heir");
        require(heir != msg.sender, "Heir cannot be owner");
        require(bytes(ipfsCid).length > 0, "IPFS CID required");
        require(inactivityDelay > 0, "Delay required");

        vaultCounter++;
        uint256 vaultId = vaultCounter;

        vaults[vaultId] = Vault({
            id: vaultId,
            owner: msg.sender,
            heir: heir,
            ipfsCid: ipfsCid,
            lastPing: block.timestamp,
            inactivityDelay: inactivityDelay,
            revoked: false,
            claimed: false,
            locked: false
        });

        ownerVaults[msg.sender].push(vaultId);
        heirVaults[heir].push(vaultId);

        emit VaultCreated(vaultId, msg.sender, heir);

        return vaultId;
    }

    function ping(uint256 vaultId)
        external
        vaultExists(vaultId)
        onlyVaultOwner(vaultId)
        notRevoked(vaultId)
        notClaimed(vaultId)
    {
        vaults[vaultId].lastPing = block.timestamp;

        emit PingExecuted(vaultId, block.timestamp);
    }

    function updateHeir(
        uint256 vaultId,
        address newHeir,
        string calldata newIpfsCid
    )
        external
        vaultExists(vaultId)
        onlyVaultOwner(vaultId)
        notRevoked(vaultId)
        notClaimed(vaultId)
    {
        Vault storage vault = vaults[vaultId];

        require(!vault.locked, "Vault locked");
        require(newHeir != address(0), "Invalid heir");
        require(newHeir != vault.owner, "Heir cannot be owner");
        require(bytes(newIpfsCid).length > 0, "IPFS CID required");

        address oldHeir = vault.heir;
        vault.heir = newHeir;
        vault.ipfsCid = newIpfsCid;

        _removeHeirVault(oldHeir, vaultId);
        heirVaults[newHeir].push(vaultId);

        emit VaultHeirUpdated(vaultId, oldHeir, newHeir);
        emit VaultCidUpdated(vaultId);
    }

    function updateCid(uint256 vaultId, string calldata newIpfsCid)
        external
        vaultExists(vaultId)
        onlyVaultOwner(vaultId)
        notRevoked(vaultId)
        notClaimed(vaultId)
    {
        require(bytes(newIpfsCid).length > 0, "IPFS CID required");

        vaults[vaultId].ipfsCid = newIpfsCid;

        emit VaultCidUpdated(vaultId);
    }

    function revokeVault(uint256 vaultId)
        external
        vaultExists(vaultId)
        onlyVaultOwner(vaultId)
        notRevoked(vaultId)
        notClaimed(vaultId)
    {
        vaults[vaultId].revoked = true;

        emit VaultRevoked(vaultId);
    }

    function lockVault(uint256 vaultId)
        external
        vaultExists(vaultId)
        onlyVaultOwner(vaultId)
        notRevoked(vaultId)
        notClaimed(vaultId)
    {
        vaults[vaultId].locked = true;

        emit VaultLocked(vaultId);
    }

    function claimVault(uint256 vaultId)
        external
        nonReentrant
        vaultExists(vaultId)
        onlyVaultHeir(vaultId)
        notRevoked(vaultId)
        notClaimed(vaultId)
    {
        Vault storage vault = vaults[vaultId];

        require(block.timestamp > vault.lastPing + vault.inactivityDelay, "Owner still active");

        vault.claimed = true;

        emit VaultClaimed(vaultId, msg.sender);
    }

    function getVault(uint256 vaultId)
        external
        view
        vaultExists(vaultId)
        returns (Vault memory)
    {
        return vaults[vaultId];
    }

    function getOwnerVaults(address owner) external view returns (uint256[] memory) {
        return ownerVaults[owner];
    }

    function getHeirVaults(address heir) external view returns (uint256[] memory) {
        return heirVaults[heir];
    }

    function isClaimable(uint256 vaultId)
        external
        view
        vaultExists(vaultId)
        returns (bool)
    {
        Vault memory vault = vaults[vaultId];

        if (vault.revoked || vault.claimed) {
            return false;
        }

        return block.timestamp > vault.lastPing + vault.inactivityDelay;
    }

    function getVaultCount() external view returns (uint256) {
        return vaultCounter;
    }

    function _removeHeirVault(address heir, uint256 vaultId) private {
        uint256[] storage ids = heirVaults[heir];

        for (uint256 i = 0; i < ids.length; i++) {
            if (ids[i] == vaultId) {
                ids[i] = ids[ids.length - 1];
                ids.pop();
                return;
            }
        }
    }
}
