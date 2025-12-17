# Web3 Integration Guide

NileLink is designed with Web3 readiness in mind. This document explains the Web3 abstraction layer and how to integrate blockchain functionality.

## Overview

The Web3 integration is built on **abstraction layers** that allow the system to work with or without Web3 enabled. This provides flexibility and future-proofing.

## Architecture

```
┌─────────────────────────────────────────┐
│         Application Layer               │
│  (POS, Delivery, Supplier, Merchant)    │
└─────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────┐
│      Web3 Abstraction Layer              │
│      (@nilelink/web3 package)            │
│                                          │
│  ┌──────────┐  ┌──────────┐            │
│  │ Identity │  │ Payment  │            │
│  │ Provider │  │ Provider │            │
│  └──────────┘  └──────────┘            │
│                                          │
│  ┌──────────┐  ┌──────────┐            │
│  │  IPFS    │  │ Contract │            │
│  │ Provider │  │  Events  │            │
│  └──────────┘  └──────────┘            │
└─────────────────────────────────────────┘
                    │
        ┌───────────┴───────────┐
        ▼                       ▼
┌──────────────┐      ┌──────────────┐
│  Web3 Mode   │      │  Default Mode │
│  (Enabled)   │      │  (Disabled)   │
└──────────────┘      └──────────────┘
```

## Components

### 1. Identity Provider

Manages wallet-based identity verification and linking.

**Location**: `packages/web3/src/identity/`

**Features:**
- Wallet address verification
- Signature verification
- User-wallet linking
- Identity retrieval

**Usage:**
```typescript
import { createIdentityProvider } from '@nilelink/web3';

const identityProvider = createIdentityProvider();

// Verify wallet signature
const isValid = await identityProvider.verifyWallet(
  address,
  signature,
  message
);

// Link wallet to user
const identity = await identityProvider.linkWallet(userId, walletAddress);
```

### 2. Payment Provider

Handles cryptocurrency payments.

**Location**: `packages/web3/src/payment/`

**Features:**
- Create crypto payments
- Verify transactions
- Check payment status
- Support multiple currencies

**Usage:**
```typescript
import { createPaymentProvider } from '@nilelink/web3';

const paymentProvider = createPaymentProvider();

// Create payment
const payment = await paymentProvider.createPayment(
  orderId,
  amount,
  currency,
  walletAddress
);

// Verify payment
const verified = await paymentProvider.verifyPayment(transactionHash);
```

### 3. IPFS Provider

Manages decentralized file storage.

**Location**: `packages/web3/src/ipfs/`

**Features:**
- Upload files to IPFS
- Retrieve files from IPFS
- Generate IPFS URLs
- MIME type support

**Usage:**
```typescript
import { createIPFSProvider } from '@nilelink/web3';

const ipfsProvider = createIPFSProvider();

// Upload file
const metadata = await ipfsProvider.upload(
  fileBuffer,
  'image/png'
);

// Get file URL
const url = ipfsProvider.getUrl(metadata.cid);
```

### 4. Contract Event Listener

Listens to smart contract events.

**Location**: `packages/web3/src/events/`

**Features:**
- Subscribe to contract events
- Event filtering
- Historical event retrieval
- Real-time event streaming

**Usage:**
```typescript
import { createContractEventListener } from '@nilelink/web3';

const eventListener = createContractEventListener();

// Subscribe to events
await eventListener.subscribe(
  contractAddress,
  'OrderCreated',
  (event) => {
    console.log('Order created on-chain:', event);
  }
);
```

## Configuration

### Enable Web3

Set environment variables in `.env`:

```env
# Web3 Configuration
WEB3_ENABLED=true
WEB3_RPC_URL=https://mainnet.infura.io/v3/YOUR_PROJECT_ID
WEB3_CHAIN_ID=1
IPFS_GATEWAY_URL=https://ipfs.io/ipfs/
```

### Disable Web3

```env
WEB3_ENABLED=false
```

When disabled, all Web3 providers return default (no-op) implementations.

## Integration Examples

### 1. Wallet Authentication

