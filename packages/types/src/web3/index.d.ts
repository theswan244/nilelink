export interface WalletAddress {
    address: string;
    chainId: number;
    network: string;
}
export interface WalletIdentity {
    userId: string;
    walletAddress: WalletAddress;
    verified: boolean;
    verifiedAt?: Date;
}
export interface CryptoPayment {
    id: string;
    orderId: string;
    walletAddress: WalletAddress;
    amount: string;
    currency: string;
    transactionHash?: string;
    status: 'pending' | 'confirmed' | 'failed';
    blockNumber?: number;
    createdAt: Date;
    confirmedAt?: Date;
}
export interface SmartContractEvent {
    contractAddress: string;
    eventName: string;
    blockNumber: number;
    transactionHash: string;
    data: Record<string, unknown>;
    timestamp: Date;
}
export interface IPFSMetadata {
    cid: string;
    url: string;
    mimeType?: string;
    size?: number;
    uploadedAt: Date;
}
//# sourceMappingURL=index.d.ts.map