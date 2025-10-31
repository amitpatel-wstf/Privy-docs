# Privy.io API Reference

Complete reference for the Privy Node.js SDK methods and types.

## Table of Contents

- [Client Setup](#client-setup)
- [Wallets API](#wallets-api)
- [Users API](#users-api)
- [Authentication](#authentication)
- [Types](#types)
- [Error Handling](#error-handling)

## Client Setup

### PrivyClient

Initialize the Privy client with your credentials.

```typescript
import { PrivyClient } from '@privy-io/node';

const privy = new PrivyClient({
  appId: 'your-app-id',
  appSecret: 'your-app-secret'
});
```

**Parameters:**
- `appId` (string, required): Your Privy application ID
- `appSecret` (string, required): Your Privy application secret

## Wallets API

Access wallet operations via `privy.wallets()`.

### create()

Create a new embedded wallet.

```typescript
const wallet = await privy.wallets().create(params);
```

**Parameters:**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `chain_type` | `'ethereum' \| 'solana' \| 'bitcoin'` | Yes | Blockchain type |
| `user_id` | `string` | No | Associate wallet with user |

**Returns:** `Wallet` object

**Example:**
```typescript
const wallet = await privy.wallets().create({
  chain_type: 'ethereum',
  user_id: 'user_123'
});
```

---

### get()

Retrieve wallet details by ID.

```typescript
const wallet = await privy.wallets().get(walletId);
```

**Parameters:**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `walletId` | `string` | Yes | Wallet identifier |

**Returns:** `Wallet` object

**Example:**
```typescript
const wallet = await privy.wallets().get('wallet_abc123');
```

---

### list()

List wallets with optional filters.

```typescript
const wallets = await privy.wallets().list(params);
```

**Parameters:**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `user_id` | `string` | No | Filter by user ID |
| `chain_type` | `string` | No | Filter by chain type |
| `limit` | `number` | No | Max results (default: 50) |
| `cursor` | `string` | No | Pagination cursor |

**Returns:** `{ data: Wallet[], next_cursor?: string }`

**Example:**
```typescript
const result = await privy.wallets().list({
  user_id: 'user_123',
  limit: 10
});

console.log(result.data); // Array of wallets
console.log(result.next_cursor); // For pagination
```

---

### signMessage()

Sign a message with a wallet.

```typescript
const signature = await privy.wallets().signMessage(walletId, params);
```

**Parameters:**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `walletId` | `string` | Yes | Wallet identifier |
| `message` | `string` | Yes | Message to sign |

**Returns:** `{ signature: string }`

**Example:**
```typescript
const result = await privy.wallets().signMessage('wallet_abc123', {
  message: 'Hello, blockchain!'
});
console.log(result.signature);
```

---

### signTransaction()

Sign a transaction with a wallet.

```typescript
const signature = await privy.wallets().signTransaction(walletId, params);
```

**Parameters:**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `walletId` | `string` | Yes | Wallet identifier |
| `transaction` | `object` | Yes | Transaction data |

**Returns:** `{ signature: string }`

**Example:**
```typescript
const result = await privy.wallets().signTransaction('wallet_abc123', {
  transaction: {
    to: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
    value: '1000000000000000000', // 1 ETH in wei
    data: '0x'
  }
});
```

---

### delete()

Delete a wallet.

```typescript
await privy.wallets().delete(walletId);
```

**Parameters:**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `walletId` | `string` | Yes | Wallet identifier |

**Returns:** `void`

**Example:**
```typescript
await privy.wallets().delete('wallet_abc123');
```

## Users API

Access user operations via `privy.users()`.

### create()

Create a new user.

```typescript
const user = await privy.users().create(params);
```

**Parameters:**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `email` | `string` | No* | User's email address |
| `phone` | `string` | No* | User's phone number |
| `wallet_address` | `string` | No* | External wallet address |
| `create_embedded_wallet` | `boolean` | No | Auto-create wallet (default: false) |
| `metadata` | `object` | No | Custom user metadata |

*At least one identifier (email, phone, or wallet_address) is required.

**Returns:** `User` object

**Example:**
```typescript
const user = await privy.users().create({
  email: 'user@example.com',
  create_embedded_wallet: true,
  metadata: {
    displayName: 'John Doe'
  }
});
```

---

### get()

Get user by ID.

```typescript
const user = await privy.users().get(userId);
```

**Parameters:**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `userId` | `string` | Yes | User identifier |

**Returns:** `User` object

**Example:**
```typescript
const user = await privy.users().get('user_123');
```

---

### getByEmail()

Get user by email address.

```typescript
const user = await privy.users().getByEmail(email);
```

**Parameters:**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `email` | `string` | Yes | User's email address |

**Returns:** `User` object

**Example:**
```typescript
const user = await privy.users().getByEmail('user@example.com');
```

---

### getByWalletAddress()

Get user by wallet address.

```typescript
const user = await privy.users().getByWalletAddress(address);
```

**Parameters:**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `address` | `string` | Yes | Wallet address |

**Returns:** `User` object

**Example:**
```typescript
const user = await privy.users().getByWalletAddress('0x742d35Cc...');
```

---

### update()

Update user information.

```typescript
const user = await privy.users().update(userId, params);
```

**Parameters:**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `userId` | `string` | Yes | User identifier |
| `metadata` | `object` | No | Custom user metadata |

**Returns:** `User` object

**Example:**
```typescript
const user = await privy.users().update('user_123', {
  metadata: {
    displayName: 'Jane Doe',
    preferences: { theme: 'dark' }
  }
});
```

---

### delete()

Delete a user.

```typescript
await privy.users().delete(userId);
```

**Parameters:**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `userId` | `string` | Yes | User identifier |

**Returns:** `void`

**Example:**
```typescript
await privy.users().delete('user_123');
```

---

### list()

List users with optional filters.

```typescript
const users = await privy.users().list(params);
```

**Parameters:**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `limit` | `number` | No | Max results (default: 50) |
| `cursor` | `string` | No | Pagination cursor |

**Returns:** `{ data: User[], next_cursor?: string }`

**Example:**
```typescript
const result = await privy.users().list({ limit: 20 });
console.log(result.data);
```

## Authentication

### verifyAuthToken()

Verify and decode a user's authentication token.

```typescript
const claims = await privy.verifyAuthToken(token);
```

**Parameters:**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| `token` | `string` | Yes | JWT access token |

**Returns:** `AuthTokenClaims` object

**Example:**
```typescript
const claims = await privy.verifyAuthToken('eyJhbGciOiJSUzI1NiIs...');
console.log(claims.userId);
console.log(claims.appId);
```

## Types

### Wallet

```typescript
interface Wallet {
  id: string;                    // Unique wallet identifier
  address: string;               // Blockchain address
  chain_type: 'ethereum' | 'solana' | 'bitcoin';
  user_id?: string;              // Associated user ID
  created_at: string;            // ISO 8601 timestamp
  imported: boolean;             // Whether wallet was imported
  delegated: boolean;            // Whether wallet is delegated
  wallet_index?: number;         // Index for HD wallets
}
```

### User

```typescript
interface User {
  id: string;                    // Unique user identifier
  created_at: string;            // ISO 8601 timestamp
  email?: {
    address: string;
    verified: boolean;
  };
  phone?: {
    number: string;
    verified: boolean;
  };
  wallet?: {
    address: string;
    chain_type: string;
    verified: boolean;
  };
  linked_accounts: LinkedAccount[];
  metadata?: Record<string, any>;
  has_accepted_terms: boolean;
}
```

### LinkedAccount

```typescript
interface LinkedAccount {
  type: 'wallet' | 'email' | 'phone' | 'google' | 'twitter' | 'discord' | 'github';
  address?: string;              // For wallet accounts
  email?: string;                // For email accounts
  phone?: string;                // For phone accounts
  username?: string;             // For social accounts
  verified: boolean;
  first_verified_at?: string;
  latest_verified_at?: string;
}
```

### AuthTokenClaims

```typescript
interface AuthTokenClaims {
  userId: string;                // User identifier
  appId: string;                 // Application identifier
  issuedAt: number;              // Unix timestamp
  expiration: number;            // Unix timestamp
}
```

## Error Handling

### Error Types

The Privy SDK throws specific error types for different scenarios:

#### APIError

Thrown when API requests fail (4xx, 5xx responses).

```typescript
import { APIError } from '@privy-io/node';

try {
  await privy.wallets().create({ chain_type: 'ethereum' });
} catch (error) {
  if (error instanceof APIError) {
    console.log(error.status);    // HTTP status code
    console.log(error.name);      // Error name (e.g., 'BadRequestError')
    console.log(error.message);   // Error message
  }
}
```

**Subtypes:**
- `BadRequestError` (400)
- `UnauthorizedError` (401)
- `ForbiddenError` (403)
- `NotFoundError` (404)
- `ConflictError` (409)
- `RateLimitError` (429)
- `InternalServerError` (500)

#### PrivyAPIError

Base class for all Privy SDK errors.

```typescript
import { PrivyAPIError } from '@privy-io/node';

try {
  await privy.users().get('invalid_id');
} catch (error) {
  if (error instanceof PrivyAPIError) {
    console.log(error.message);
  }
}
```

### Error Handling Pattern

```typescript
import { APIError, PrivyAPIError } from '@privy-io/node';

async function safeOperation() {
  try {
    return await privy.wallets().create({ chain_type: 'ethereum' });
  } catch (error) {
    if (error instanceof APIError) {
      // Handle API errors
      switch (error.status) {
        case 400:
          console.error('Invalid request:', error.message);
          break;
        case 401:
          console.error('Authentication failed');
          break;
        case 429:
          console.error('Rate limit exceeded');
          break;
        default:
          console.error('API error:', error.message);
      }
    } else if (error instanceof PrivyAPIError) {
      // Handle other Privy errors
      console.error('Privy error:', error.message);
    } else {
      // Handle unexpected errors
      console.error('Unexpected error:', error);
    }
    throw error;
  }
}
```

## Rate Limits

Privy enforces rate limits to ensure service stability:

- **Default limit**: 100 requests per minute per app
- **Burst limit**: 20 requests per second

When rate limited, you'll receive a `429` status code. Implement exponential backoff:

```typescript
async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries = 3
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (error) {
      if (error instanceof APIError && error.status === 429) {
        const delay = Math.pow(2, i) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
  throw new Error('Max retries exceeded');
}
```

## Pagination

List endpoints support cursor-based pagination:

```typescript
async function getAllWallets(userId: string) {
  const allWallets = [];
  let cursor: string | undefined;

  do {
    const result = await privy.wallets().list({
      user_id: userId,
      limit: 50,
      cursor
    });

    allWallets.push(...result.data);
    cursor = result.next_cursor;
  } while (cursor);

  return allWallets;
}
```

## Best Practices

1. **Cache tokens**: Store and reuse authentication tokens until expiration
2. **Handle errors gracefully**: Always catch and handle specific error types
3. **Implement retries**: Use exponential backoff for transient failures
4. **Respect rate limits**: Add delays between bulk operations
5. **Validate inputs**: Check parameters before making API calls
6. **Use TypeScript**: Leverage type safety for better development experience
7. **Secure credentials**: Never expose app secrets in client-side code
8. **Monitor usage**: Track API calls to stay within rate limits

## Additional Resources

- [Privy Documentation](https://docs.privy.io)
- [API Reference](https://docs.privy.io/reference/api)
- [Privy Dashboard](https://dashboard.privy.io)
- [GitHub Repository](https://github.com/privy-io)
