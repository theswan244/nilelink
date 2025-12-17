import type { CryptoPayment, WalletAddress } from '@nilelink/types';
import { config } from '@nilelink/config';

/**
 * Abstract payment layer for crypto payments
 */
export interface CryptoPaymentProvider {
  createPayment(
    orderId: string,
    amount: string,
    currency: string,
    walletAddress: WalletAddress
  ): Promise<CryptoPayment>;
  verifyPayment(transactionHash: string): Promise<CryptoPayment>;
  getPaymentStatus(paymentId: string): Promise<CryptoPayment>;
}

export class Web3PaymentProvider implements CryptoPaymentProvider {
  async createPayment(): Promise<CryptoPayment> {
    if (!config.web3.enabled) {
      throw new Error('Web3 is not enabled');
    }
    throw new Error('Crypto payment creation not yet implemented');
  }

  async verifyPayment(): Promise<CryptoPayment> {
    if (!config.web3.enabled) {
      throw new Error('Web3 is not enabled');
    }
    throw new Error('Payment verification not yet implemented');
  }

  async getPaymentStatus(): Promise<CryptoPayment> {
    if (!config.web3.enabled) {
      throw new Error('Web3 is not enabled');
    }
    throw new Error('Get payment status not yet implemented');
  }
}

export class DefaultPaymentProvider implements CryptoPaymentProvider {
  async createPayment(): Promise<CryptoPayment> {
    throw new Error('Web3 is not enabled');
  }

  async verifyPayment(): Promise<CryptoPayment> {
    throw new Error('Web3 is not enabled');
  }

  async getPaymentStatus(): Promise<CryptoPayment> {
    throw new Error('Web3 is not enabled');
  }
}

export function createPaymentProvider(): CryptoPaymentProvider {
  return config.web3.enabled ? new Web3PaymentProvider() : new DefaultPaymentProvider();
}

