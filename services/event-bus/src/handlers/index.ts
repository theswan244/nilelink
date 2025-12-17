import type { EventPayload, EventType } from '@nilelink/types';

export interface EventHandler {
  eventType: EventType;
  handler: (event: EventPayload) => Promise<void>;
}

const handlers: EventHandler[] = [
  {
    eventType: 'pos.order.created',
    handler: async (event) => {
      console.log('📦 Order created:', event.data);
      // In production: Update inventory, send notifications, etc.
    },
  },
  {
    eventType: 'pos.order.completed',
    handler: async (event) => {
      console.log('✅ Order completed:', event.data);
      // In production: Update analytics, trigger fulfillment, etc.
    },
  },
  {
    eventType: 'pos.payment.processed',
    handler: async (event) => {
      console.log('💳 Payment processed:', event.data);
      // In production: Update order status, send receipt, etc.
    },
  },
  {
    eventType: 'inventory.stock.low',
    handler: async (event) => {
      console.log('⚠️ Low stock:', event.data);
      // In production: Send alerts, trigger reorder, etc.
    },
  },
  {
    eventType: 'delivery.order.assigned',
    handler: async (event) => {
      console.log('🚚 Delivery assigned:', event.data);
      // In production: Notify driver, update order status, etc.
    },
  },
  {
    eventType: 'delivery.order.delivered',
    handler: async (event) => {
      console.log('✅ Delivery completed:', event.data);
      // In production: Update order, process payment, etc.
    },
  },
];

export default handlers;

