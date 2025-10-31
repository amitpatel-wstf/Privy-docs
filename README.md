# Privy.io Node.js Integration

A Node.js/TypeScript project for integrating with Privy.io's embedded wallet infrastructure.

## Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [API Reference](#api-reference)
- [Error Handling](#error-handling)
- [Examples](#examples)
- [Troubleshooting](#troubleshooting)

## Overview

This project demonstrates how to integrate Privy.io's Node.js SDK to manage embedded wallets, user authentication, and blockchain operations. Privy provides a simple way to add wallet functionality to your application without requiring users to have existing crypto wallets.

## Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn
- A Privy.io account with App ID and App Secret
- TypeScript knowledge (optional but recommended)

## Installation

1. Clone this repository:
```bash
git clone <your-repo-url>
cd privy
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables (see [Configuration](#configuration))

## Configuration

### Environment Variables

Create a `.env` file in the root directory with your Privy credentials:

```env
APP_ID=your_privy_app_id
APP_SECRET=your_privy_app_secret
```

**Important:** Never commit your `.env` file to version control. It's already included in `.gitignore`.

### Getting Privy Credentials

1. Sign up at [Privy.io](https://privy.io)
2. Create a new application in the Privy Dashboard
3. Copy your App ID and App Secret from the dashboard
4. Paste them into your `.env` file

### Configuration File

The `src/config.ts` file initializes the Privy client:

```typescript
import "dotenv/config";
import { PrivyClient } from '@privy-io/node';

export const Config = {
    APP_ID: process.env.APP_ID!,
    APP_SECRET: process.env.APP_SECRET!
}

export const privy = new PrivyClient({
  appId: Config.APP_ID,
  appSecret: Config.APP_SECRET
});
```

## Usage

### Running the Application

Build and run the TypeScript code:

```bash
npm start
```

This command compiles TypeScript to JavaScript and executes the output.

### Development Workflow

1. Make changes to files in the `src/` directory
2. Run `npm start` to compile and execute
3. Check the `dist/` directory for compiled JavaScript

## API Reference

### Wallet Operations

#### Create a Wallet

Create a new embedded wallet for a user:

```typescript
import { privy } from './config.js';

async function createWallet() {
  const wallet = await privy.wallets().create({ 
    chain_type: 'ethereum' 
  });
  
  console.log('Wallet ID:', wallet.id);
  console.log('Address:', wallet.address);
  return wallet;
}
```

**Supported Chain Types:**
- `ethereum` - Ethereum and EVM-compatible chains
- `solana` - Solana blockchain
- `bitcoin` - Bitcoin blockchain

#### Get Wallet Details

Retrieve information about an existing wallet:

```typescript
async function getWallet(walletId: string) {
  const wallet = await privy.wallets().get(walletId);
  console.log('Wallet:', wallet);
  return wallet;
}
```

#### List User Wallets

Get all wallets associated with a user:

```typescript
async function listUserWallets(userId: string) {
  const wallets = await privy.wallets().list({ user_id: userId });
  console.log('User wallets:', wallets);
  return wallets;
}
```

### User Operations

#### Get User by ID

```typescript
async function getUser(userId: string) {
  const user = await privy.users().get(userId);
  console.log('User:', user);
  return user;
}
```

#### Get User by Email

```typescript
async function getUserByEmail(email: string) {
  const user = await privy.users().getByEmail(email);
  console.log('User:', user);
  return user;
}
```

#### Create User

```typescript
async function createUser(email: string) {
  const user = await privy.users().create({
    email: email,
    create_embedded_wallet: true
  });
  console.log('Created user:', user);
  return user;
}
```

### Authentication

#### Verify Access Token

Verify a user's access token from the client:

```typescript
async function verifyToken(accessToken: string) {
  try {
    const claims = await privy.verifyAuthToken(accessToken);
    console.log('Token claims:', claims);
    return claims;
  } catch (error) {
    console.error('Invalid token:', error);
    throw error;
  }
}
```

## Error Handling

The Privy SDK provides specific error types for better error handling:

```typescript
import { APIError, PrivyAPIError } from '@privy-io/node';

try {
  // Your Privy API call
  const result = await privy.wallets().create({ chain_type: 'ethereum' });
} catch (error) {
  if (error instanceof APIError) {
    // API connection errors or non-success status codes (4xx, 5xx)
    console.error('API Error:', error.status, error.name);
    console.error('Message:', error.message);
  } else if (error instanceof PrivyAPIError) {
    // Other Privy SDK errors
    console.error('Privy SDK Error:', error.message);
  } else {
    // Non-Privy errors
    throw error;
  }
}
```

### Common Error Types

- `BadRequestError` (400) - Invalid request parameters
- `UnauthorizedError` (401) - Invalid credentials
- `ForbiddenError` (403) - Insufficient permissions
- `NotFoundError` (404) - Resource not found
- `RateLimitError` (429) - Too many requests
- `InternalServerError` (500) - Server error

## Examples

### Complete Wallet Creation Flow

```typescript
import { privy } from './config.js';
import { APIError, PrivyAPIError } from '@privy-io/node';

async function createUserWithWallet(email: string) {
  try {
    // Create user
    const user = await privy.users().create({
      email: email,
      create_embedded_wallet: true
    });
    
    console.log('User created:', user.id);
    
    // Create additional wallet if needed
    const wallet = await privy.wallets().create({ 
      chain_type: 'ethereum',
      user_id: user.id
    });
    
    console.log('Wallet created:', wallet.id);
    console.log('Wallet address:', wallet.address);
    
    return { user, wallet };
  } catch (error) {
    if (error instanceof APIError) {
      console.error('API Error:', error.status, error.message);
    } else if (error instanceof PrivyAPIError) {
      console.error('Privy Error:', error.message);
    }
    throw error;
  }
}
```

### Multi-Chain Wallet Setup

```typescript
async function createMultiChainWallets(userId: string) {
  const chains = ['ethereum', 'solana', 'bitcoin'] as const;
  const wallets = [];
  
  for (const chain of chains) {
    const wallet = await privy.wallets().create({
      chain_type: chain,
      user_id: userId
    });
    wallets.push(wallet);
    console.log(`${chain} wallet:`, wallet.address);
  }
  
  return wallets;
}
```

## Troubleshooting

### Common Issues

**Issue: "Invalid App ID or App Secret"**
- Verify your credentials in the `.env` file
- Ensure there are no extra spaces or quotes
- Check that the `.env` file is in the root directory

**Issue: "Module not found" errors**
- Run `npm install` to ensure all dependencies are installed
- Check that `"type": "module"` is in `package.json`
- Verify import paths end with `.js` extension

**Issue: TypeScript compilation errors**
- Run `npx tsc -b` to see detailed errors
- Check `tsconfig.json` configuration
- Ensure all type definitions are installed

**Issue: Rate limiting**
- Implement exponential backoff for retries
- Cache responses when possible
- Contact Privy support for rate limit increases

## Project Structure

```
privy/
├── src/
│   ├── config.ts       # Privy client configuration
│   └── index.ts        # Main application code
├── dist/               # Compiled JavaScript (generated)
├── .env                # Environment variables (not in git)
├── .gitignore          # Git ignore rules
├── package.json        # Project dependencies
├── tsconfig.json       # TypeScript configuration
└── README.md           # This file
```

## Additional Resources

- [Privy Documentation](https://docs.privy.io)
- [Privy Node.js SDK](https://docs.privy.io/basics/nodeJS/quickstart)
- [Privy Dashboard](https://dashboard.privy.io)
- [API Reference](https://docs.privy.io/reference/api)

## License

ISC

## Contributing

Feel free to submit issues and enhancement requests!
