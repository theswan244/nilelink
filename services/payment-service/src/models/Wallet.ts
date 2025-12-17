import type { Wallet } from '../types';
import { getDatabase } from '@nilelink/db';

export class WalletModel {
  static async create(data: {
    tenantId: string;
    userId: string;
    balance?: number;
    currency?: string;
    type?: string;
  }): Promise<Wallet> {
    const db = getDatabase();
    const [wallet] = await db`
      INSERT INTO wallets (tenant_id, user_id, balance, currency, type)
      VALUES (
        ${data.tenantId}::uuid,
        ${data.userId}::uuid,
        ${data.balance || 0},
        ${data.currency || 'USD'},
        ${data.type || 'customer'}
      )
      RETURNING *
    `;
    return this.mapToWallet(wallet);
  }

  static async findByUserId(userId: string): Promise<Wallet | null> {
    const db = getDatabase();
    const [wallet] = await db`
      SELECT * FROM wallets WHERE user_id = ${userId}::uuid
    `;
    return wallet ? this.mapToWallet(wallet) : null;
  }

  static async updateBalance(id: string, amount: number, operation: 'add' | 'subtract'): Promise<Wallet> {
    const db = getDatabase();
    const [wallet] = await db`
      UPDATE wallets
      SET balance = CASE
        WHEN ${operation} = 'add' THEN balance + ${amount}
        WHEN ${operation} = 'subtract' THEN balance - ${amount}
      END,
      updated_at = NOW()
      WHERE id = ${id}::uuid
        AND (${operation} = 'add' OR balance >= ${amount})
      RETURNING *
    `;
    if (!wallet) {
      throw new Error('Insufficient balance or wallet not found');
    }
    return this.mapToWallet(wallet);
  }

  private static mapToWallet(row: unknown): Wallet {
    const r = row as Record<string, unknown>;
    return {
      id: r.id as string,
      tenantId: r.tenant_id as string,
      customerId: r.user_id as string,
      balance: Number(r.balance),
      currency: r.currency as string,
      transactions: [], // Would be loaded separately
      paymentMethods: [], // Would be loaded separately
      createdAt: new Date(r.created_at as string),
      updatedAt: new Date(r.updated_at as string),
      deletedAt: r.deleted_at ? new Date(r.deleted_at as string) : undefined,
    };
  }
}

