import type { CryptoPayment, WalletAddress } from '@nilelink/types';
/**
 * Abstract payment layer for crypto payments
 */
export interface CryptoPaymentProvider {
    createPayment(orderId: string, amount: string, currency: string, walletAddress: WalletAddress): Promise<CryptoPayment>;
    verifyPayment(transactionHash: string): Promise<CryptoPayment>;
    getPaymentStatus(paymentId: string): Promise<CryptoPayment>;
}
export declare class Web3PaymentProvider implements CryptoPaymentProvider {
    createPayment(): Promise<CryptoPayment>;
    verifyPayment(): Promise<CryptoPayment>;
    getPaymentStatus(): Promise<CryptoPayment>;
}
export declare class DefaultPaymentProvider implements CryptoPaymentProvider {
    createPayment(): Promise<CryptoPayment>;
    verifyPayment(): Promise<CryptoPayment>;
    getPaymentStatus(): Promise<CryptoPayment>;
}
export declare function createPaymentProvider(): CryptoPaymentProvider;
//# sourceMappingURL=index.d.ts.map