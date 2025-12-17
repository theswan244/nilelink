import type { Transaction } from '../types';
import { getDatabase } from '@nilelink/db';

export class TransactionModel {
  static async create(data: {
    tenantId: string;
    orderId?: string;
    customerId?: string;
    businessId?: string;
    type: string;
    method: string;
    amount: number;
    currency: string;
    status: string;
    transactionId?: string;
    referenceId?: string;
    metadata?: Record<string, unknown>;
  }): Promise<Transaction> {
    const db = getDatabase();
    const [transaction] = await db`
      INSERT INTO transactions (
        tenant_id, order_id, customer_id, business_id, type, method,
        amount, currency, status, transaction_id, reference_id, metadata
      )
      VALUES (
        ${data.tenantId}::uuid,
        ${data.orderId ? data.orderId + '::uuid' : null},
        ${data.customerId ? data.customerId + '::uuid' : null},
        ${data.businessId ? data.businessId + '::uuid' : null},
        ${data.type},
        ${data.method},
        ${data.amount},
        ${data.currency || 'USD'},
        ${data.status},
        ${data.transactionId || null},
        ${data.referenceId ? data.referenceId + '::uuid' : null},
        ${JSON.stringify(data.metadata || {})}::jsonb
      )
      RETURNING *
    `;
    return this.mapToTransaction(transaction);
  }

  static async findById(id: string): Promise<Transaction | null> {
    const db = getDatabase();
    const [transaction] = await db`
      SELECT * FROM transactions WHERE id = ${id}::uuid
    `;
    return transaction ? this.mapToTransaction(transaction) : null;
  }

  static async findByOrder(orderId: string): Promise<Transaction[]> {
    const db = getDatabase();
    const transactions = await db`
      SELECT * FROM transactions
      WHERE order_id = ${orderId}::uuid
      ORDER BY created_at DESC
    `;
    return transactions.map(this.mapToTransaction);
  }

  static async updateStatus(id: string, status: string, transactionId?: string): Promise<Transaction> {
    const db = getDatabase();
    const [transaction] = await db`
      UPDATE transactions
      SET status = ${status},
          transaction_id = COALESCE(${transactionId || null}, transaction_id),
          processed_at = CASE WHEN ${status} = 'completed' THEN NOW() ELSE processed_at END,
          updated_at = NOW()
      WHERE id = ${id}::uuid
      RETURNING *
    `;
    return this.mapToTransaction(transaction);
  }

  private static mapToTransaction(row: unknown): Transaction {
    const r = row as Record<string, unknown>;
    return {
      id: r.id as string,
      tenantId: r.tenant_id as string,
      orderId: r.order_id as string | undefined,
      customerId: r.customer_id as string | undefined,
      businessId: r.business_id as string | undefined,
      type: r.type as string,
      method: r.method as string,
      amount: Number(r.amount),
      currency: r.currency as string,
      status: r.status as string,
      transactionId: r.transaction_id as string | undefined,
      referenceId: r.reference_id as string | undefined,
      metadata: (r.metadata as Record<string, unknown>) || {},
      processedAt: r.processed_at ? new Date(r.processed_at as string) : undefined,
      createdAt: new Date(r.created_at as string),
      updatedAt: new Date(r.updated_at as string),
      deletedAt: r.deleted_at ? new Date(r.deleted_at as string) : undefined,
    };
  }
}

