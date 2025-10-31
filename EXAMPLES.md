# Privy.io Code Examples

This document contains practical examples for common Privy.io use cases.

## Table of Contents

- [Wallet Management](#wallet-management)
- [User Management](#user-management)
- [Transaction Signing](#transaction-signing)
- [Authentication](#authentication)
- [Advanced Patterns](#advanced-patterns)

## Wallet Management

### Example 1: Create and Fund a Wallet

```typescript
import { privy } from './config.js';

async function createAndFundWallet(userId: string) {
  // Create wallet
  const wallet = await privy.wallets().create({
    chain_type: 'ethereum',
    user_id: userId
  });

  console.log('New wallet address:', wallet.address);
  console.log('Wallet ID:', wallet.id);
  
  // In production, you would fund this wallet
  // through your preferred method (exchange, faucet, etc.)
  
  return wallet;
}
```

### Example 2: Get Wallet Balance

```typescript
async function getWalletInfo(walletId: string) {
  const wallet = await privy.wallets().get(walletId);
  
  console.log('Wallet Details:');
  console.log('- ID:', wallet.id);
  console.log('- Address:', wallet.address);
  console.log('- Chain:', wallet.chain_type);
  console.log('- Created:', wallet.created_at);
  
  return wallet;
}
```

### Example 3: Create Wallets for Multiple Chains

```typescript
async function setupMultiChainUser(email: string) {
  // Create user
  const user = await privy.users().create({
    email: email,
    create_embedded_wallet: false // We'll create wallets manually
  });

  // Create wallets for different chains
  const ethereumWallet = await privy.wallets().create({
    chain_type: 'ethereum',
    user_id: user.id
  });

  const solanaWallet = await privy.wallets().create({
    chain_type: 'solana',
    user_id: user.id
  });

  return {
    user,
    wallets: {
      ethereum: ethereumWallet,
      solana: solanaWallet
    }
  };
}
```

## User Management

### Example 4: Create User with Email

```typescript
async function registerUser(email: string) {
  try {
    const user = await privy.users().create({
      email: email,
      create_embedded_wallet: true
    });

    console.log('User registered successfully!');
    console.log('User ID:', user.id);
    console.log('Email:', user.email);
    
    return user;
  } catch (error) {
    console.error('Registration failed:', error);
    throw error;
  }
}
```

### Example 5: Find or Create User

```typescript
async function findOrCreateUser(email: string) {
  try {
    // Try to find existing user
    const existingUser = await privy.users().getByEmail(email);
    console.log('Found existing user:', existingUser.id);
    return existingUser;
  } catch (error) {
    // User doesn't exist, create new one
    console.log('Creating new user...');
    const newUser = await privy.users().create({
      email: email,
      create_embedded_wallet: true
    });
    console.log('Created new user:', newUser.id);
    return newUser;
  }
}
```

### Example 6: Update User Metadata

```typescript
async function updateUserProfile(userId: string, metadata: Record<string, any>) {
  const user = await privy.users().update(userId, {
    metadata: metadata
  });

  console.log('User profile updated:', user.id);
  return user;
}

// Usage
await updateUserProfile('user_123', {
  displayName: 'John Doe',
  preferences: {
    theme: 'dark',
    notifications: true
  }
});
```

## Transaction Signing

### Example 7: Sign a Transaction

```typescript
async function signTransaction(walletId: string, transaction: any) {
  try {
    const signature = await privy.wallets().signTransaction(walletId, {
      transaction: transaction
    });

    console.log('Transaction signed:', signature);
    return signature;
  } catch (error) {
    console.error('Signing failed:', error);
    throw error;
  }
}
```

### Example 8: Sign a Message

```typescript
async function signMessage(walletId: string, message: string) {
  const signature = await privy.wallets().signMessage(walletId, {
    message: message
  });

  console.log('Message signed:', signature);
  return signature;
}

// Usage
const signature = await signMessage('wallet_123', 'Hello, blockchain!');
```

## Authentication

### Example 9: Verify User Token

```typescript
async function authenticateUser(accessToken: string) {
  try {
    const claims = await privy.verifyAuthToken(accessToken);
    
    console.log('User authenticated:');
    console.log('- User ID:', claims.userId);
    console.log('- App ID:', claims.appId);
    console.log('- Issued at:', new Date(claims.issuedAt * 1000));
    console.log('- Expires at:', new Date(claims.expiration * 1000));
    
    return claims;
  } catch (error) {
    console.error('Authentication failed:', error);
    throw error;
  }
}
```

### Example 10: Protected API Endpoint

```typescript
import express from 'express';

const app = express();

async function authMiddleware(req: any, res: any, next: any) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const claims = await privy.verifyAuthToken(token);
    req.user = claims;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

app.get('/api/profile', authMiddleware, async (req, res) => {
  const user = await privy.users().get(req.user.userId);
  res.json(user);
});
```

## Advanced Patterns

### Example 11: Batch Wallet Creation

```typescript
async function createWalletsForUsers(userIds: string[]) {
  const results = await Promise.allSettled(
    userIds.map(userId =>
      privy.wallets().create({
        chain_type: 'ethereum',
        user_id: userId
      })
    )
  );

  const successful = results.filter(r => r.status === 'fulfilled');
  const failed = results.filter(r => r.status === 'rejected');

  console.log(`Created ${successful.length} wallets`);
  console.log(`Failed ${failed.length} wallets`);

  return { successful, failed };
}
```

### Example 12: Retry Logic with Exponential Backoff

```typescript
async function retryOperation<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (attempt === maxRetries - 1) throw error;
      
      const delay = baseDelay * Math.pow(2, attempt);
      console.log(`Attempt ${attempt + 1} failed, retrying in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw new Error('Max retries reached');
}

// Usage
const wallet = await retryOperation(() =>
  privy.wallets().create({ chain_type: 'ethereum' })
);
```

### Example 13: Wallet Activity Logger

```typescript
class WalletLogger {
  private logs: any[] = [];

  async createWallet(chainType: string, userId?: string) {
    const startTime = Date.now();
    
    try {
      const wallet = await privy.wallets().create({
        chain_type: chainType as any,
        user_id: userId
      });

      this.logs.push({
        action: 'create_wallet',
        success: true,
        duration: Date.now() - startTime,
        walletId: wallet.id,
        chainType
      });

      return wallet;
    } catch (error) {
      this.logs.push({
        action: 'create_wallet',
        success: false,
        duration: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error',
        chainType
      });
      throw error;
    }
  }

  getLogs() {
    return this.logs;
  }

  getStats() {
    const total = this.logs.length;
    const successful = this.logs.filter(l => l.success).length;
    const avgDuration = this.logs.reduce((sum, l) => sum + l.duration, 0) / total;

    return { total, successful, failed: total - successful, avgDuration };
  }
}
```

### Example 14: User Onboarding Flow

```typescript
async function onboardNewUser(email: string, chainTypes: string[] = ['ethereum']) {
  console.log(`Starting onboarding for ${email}...`);

  // Step 1: Create user
  const user = await privy.users().create({
    email: email,
    create_embedded_wallet: false
  });
  console.log('✓ User created:', user.id);

  // Step 2: Create wallets
  const wallets = [];
  for (const chainType of chainTypes) {
    const wallet = await privy.wallets().create({
      chain_type: chainType as any,
      user_id: user.id
    });
    wallets.push(wallet);
    console.log(`✓ ${chainType} wallet created:`, wallet.address);
  }

  // Step 3: Set initial metadata
  await privy.users().update(user.id, {
    metadata: {
      onboardedAt: new Date().toISOString(),
      walletCount: wallets.length
    }
  });
  console.log('✓ User metadata updated');

  console.log('Onboarding complete!');
  return { user, wallets };
}
```

### Example 15: Error Recovery Pattern

```typescript
import { APIError, PrivyAPIError } from '@privy-io/node';

async function safeWalletOperation(userId: string) {
  try {
    const wallet = await privy.wallets().create({
      chain_type: 'ethereum',
      user_id: userId
    });
    return { success: true, wallet };
  } catch (error) {
    if (error instanceof APIError) {
      // Handle specific API errors
      switch (error.status) {
        case 400:
          return { success: false, error: 'Invalid request parameters' };
        case 401:
          return { success: false, error: 'Authentication failed' };
        case 429:
          return { success: false, error: 'Rate limit exceeded, please try again later' };
        case 500:
          return { success: false, error: 'Server error, please try again' };
        default:
          return { success: false, error: `API error: ${error.message}` };
      }
    } else if (error instanceof PrivyAPIError) {
      return { success: false, error: `Privy error: ${error.message}` };
    } else {
      return { success: false, error: 'Unknown error occurred' };
    }
  }
}
```

## Testing Examples

### Example 16: Mock Privy Client for Testing

```typescript
// test-utils.ts
export class MockPrivyClient {
  private wallets = new Map();
  private users = new Map();

  wallets() {
    return {
      create: async (params: any) => {
        const wallet = {
          id: `wallet_${Date.now()}`,
          address: `0x${Math.random().toString(16).slice(2, 42)}`,
          chain_type: params.chain_type,
          user_id: params.user_id,
          created_at: new Date().toISOString()
        };
        this.wallets.set(wallet.id, wallet);
        return wallet;
      },
      get: async (walletId: string) => {
        const wallet = this.wallets.get(walletId);
        if (!wallet) throw new Error('Wallet not found');
        return wallet;
      }
    };
  }

  users() {
    return {
      create: async (params: any) => {
        const user = {
          id: `user_${Date.now()}`,
          email: params.email,
          created_at: new Date().toISOString()
        };
        this.users.set(user.id, user);
        return user;
      }
    };
  }
}
```

## Best Practices

1. **Always handle errors**: Use try-catch blocks and check for specific error types
2. **Implement rate limiting**: Add delays between bulk operations
3. **Cache when possible**: Store frequently accessed data to reduce API calls
4. **Use environment variables**: Never hardcode credentials
5. **Log operations**: Keep track of wallet and user operations for debugging
6. **Validate inputs**: Check parameters before making API calls
7. **Use TypeScript**: Take advantage of type safety
8. **Implement retries**: Handle transient failures gracefully

## Next Steps

- Explore the [Privy API Reference](https://docs.privy.io/reference/api)
- Check out the [Privy Dashboard](https://dashboard.privy.io)
- Join the Privy community for support
