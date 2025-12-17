import { TransactionModel } from '../models/Transaction';
import { WalletModel } from '../models/Wallet';
import type { Transaction, Wallet } from '../types';

export class PaymentService {
  async processPayment(data: {
    tenantId: string;
    orderId: string;
    customerId?: string;
    businessId?: string;
    method: string;
    amount: number;
    currency?: string;
    metadata?: Record<string, unknown>;
  }): Promise<Transaction> {
    // Create transaction
    const transaction = await TransactionModel.create({
      tenantId: data.tenantId,
      orderId: data.orderId,
      customerId: data.customerId,
      businessId: data.businessId,
      type: 'payment',
      method: data.method,
      amount: data.amount,
      currency: data.currency || 'USD',
      status: 'pending',
      metadata: data.metadata,
    });

    // Process based on payment method
    if (data.method === 'wallet') {
      await this.processWalletPayment(transaction, data.customerId!);
    } else if (data.method === 'crypto') {
      // Web3 payment placeholder
      await this.processCryptoPayment(transaction);
    } else {
      // Cash, card, etc. - mark as completed immediately
      await TransactionModel.updateStatus(transaction.id, 'completed');
    }

    // Publish event
    await this.publishEvent('payment.processed', {
      transactionId: transaction.id,
      orderId: data.orderId,
      amount: data.amount,
      method: data.method,
    });

    return transaction;
  }

  async refundPayment(transactionId: string, reason?: string): Promise<Transaction> {
    const transaction = await TransactionModel.findById(transactionId);
    if (!transaction) {
      throw new Error('Transaction not found');
    }

    if (transaction.status !== 'completed') {
      throw new Error('Can only refund completed transactions');
    }

    // Create refund transaction
    const refund = await TransactionModel.create({
      tenantId: transaction.tenantId,
      orderId: transaction.orderId,
      customerId: transaction.customerId,
      businessId: transaction.businessId,
      type: 'refund',
      method: transaction.method,
      amount: transaction.amount,
      currency: transaction.currency,
      status: 'completed',
      referenceId: transaction.id,
      metadata: { reason },
    });

    // If wallet payment, refund to wallet
    if (transaction.method === 'wallet' && transaction.customerId) {
      const wallet = await WalletModel.findByUserId(transaction.customerId);
      if (wallet) {
        await WalletModel.updateBalance(wallet.id, transaction.amount, 'add');
      }
    }

    await this.publishEvent('payment.refunded', {
      transactionId: refund.id,
      originalTransactionId: transactionId,
      amount: transaction.amount,
    });

    return refund;
  }

  async getWallet(userId: string): Promise<Wallet> {
    let wallet = await WalletModel.findByUserId(userId);
    
    if (!wallet) {
      // Create wallet if doesn't exist
      wallet = await WalletModel.create({
        tenantId: 'default', // Should get from user
        userId,
        balance: 0,
        currency: 'USD',
        type: 'customer',
      });
    }

    return wallet;
  }

  async addToWallet(userId: string, amount: number, reason: string): Promise<Wallet> {
    const wallet = await this.getWallet(userId);
    const updated = await WalletModel.updateBalance(wallet.id, amount, 'add');

    // Create transaction record
    await TransactionModel.create({
      tenantId: wallet.tenantId,
      customerId: userId,
      type: 'deposit',
      method: 'wallet',
      amount,
      currency: wallet.currency,
      status: 'completed',
      metadata: { reason },
    });

    return updated;
  }

  private async processWalletPayment(transaction: Transaction, customerId: string): Promise<void> {
    const wallet = await WalletModel.findByUserId(customerId);
    if (!wallet) {
      throw new Error('Wallet not found');
    }

    if (wallet.balance < transaction.amount) {
      await TransactionModel.updateStatus(transaction.id, 'failed');
      throw new Error('Insufficient wallet balance');
    }

    await WalletModel.updateBalance(wallet.id, transaction.amount, 'subtract');
    await TransactionModel.updateStatus(transaction.id, 'completed');
  }

  private async processCryptoPayment(transaction: Transaction): Promise<void> {
    // Web3 payment placeholder
    // In production, this would integrate with Web3 payment provider
    console.log('Processing crypto payment:', transaction.id);
    // For now, mark as pending - would be updated when blockchain confirms
    await TransactionModel.updateStatus(transaction.id, 'pending');
  }

  private async publishEvent(type: string, data: unknown): Promise<void> {
    console.log(`Event: ${type}`, data);
    // In production, publish to Event Bus
  }
}

