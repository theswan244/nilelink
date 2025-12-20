# Event Bus Schema Documentation

All events published to the Event Bus follow a standardized envelope format and carry specific payload schemas. This document defines all event types, their schemas, and publishing services.

## Event Envelope Format

All events conform to this wrapper schema:

```json
{
  "eventId": "uuid",
  "eventType": "string",
  "timestamp": "ISO8601 datetime",
  "source": "service-name",
  "version": "1.0",
  "payload": {}
}
```

---

## Events

### 1. OrderCreated

**Source Service:** Order Service  
**Topic:** `order.created`  
**Subscribers:** Inventory Service, Payment Service, Delivery Service, AI Engine

**Payload Schema:**

```json
{
  "orderId": "uuid",
  "userId": "uuid",
  "items": [
    {
      "productId": "uuid",
      "quantity": "number",
      "price": "number"
    }
  ],
  "totalAmount": "number",
  "shippingAddress": "string",
  "createdAt": "ISO8601 datetime"
}
```

**Example:**

```json
{
  "eventId": "evt_123e4567-e89b-12d3-a456-426614174000",
  "eventType": "OrderCreated",
  "timestamp": "2024-01-15T10:30:00Z",
  "source": "order-service",
  "version": "1.0",
  "payload": {
    "orderId": "ord_550e8400-e29b-41d4-a716-446655440000",
    "userId": "usr_6ba7b810-9dad-11d1-80b4-00c04fd430c8",
    "items": [
      {
        "productId": "prd_6ba7b811-9dad-11d1-80b4-00c04fd430c8",
        "quantity": 2,
        "price": 29.99
      }
    ],
    "totalAmount": 59.98,
    "shippingAddress": "123 Main St, Cairo, Egypt",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### 2. OrderConfirmed

**Source Service:** Order Service  
**Topic:** `order.confirmed`  
**Subscribers:** Delivery Service, AI Engine

**Payload Schema:**

```json
{
  "orderId": "uuid",
  "userId": "uuid",
  "status": "confirmed",
  "confirmedAt": "ISO8601 datetime"
}
```

---

### 3. InventoryReserved

**Source Service:** Inventory Service  
**Topic:** `inventory.reserved`  
**Subscribers:** Order Service, Payment Service

**Payload Schema:**

```json
{
  "orderId": "uuid",
  "items": [
    {
      "productId": "uuid",
      "quantity": "number",
      "reservedQuantity": "number"
    }
  ],
  "reservationId": "uuid",
  "expiresAt": "ISO8601 datetime"
}
```

**Example:**

```json
{
  "eventId": "evt_550e8400-e29b-41d4-a716-446655440001",
  "eventType": "InventoryReserved",
  "timestamp": "2024-01-15T10:31:00Z",
  "source": "inventory-service",
  "version": "1.0",
  "payload": {
    "orderId": "ord_550e8400-e29b-41d4-a716-446655440000",
    "items": [
      {
        "productId": "prd_6ba7b811-9dad-11d1-80b4-00c04fd430c8",
        "quantity": 2,
        "reservedQuantity": 2
      }
    ],
    "reservationId": "rsv_550e8400-e29b-41d4-a716-446655440000",
    "expiresAt": "2024-01-15T18:31:00Z"
  }
}
```

---

### 4. PaymentProcessed

**Source Service:** Payment Service  
**Topic:** `payment.processed`  
**Subscribers:** Order Service, Delivery Service

**Payload Schema:**

```json
{
  "orderId": "uuid",
  "transactionId": "uuid",
  "amount": "number",
  "currency": "string (ISO 4217 code)",
  "status": "success|failed|pending",
  "method": "card|wallet|bank_transfer",
  "processedAt": "ISO8601 datetime"
}
```

**Example:**

```json
{
  "eventId": "evt_550e8400-e29b-41d4-a716-446655440002",
  "eventType": "PaymentProcessed",
  "timestamp": "2024-01-15T10:32:00Z",
  "source": "payment-service",
  "version": "1.0",
  "payload": {
    "orderId": "ord_550e8400-e29b-41d4-a716-446655440000",
    "transactionId": "txn_550e8400-e29b-41d4-a716-446655440000",
    "amount": 59.98,
    "currency": "EGP",
    "status": "success",
    "method": "card",
    "processedAt": "2024-01-15T10:32:00Z"
  }
}
```

---

### 5. DeliveryAssigned

**Source Service:** Delivery Service  
**Topic:** `delivery.assigned`  
**Subscribers:** Order Service, AI Engine

**Payload Schema:**

```json
{
  "deliveryId": "uuid",
  "orderId": "uuid",
  "driverId": "uuid",
  "status": "assigned",
  "estimatedDeliveryTime": "ISO8601 datetime",
  "assignedAt": "ISO8601 datetime"
}
```

**Example:**

```json
{
  "eventId": "evt_550e8400-e29b-41d4-a716-446655440003",
  "eventType": "DeliveryAssigned",
  "timestamp": "2024-01-15T10:33:00Z",
  "source": "delivery-service",
  "version": "1.0",
  "payload": {
    "deliveryId": "del_550e8400-e29b-41d4-a716-446655440000",
    "orderId": "ord_550e8400-e29b-41d4-a716-446655440000",
    "driverId": "drv_550e8400-e29b-41d4-a716-446655440000",
    "status": "assigned",
    "estimatedDeliveryTime": "2024-01-16T14:00:00Z",
    "assignedAt": "2024-01-15T10:33:00Z"
  }
}
```

---

### 6. OrderCompleted

**Source Service:** Order Service (triggered by Delivery Service event)  
**Topic:** `order.completed`  
**Subscribers:** AI Engine, Identity Service

**Payload Schema:**

```json
{
  "orderId": "uuid",
  "userId": "uuid",
  "status": "delivered",
  "completedAt": "ISO8601 datetime",
  "totalAmount": "number"
}
```

---

## Event Flow Diagram

```
┌─────────────┐
│Order Service│
└──────┬──────┘
       │
       ├─ OrderCreated
       │   │
       │   ├──> Inventory Service (reserve items)
       │   ├──> Payment Service (process payment)
       │   └──> Delivery Service (prepare shipment)
       │
       ├─ OrderConfirmed
       │   │
       │   ├──> Delivery Service (assign driver)
       │   └──> AI Engine (user insights)
       │
       └─ OrderCompleted
           │
           ├──> AI Engine (order analytics)
           └──> Identity Service (loyalty points)

