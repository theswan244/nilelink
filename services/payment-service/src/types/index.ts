// Payment service specific types
// Re-export shared types and add service-specific types

export * from '@nilelink/types';

export interface Transaction {
  id: string;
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
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface Wallet {
  id: string;
  tenantId: string;
  customerId: string;
  balance: number;
  currency: string;
  transactions: unknown[];
  paymentMethods: unknown[];
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}
