import type { IPFSMetadata } from '@nilelink/types';
/**
 * IPFS integration for decentralized storage
 */
export interface IPFSProvider {
    upload(data: Buffer | string, mimeType?: string): Promise<IPFSMetadata>;
    get(cid: string): Promise<Buffer>;
    getUrl(cid: string): string;
}
export declare class Web3IPFSProvider implements IPFSProvider {
    upload(data: Buffer | string, mimeType?: string): Promise<IPFSMetadata>;
    get(cid: string): Promise<Buffer>;
    getUrl(cid: string): string;
}
export declare class DefaultIPFSProvider implements IPFSProvider {
    upload(): Promise<IPFSMetadata>;
    get(): Promise<Buffer>;
    getUrl(): string;
}
export declare function createIPFSProvider(): IPFSProvider;
//# sourceMappingURL=index.d.ts.map