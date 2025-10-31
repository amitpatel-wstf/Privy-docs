# Privy.io Quick Start Guide

Get up and running with Privy.io in 5 minutes.

## Prerequisites

- Node.js 18+ installed
- npm or yarn
- A Privy.io account ([Sign up here](https://privy.io))

## Step 1: Get Your Privy Credentials

1. Go to [Privy Dashboard](https://dashboard.privy.io)
2. Create a new app or select an existing one
3. Copy your **App ID** and **App Secret**

## Step 2: Install Dependencies

```bash
npm install @privy-io/node dotenv
npm install -D @types/node typescript
```

## Step 3: Set Up Environment Variables

Create a `.env` file in your project root:

```env
APP_ID=your_app_id_here
APP_SECRET=your_app_secret_here
```

**Important:** Add `.env` to your `.gitignore` file!

## Step 4: Configure TypeScript

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "rootDir": "./src",
    "outDir": "./dist",
    "module": "nodenext",
    "target": "esnext",
    "types": ["node"],
    "sourceMap": true,
    "strict": true,
    "moduleDetection": "force",
    "skipLibCheck": true
  }
}
```

Update `package.json`:

```json
{
  "type": "module",
  "scripts": {
    "start": "npx tsc -b && node dist/index.js",
    "dev": "npx tsc -b && node --watch dist/index.js"
  }
}
```

## Step 5: Create Configuration File

Create `src/config.ts`:

```typescript
import "dotenv/config";
import { PrivyClient } from '@privy-io/node';

export const privy = new PrivyClient({
  appId: process.env.APP_ID!,
  appSecret: process.env.APP_SECRET!
});
```

## Step 6: Write Your First Code

Create `src/index.ts`:

```typescript
import { privy } from './config.js';
import { APIError, PrivyAPIError } from '@privy-io/node';

async function main() {
  try {
    // Create a new user
    const user = await privy.users().create({
      email: 'user@example.com',
      create_embedded_wallet: true
    });

    console.log('✓ User created:', user.id);
    console.log('✓ Email:', user.email?.address);

    // Create an Ethereum wallet
    const wallet = await privy.wallets().create({
      chain_type: 'ethereum',
      user_id: user.id
    });

    console.log('✓ Wallet created:', wallet.id);
    console.log('✓ Address:', wallet.address);

  } catch (error) {
    if (error instanceof APIError) {
      console.error('API Error:', error.status, error.message);
    } else if (error instanceof PrivyAPIError) {
      console.error('Privy Error:', error.message);
    } else {
      console.error('Error:', error);
    }
  }
}

main();
```

## Step 7: Run Your Code

```bash
npm start
```

You should see output like:

```
✓ User created: user_abc123xyz
✓ Email: user@example.com
✓ Wallet created: wallet_def456uvw
✓ Address: 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
```

## What's Next?

### Create Multi-Chain Wallets

```typescript
async function createMultiChainWallets(userId: string) {
  const chains = ['ethereum', 'solana', 'bitcoin'] as const;
  
  for (const chain of chains) {
    const wallet = await privy.wallets().create({
      chain_type: chain,
      user_id: userId
    });
    console.log(`${chain}:`, wallet.address);
  }
}
```

### Retrieve User Information

```typescript
async function getUserInfo(userId: string) {
  const user = await privy.users().get(userId);
  console.log('User:', user);
  
  // Get all user's wallets
  const wallets = await privy.wallets().list({ user_id: userId });
  console.log('Wallets:', wallets.data);
}
```

### Sign a Message

```typescript
async function signMessage(walletId: string) {
  const result = await privy.wallets().signMessage(walletId, {
    message: 'Hello, blockchain!'
  });
  console.log('Signature:', result.signature);
}
```

### Verify Authentication Token

```typescript
async function verifyUser(accessToken: string) {
  const claims = await privy.verifyAuthToken(accessToken);
  console.log('User ID:', claims.userId);
  console.log('App ID:', claims.appId);
}
```

## Common Patterns

### Find or Create User

```typescript
async function findOrCreateUser(email: string) {
  try {
    return await privy.users().getByEmail(email);
  } catch (error) {
    return await privy.users().create({
      email,
      create_embedded_wallet: true
    });
  }
}
```

### Error Handling

```typescript
import { APIError, PrivyAPIError } from '@privy-io/node';

try {
  const wallet = await privy.wallets().create({ chain_type: 'ethereum' });
} catch (error) {
  if (error instanceof APIError) {
    switch (error.status) {
      case 400:
        console.error('Bad request:', error.message);
        break;
      case 401:
        console.error('Unauthorized - check your credentials');
        break;
      case 429:
        console.error('Rate limited - slow down!');
        break;
      default:
        console.error('API error:', error.message);
    }
  } else if (error instanceof PrivyAPIError) {
    console.error('Privy error:', error.message);
  }
}
```

### Retry with Backoff

```typescript
async function retryOperation<T>(
  operation: () => Promise<T>,
  maxRetries = 3
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(r => setTimeout(r, Math.pow(2, i) * 1000));
    }
  }
  throw new Error('Max retries reached');
}

// Usage
const wallet = await retryOperation(() =>
  privy.wallets().create({ chain_type: 'ethereum' })
);
```

## Project Structure

```
your-project/
├── src/
│   ├── config.ts          # Privy client setup
│   └── index.ts           # Your application code
├── dist/                  # Compiled JavaScript (auto-generated)
├── .env                   # Environment variables (DO NOT COMMIT)
├── .gitignore            # Git ignore rules
├── package.json          # Dependencies
└── tsconfig.json         # TypeScript config
```

## Troubleshooting

### "Invalid App ID or App Secret"

- Check your `.env` file for typos
- Ensure no extra spaces or quotes around values
- Verify credentials in Privy Dashboard

### "Module not found" errors

- Run `npm install` to install dependencies
- Check that `"type": "module"` is in `package.json`
- Ensure imports end with `.js` extension

### TypeScript compilation errors

- Run `npx tsc -b` to see detailed errors
- Check `tsconfig.json` configuration
- Ensure `@types/node` is installed

### Rate limiting (429 errors)

- Add delays between API calls
- Implement exponential backoff
- Contact Privy support for higher limits

## Next Steps

- Read the [Full Documentation](./README.md)
- Explore [Code Examples](./EXAMPLES.md)
- Check the [API Reference](./API-REFERENCE.md)
- Visit [Privy Documentation](https://docs.privy.io)

## Need Help?

- [Privy Documentation](https://docs.privy.io)
- [Privy Dashboard](https://dashboard.privy.io)
- [API Reference](https://docs.privy.io/reference/api)
- [Community Support](https://privy.io/community)

## Security Reminders

- ✓ Never commit `.env` files
- ✓ Never expose App Secret in client-side code
- ✓ Use environment variables for all credentials
- ✓ Rotate secrets regularly
- ✓ Use HTTPS for all API calls
- ✓ Validate user inputs before API calls

Happy coding! 🚀
