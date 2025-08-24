// Simple IPFS client using fetch API that works in both browser and Node.js
const QUICKNODE_IPFS_URL = process.env.QUICKNODE_IPFS_URL;

if (!QUICKNODE_IPFS_URL) {
  throw new Error('Please define QUICKNODE_IPFS_URL environment variable inside .env.local');
}

class SimpleIPFSClient {
  private gatewayUrl: string;

  constructor(gatewayUrl: string) {
    this.gatewayUrl = gatewayUrl.replace(/\/$/, ''); // Remove trailing slash
  }

  async add(data: string | Buffer | Uint8Array): Promise<{ cid: { toString: () => string } }> {
    // Convert data to Buffer first to ensure compatibility
    let buffer: Buffer;
    
    if (typeof data === 'string') {
      buffer = Buffer.from(data, 'utf8');
    } else if (data instanceof Uint8Array) {
      buffer = Buffer.from(data);
    } else {
      buffer = data;
    }

    // Create FormData in a way that works in Node.js environment
    const FormData = require('form-data');
    const formData = new FormData();
    formData.append('file', buffer, { filename: 'file' });

    try {
      const response = await fetch(`${this.gatewayUrl}/api/v0/add`, {
        method: 'POST',
        body: formData,
        headers: formData.getHeaders ? formData.getHeaders() : {},
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`IPFS upload failed: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const result = await response.json();
      return {
        cid: {
          toString: () => result.Hash || result.hash
        }
      };
    } catch (error) {
      console.error('IPFS upload error:', error);
      throw new Error(`Failed to upload to IPFS: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async addJson(data: any): Promise<{ cid: { toString: () => string } }> {
    return this.add(JSON.stringify(data));
  }
}

// Create IPFS client instance
export const ipfsClient = new SimpleIPFSClient(QUICKNODE_IPFS_URL);

export default ipfsClient;