```typescript
// In your authentication service
import { createIdentityProvider } from '@nilelink/web3';

async function authenticateWithWallet(
  address: string,
  signature: string,
  message: string
) {
  const identityProvider = createIdentityProvider();
  
  const isValid = await identityProvider.verifyWallet(
    address,
    signature,
    message
  );
  
  if (isValid) {
    // Create or retrieve user
    const identity = await identityProvider.getWalletIdentity(address);
    return identity;
  }
  
  throw new Error('Invalid wallet signature');
}
```

### 2. Crypto Payment Processing

```typescript
// In your payment service
import { createPaymentProvider } from '@nilelink/web3';

async function processCryptoPayment(
  orderId: string,
  amount: string,
  currency: string,
  walletAddress: WalletAddress
) {
  const paymentProvider = createPaymentProvider();
  
  // Create payment record
  const payment = await paymentProvider.createPayment(
    orderId,
    amount,
    currency,
    walletAddress
  );
  
  // Monitor for confirmation
  const checkPayment = setInterval(async () => {
    const status = await paymentProvider.getPaymentStatus(payment.id);
    if (status.status === 'confirmed') {
      clearInterval(checkPayment);
      // Update order status
    }
  }, 5000);
  
  return payment;
}
```

### 3. Decentralized File Storage

```typescript
// In your file upload service
import { createIPFSProvider } from '@nilelink/web3';

async function uploadToIPFS(file: File) {
  const ipfsProvider = createIPFSProvider();
  
  const buffer = await file.arrayBuffer();
  const metadata = await ipfsProvider.upload(
    Buffer.from(buffer),
    file.type
  );
  
  return {
    cid: metadata.cid,
    url: ipfsProvider.getUrl(metadata.cid),
  };
}
```

## Event Logging for Blockchain Sync

All domain events are structured to be blockchain-compatible:

```typescript
interface EventPayload {
  id: string;
  type: EventType;
  tenantId: string;
  userId?: string;
  timestamp: Date;
  version: string;
  data: unknown;
  metadata?: {
    // Blockchain-compatible metadata
    blockNumber?: number;
    transactionHash?: string;
    contractAddress?: string;
  };
}
```

This allows future sync to blockchain networks.

## Future Enhancements

### Planned Features

1. **Smart Contract Integration**
   - Order management contracts
   - Payment escrow contracts
   - Reputation system contracts

2. **Multi-Chain Support**
   - Ethereum
   - Polygon
   - Arbitrum
   - Base

3. **NFT Integration**
   - Loyalty tokens
   - Receipt NFTs
   - Product certificates

4. **DAO Governance**
   - Community governance
   - Voting mechanisms
   - Proposal system

## Best Practices

1. **Always Check Web3 Enabled**
   ```typescript
   if (!config.web3.enabled) {
     // Fallback to traditional methods
   }
   ```

2. **Handle Errors Gracefully**
   ```typescript
   try {
     await paymentProvider.createPayment(...);
   } catch (error) {
     // Fallback to traditional payment
   }
   ```

3. **Cache Blockchain Data**
   - Use Redis for transaction status
   - Avoid excessive RPC calls
   - Implement rate limiting

4. **Security Considerations**
   - Verify all signatures
   - Validate transaction hashes
   - Check block confirmations
   - Implement replay protection

## Testing

### Mock Providers

For testing, you can create mock providers:

```typescript
class MockIdentityProvider implements IdentityProvider {
  async verifyWallet() {
    return true; // Mock verification
  }
  // ... other methods
}
```

### Integration Tests

Test Web3 integration with test networks:

```env
WEB3_ENABLED=true
WEB3_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
WEB3_CHAIN_ID=11155111
```

## Resources

- [Ethers.js Documentation](https://docs.ethers.io/)
- [Web3.js Documentation](https://web3js.readthedocs.io/)
- [IPFS Documentation](https://docs.ipfs.io/)
- [Smart Contract Best Practices](https://consensys.github.io/smart-contract-best-practices/)

## Support

For Web3 integration questions:
- Check code examples in `packages/web3/src/`
- Review type definitions in `packages/types/src/web3/`
- Contact the development team