┌──────────────────┐
│Inventory Service │
└────────┬─────────┘
         │
         └─ InventoryReserved
             │
             ├──> Order Service (confirm order)
             └──> Payment Service (verify balance)

┌────────────────┐
│Payment Service │
└────────┬───────┘
         │
         └─ PaymentProcessed
             │
             ├──> Order Service (update order status)
             └──> Delivery Service (initiate shipment)

┌─────────────────┐
│Delivery Service │
└────────┬────────┘
         │
         └─ DeliveryAssigned
             │
             ├──> Order Service (update order)
             └──> AI Engine (delivery insights)
```

---

## Event Subscription Matrix

| Event Type | Published By | Subscribed By | Purpose |
|---|---|---|---|
| OrderCreated | Order Service | Inventory, Payment, Delivery, AI | Begin order fulfillment |
| OrderConfirmed | Order Service | Delivery, AI | Confirm with customer |
| InventoryReserved | Inventory Service | Order, Payment | Verify stock & payment |
| PaymentProcessed | Payment Service | Order, Delivery | Authorize shipment |
| DeliveryAssigned | Delivery Service | Order, AI | Track delivery |
| OrderCompleted | Order Service | AI, Identity | Finalize order |

---

## Error Handling

### Failed Events

If a subscriber fails to process an event:

1. **Automatic Retry**: Event Bus attempts delivery up to 3 times with exponential backoff
2. **Dead Letter Queue**: After 3 failures, event moves to DLQ for manual inspection
3. **Notification**: Failed events logged with full context (service, error, retry count)

### Idempotency

All subscribers must implement idempotent handling:
- Events contain `eventId` for duplicate detection
- Subscribers should check `eventId` before processing
- Repeated events with same `eventId` should produce same result

---

## Event Versioning

Events include `version` field for backward compatibility:

- **v1.0**: Current production version
- **v2.0**: Planned future schema with additional fields

Subscribers should validate version and handle gracefully if unsupported.

---

## Testing Events

To manually publish events for testing:

```bash
# Connect to event-bus container
docker exec -it event-bus /bin/sh

# Publish test event
redis-cli

> PUBLISH order.created '{"eventId":"test-123","eventType":"OrderCreated",...}'
> (integer) 2  # Number of subscribers received
```

---

## Monitoring Events

Monitor event flow via Prometheus metrics:

- `event_published_total` - Total events published by service
- `event_processed_total` - Total events successfully processed
- `event_processing_duration_seconds` - Time to process events
- `event_failed_total` - Total events that failed processing

View in Grafana dashboard: `http://localhost:3000/d/events-flow`
