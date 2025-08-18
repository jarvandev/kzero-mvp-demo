# Polkadot Local Chain Client Usage Guide

## Features

This Polkadot client provides the following functionality:
- 🔌 Connect to local Polkadot chain (default port 9944)
- 💰 Query account balances
- 📋 Get basic chain information
- 🔒 Secure connection management
- 🔐 zkLogin transaction submission
- 📤 Prepare and submit unsigned zkLogin calls

## Install Dependencies

```bash
npm install @polkadot/api @polkadot/types
```

## Usage

### 1. Basic Usage

```typescript
import { PolkadotClient } from './src/10.polkadot.js';

const client = new PolkadotClient();

try {
  // Connect to local chain
  await client.connect('ws://127.0.0.1:9944');
  
  // Query account balance
  const address = '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY';
  const balance = await client.getAccountBalance(address);
  console.log('Account balance:', balance);
  
} catch (error) {
  console.error('Operation failed:', error);
} finally {
  await client.disconnect();
}
```

### 2. Query Account Balance

```typescript
const balance = await client.getAccountBalance(address);

// Returns:
{
  free: "1000.0000 DOT",        // Available balance
  reserved: "50.0000 DOT",      // Reserved balance
  miscFrozen: "0.0000 DOT",     // Frozen balance
  feeFrozen: "0.0000 DOT",      // Fee frozen
  total: "1050.0000 DOT",       // Total balance
  unit: "DOT"                   // Token unit
}
```

### 3. Get Chain Information

```typescript
const chainInfo = await client.getChainInfo();

// Returns:
{
  name: "Polkadot",           // Chain name
  version: "0.9.42",          // Chain version
  tokenDecimals: 10,          // Token decimals
  tokenSymbol: "DOT"          // Token symbol
}
```

### 4. Submit zkLogin Transaction

```typescript
// Define zkLogin account
const account: ZkLoginAccount = {
  address: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY',
  jwt: 'your.jwt.token',
  proof: { /* your proof data */ },
  ephPrivateKey: '0x...',
  epoch: 12345
};

// Create transfer call
const transferCall = client.api.tx.balances.transferKeepAlive(
  'recipient_address',
  1000000000 // amount in smallest unit
);

// Submit using zkLogin
const result = await client.submitZkloginUnsigned(account, transferCall);
console.log('Transaction result:', result.result);
```

## Start Local Polkadot Chain

### Using Polkadot Binary

```bash
# Development mode
polkadot --dev --ws-external --rpc-external

# Or specify port
polkadot --dev --ws-external --rpc-external --ws-port 9944
```

### Using Docker

```bash
docker run -p 9944:9944 parity/polkadot:latest \
  --dev \
  --ws-external \
  --rpc-external \
  --ws-port 9944
```

## Testing

Run the test script:

```bash
npm run polkadot
```

### Test zkLogin functionality:

```bash
npm run zklogin
npm run zklogin-example
```

Or run directly:

```bash
npx tsx src/test_polkadot.ts
npx tsx src/test_zklogin.ts
npx tsx src/zklogin_example.ts
```

## Common Issues

### 1. Connection Refused (ECONNREFUSED)
- Ensure local Polkadot chain is running
- Check if port 9944 is occupied
- Confirm firewall settings

### 2. Invalid Account Address Format
- Use valid SS58 format addresses
- Ensure address length is correct (usually 48 characters)

### 3. Chain Not Synchronized
- Wait for chain to fully synchronize
- Check chain status logs

## API Reference

### PolkadotClient Class

#### Methods

- `connect(wsUrl?: string): Promise<void>` - Connect to Polkadot chain
- `getAccountBalance(address: string): Promise<BalanceInfo>` - Query account balance
- `getChainInfo(): Promise<ChainInfo>` - Get chain information
- `prepareCall(account, call): Promise<CallMaterials>` - Prepare zkLogin call
- `submitZkloginUnsigned(account, call): Promise<TransactionResult>` - Submit zkLogin transaction
- `disconnect(): Promise<void>` - Disconnect
- `isConnected(): boolean` - Check connection status

#### Properties

- `api: ApiPromise | null` - Polkadot API instance
- `wsProvider: WsProvider | null` - WebSocket provider

## Notes

1. Ensure to call `disconnect()` method after operations
2. Handle all possible error cases
3. Consider using retry mechanisms in production environments
4. Consider using connection pools to manage multiple connections 