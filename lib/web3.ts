import Web3 from 'web3';

const QUICKNODE_ETH_URL = process.env.QUICKNODE_ETH_URL;

if (!QUICKNODE_ETH_URL) {
  throw new Error('Please define the QUICKNODE_ETH_URL environment variable inside .env.local');
}

const web3 = new Web3(QUICKNODE_ETH_URL);

// Add account to web3 instance for transaction signing
const issuerPrivateKey = process.env.WALLET_PRIVATE_KEY;
if (issuerPrivateKey) {
  const account = web3.eth.accounts.privateKeyToAccount(issuerPrivateKey);
  web3.eth.accounts.wallet.add(account);
  web3.eth.defaultAccount = account.address;
}

// Contract ABI - Simplified version based on your contract
export const CONTRACT_ABI = [
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "bytes32",
        "name": "issuanceId",
        "type": "bytes32"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "investor",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "amount",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "ipfsCID",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "lockupPeriod",
        "type": "uint256"
      }
    ],
    "name": "IssuanceRecorded",
    "type": "event"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "_investor",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "_amount",
        "type": "uint256"
      },
      {
        "internalType": "string",
        "name": "_ipfsCID",
        "type": "string"
      },
      {
        "internalType": "uint256",
        "name": "_lockupPeriod",
        "type": "uint256"
      }
    ],
    "name": "issueTokens",
    "outputs": [
      {
        "internalType": "bytes32",
        "name": "issuanceId",
        "type": "bytes32"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS!;

export default web3;