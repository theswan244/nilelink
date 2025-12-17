export type EventType = 'pos.order.created' | 'pos.order.updated' | 'pos.order.completed' | 'pos.order.cancelled' | 'pos.order.refunded' | 'pos.session.opened' | 'pos.session.closed' | 'pos.shift.started' | 'pos.shift.ended' | 'pos.cash.drawer.opened' | 'pos.cash.drawer.closed' | 'pos.payment.processed' | 'pos.payment.failed' | 'inventory.stock.low' | 'inventory.stock.out' | 'inventory.movement.created' | 'inventory.batch.expiring' | 'inventory.batch.expired' | 'inventory.transfer.created' | 'inventory.transfer.completed' | 'inventory.adjustment.created' | 'inventory.reorder.suggested' | 'supplier.created' | 'supplier.updated' | 'supplier.product.updated' | 'supplier.purchase_order.created' | 'supplier.purchase_order.confirmed' | 'supplier.purchase_order.fulfilled' | 'supplier.contract.created' | 'supplier.contract.expired' | 'supplier.payment.processed' | 'delivery.order.created' | 'delivery.order.assigned' | 'delivery.order.accepted' | 'delivery.order.picked_up' | 'delivery.order.in_transit' | 'delivery.order.delivered' | 'delivery.order.failed' | 'delivery.driver.online' | 'delivery.driver.offline' | 'delivery.route.optimized' | 'customer.created' | 'customer.order.created' | 'customer.content.created' | 'customer.content.liked' | 'customer.content.commented' | 'customer.content.shared' | 'customer.follow.created' | 'customer.loyalty.points.earned' | 'customer.loyalty.tier.upgraded' | 'owner.business.created' | 'owner.branch.created' | 'owner.report.generated' | 'owner.risk.alert.created' | 'owner.ai.query.executed' | 'user.created' | 'user.updated' | 'tenant.created' | 'tenant.updated' | 'audit.log.created' | 'sync.completed' | 'sync.failed' | 'offline.mode.activated' | 'offline.mode.deactivated';
export interface BaseEvent {
    id: string;
    type: EventType;
    tenantId: string;
    userId?: string;
    timestamp: Date;
    version: string;
    metadata?: Record<string, unknown>;
}
export interface EventPayload<T = unknown> extends BaseEvent {
    data: T;
}
export interface EventHandler<T = unknown> {
    (event: EventPayload<T>): Promise<void> | void;
}
export interface EventSubscription {
    eventType: EventType;
    handler: EventHandler;
    options?: {
        retry?: boolean;
        maxRetries?: number;
        idempotencyKey?: string;
    };
}
//# sourceMappingURL=index.d.ts.map