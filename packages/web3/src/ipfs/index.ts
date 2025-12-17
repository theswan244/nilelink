import type { IPFSMetadata } from '@nilelink/types';
import { config } from '@nilelink/config';

/**
 * IPFS integration for decentralized storage
 */
export interface IPFSProvider {
  upload(data: Buffer | string, mimeType?: string): Promise<IPFSMetadata>;
  get(cid: string): Promise<Buffer>;
  getUrl(cid: string): string;
}

export class Web3IPFSProvider implements IPFSProvider {
  async upload(data: Buffer | string, mimeType?: string): Promise<IPFSMetadata> {
    if (!config.web3.enabled) {
      throw new Error('Web3 is not enabled');
    }
    // Implementation would use IPFS client (ipfs-http-client, etc.)
    throw new Error('IPFS upload not yet implemented');
  }

  async get(cid: string): Promise<Buffer> {
    if (!config.web3.enabled) {
      throw new Error('Web3 is not enabled');
    }
    // Implementation placeholder
    throw new Error('IPFS get not yet implemented');
  }

  getUrl(cid: string): string {
    return `${config.web3.ipfsGatewayUrl}${cid}`;
  }
}

export class DefaultIPFSProvider implements IPFSProvider {
  async upload(): Promise<IPFSMetadata> {
    throw new Error('Web3 is not enabled');
  }

  async get(): Promise<Buffer> {
    throw new Error('Web3 is not enabled');
  }

  getUrl(): string {
    throw new Error('Web3 is not enabled');
  }
}

export function createIPFSProvider(): IPFSProvider {
  return config.web3.enabled ? new Web3IPFSProvider() : new DefaultIPFSProvider();
}

