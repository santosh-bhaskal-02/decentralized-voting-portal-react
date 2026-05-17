import { ethers } from 'ethers';

const CONTRACT_ADDRESS = '0xA51c1fc2f0D1a1b8494Ed1FE312d7C3a78Ed91C0';

const CONTRACT_ABI = [
  "function vote(uint256 _candidateId, string memory _epicNumber) public",
  "function candidatesCount() public view returns (uint256)",
  "function getCandidate(uint256 _candidateId) public view returns (uint256, string, string, string, uint256)",
  "function hasVoted(address) public view returns (bool)",
  "function epicUsed(string) public view returns (bool)"
];

export class Web3Service {
  private static ethereum = (window as any).ethereum;

  static async getSignerAndContract() {
    if (!this.ethereum) {
      alert('Please install MetaMask to use blockchain features!');
      return null;
    }

    try {
      const provider = new ethers.BrowserProvider(this.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      return { signer, contract };
    } catch (error) {
      console.error('Failed to get signer/contract:', error);
      return null;
    }
  }

  static async connectWallet(): Promise<string | null> {
    if (!this.ethereum) {
      alert('Please install MetaMask to use blockchain features!');
      return null;
    }

    try {
      const accounts = await this.ethereum.request({ method: 'eth_requestAccounts' });
      return accounts[0] || null;
    } catch (error) {
      console.error('Wallet connection failed:', error);
      return null;
    }
  }

  static async castVoteBlockchain(candidateId: number, epicNumber: string): Promise<string> {
    const connection = await this.getSignerAndContract();
    if (!connection) {
      throw new Error('MetaMask connection failed');
    }

    try {
      const tx = await connection.contract.vote(candidateId, epicNumber);
      console.log('Transaction sent:', tx.hash);

      const receipt = await tx.wait();
      console.log('Transaction mined:', receipt);

      return receipt.hash;
    } catch (error: any) {
      console.error('Blockchain vote failed:', error);
      throw error.reason || error.message || 'Transaction failed';
    }
  }

  static async checkVotedStatus(address: string): Promise<boolean> {
    const connection = await this.getSignerAndContract();
    if (!connection) return false;
    return await connection.contract.hasVoted(address);
  }
}
