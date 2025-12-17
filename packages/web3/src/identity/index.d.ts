import type { WalletAddress, WalletIdentity } from '@nilelink/types';
/**
 * Abstract identity layer for Web3 wallet integration
 * This allows the system to work with or without Web3 wallets
 */
export interface IdentityProvider {
    verifyWallet(address: string, signature: string, message: string): Promise<boolean>;
    linkWallet(userId: string, walletAddress: WalletAddress): Promise<WalletIdentity>;
    unlinkWallet(userId: string, walletAddress: string): Promise<void>;
    getWalletIdentity(userId: string): Promise<WalletIdentity | null>;
}
export declare class Web3IdentityProvider implements IdentityProvider {
    verifyWallet(address: string, signature: string, message: string): Promise<boolean>;
    linkWallet(userId: string, walletAddress: WalletAddress): Promise<WalletIdentity>;
    unlinkWallet(userId: string, walletAddress: string): Promise<void>;
    getWalletIdentity(userId: string): Promise<WalletIdentity | null>;
}
export declare class DefaultIdentityProvider implements IdentityProvider {
    verifyWallet(): Promise<boolean>;
    linkWallet(): Promise<WalletIdentity>;
    unlinkWallet(): Promise<void>;
    getWalletIdentity(): Promise<WalletIdentity | null>;
}
export declare function createIdentityProvider(): IdentityProvider;
//# sourceMappingURL=index.d.ts.map