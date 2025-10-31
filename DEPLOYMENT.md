# Deployment Guide

Guide for deploying your Privy.io Node.js application to production.

## Table of Contents

- [Pre-Deployment Checklist](#pre-deployment-checklist)
- [Environment Configuration](#environment-configuration)
- [Deployment Platforms](#deployment-platforms)
- [Security Best Practices](#security-best-practices)
- [Monitoring and Logging](#monitoring-and-logging)
- [Scaling Considerations](#scaling-considerations)

## Pre-Deployment Checklist

Before deploying to production, ensure:

- [ ] Environment variables are properly configured
- [ ] `.env` file is in `.gitignore`
- [ ] Error handling is implemented
- [ ] Rate limiting is configured
- [ ] Logging is set up
- [ ] TypeScript compiles without errors
- [ ] Dependencies are up to date
- [ ] Security best practices are followed
- [ ] API credentials are rotated for production
- [ ] Backup strategy is in place

## Environment Configuration

### Production Environment Variables

Create separate environment configurations for different stages:

**Development (.env.development)**
```env
APP_ID=dev_app_id
APP_SECRET=dev_app_secret
NODE_ENV=development
LOG_LEVEL=debug
```

**Production (.env.production)**
```env
APP_ID=prod_app_id
APP_SECRET=prod_app_secret
NODE_ENV=production
LOG_LEVEL=info
```

### Loading Environment Variables

Update `src/config.ts` to handle different environments:

```typescript
import "dotenv/config";
import { PrivyClient } from '@privy-io/node';

const env = process.env.NODE_ENV || 'development';

export const Config = {
  APP_ID: process.env.APP_ID!,
  APP_SECRET: process.env.APP_SECRET!,
  NODE_ENV: env,
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  PORT: parseInt(process.env.PORT || '3000', 10)
};

// Validate required environment variables
if (!Config.APP_ID || !Config.APP_SECRET) {
  throw new Error('Missing required environment variables: APP_ID, APP_SECRET');
}

export const privy = new PrivyClient({
  appId: Config.APP_ID,
  appSecret: Config.APP_SECRET
});
```

## Deployment Platforms

### AWS Lambda

Deploy as a serverless function.

**1. Install AWS SDK:**
```bash
npm install aws-sdk
```

**2. Create Lambda handler (`src/lambda.ts`):**
```typescript
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { privy } from './config.js';

export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    const body = JSON.parse(event.body || '{}');
    
    // Example: Create wallet
    const wallet = await privy.wallets().create({
      chain_type: body.chain_type || 'ethereum',
      user_id: body.user_id
    });

    return {
      statusCode: 200,
      body: JSON.stringify(wallet)
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal server error' })
    };
  }
};
```

**3. Deploy with AWS SAM or Serverless Framework:**
```yaml
# serverless.yml
service: privy-service

provider:
  name: aws
  runtime: nodejs18.x
  environment:
    APP_ID: ${env:APP_ID}
    APP_SECRET: ${env:APP_SECRET}

functions:
  createWallet:
    handler: dist/lambda.handler
    events:
      - http:
          path: /wallet
          method: post
```

### Heroku

Deploy to Heroku with Git.

**1. Create `Procfile`:**
```
web: node dist/index.js
```

**2. Set environment variables:**
```bash
heroku config:set APP_ID=your_app_id
heroku config:set APP_SECRET=your_app_secret
```

**3. Deploy:**
```bash
git push heroku main
```

### Vercel

Deploy serverless functions to Vercel.

**1. Create `api/wallet.ts`:**
```typescript
import { VercelRequest, VercelResponse } from '@vercel/node';
import { privy } from '../src/config.js';

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { chain_type, user_id } = req.body;
    
    const wallet = await privy.wallets().create({
      chain_type,
      user_id
    });

    res.status(200).json(wallet);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}
```

**2. Configure `vercel.json`:**
```json
{
  "buildCommand": "npm run build",
  "env": {
    "APP_ID": "@app-id",
    "APP_SECRET": "@app-secret"
  }
}
```

**3. Deploy:**
```bash
vercel --prod
```

### Docker

Containerize your application.

**1. Create `Dockerfile`:**
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY src ./src

# Build TypeScript
RUN npm run build

# Expose port
EXPOSE 3000

# Start application
CMD ["node", "dist/index.js"]
```

**2. Create `.dockerignore`:**
```
node_modules
dist
.env
.git
*.md
```

**3. Build and run:**
```bash
docker build -t privy-app .
docker run -p 3000:3000 \
  -e APP_ID=your_app_id \
  -e APP_SECRET=your_app_secret \
  privy-app
```

**4. Docker Compose (`docker-compose.yml`):**
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - APP_ID=${APP_ID}
      - APP_SECRET=${APP_SECRET}
      - NODE_ENV=production
    restart: unless-stopped
```

### Google Cloud Run

Deploy containerized app to Cloud Run.

**1. Build and push to Container Registry:**
```bash
gcloud builds submit --tag gcr.io/PROJECT_ID/privy-app
```

**2. Deploy:**
```bash
gcloud run deploy privy-app \
  --image gcr.io/PROJECT_ID/privy-app \
  --platform managed \
  --region us-central1 \
  --set-env-vars APP_ID=your_app_id,APP_SECRET=your_app_secret
```

### Railway

Simple deployment with Railway.

**1. Install Railway CLI:**
```bash
npm install -g @railway/cli
```

**2. Initialize and deploy:**
```bash
railway login
railway init
railway up
```

**3. Set environment variables:**
```bash
railway variables set APP_ID=your_app_id
railway variables set APP_SECRET=your_app_secret
```

## Security Best Practices

### 1. Environment Variables

Never hardcode credentials:

```typescript
// ❌ Bad
const privy = new PrivyClient({
  appId: 'cmhe3oswz0142l70cb89yezx7',
  appSecret: 'YjYbtXwibupFAwoDiYyLrLQwJu9YdeXv3Suy94GBTtXSCsTxh3yCWPS6DEhPiXNe39RffmVuNhU9r9v215CAU2h'
});

// ✅ Good
const privy = new PrivyClient({
  appId: process.env.APP_ID!,
  appSecret: process.env.APP_SECRET!
});
```

### 2. Secrets Management

Use a secrets manager for production:

**AWS Secrets Manager:**
```typescript
import { SecretsManager } from 'aws-sdk';

const secretsManager = new SecretsManager();

async function getSecret(secretName: string) {
  const data = await secretsManager.getSecretValue({ SecretId: secretName }).promise();
  return JSON.parse(data.SecretString!);
}

const secrets = await getSecret('privy-credentials');
const privy = new PrivyClient({
  appId: secrets.APP_ID,
  appSecret: secrets.APP_SECRET
});
```

**HashiCorp Vault:**
```typescript
import vault from 'node-vault';

const vaultClient = vault({
  endpoint: process.env.VAULT_ADDR,
  token: process.env.VAULT_TOKEN
});

const secrets = await vaultClient.read('secret/data/privy');
const privy = new PrivyClient({
  appId: secrets.data.data.APP_ID,
  appSecret: secrets.data.data.APP_SECRET
});
```

### 3. HTTPS Only

Ensure all API calls use HTTPS:

```typescript
// The Privy SDK uses HTTPS by default
// Never disable SSL verification in production
```

### 4. Rate Limiting

Implement rate limiting to prevent abuse:

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

### 5. Input Validation

Validate all inputs before processing:

```typescript
import { z } from 'zod';

const CreateWalletSchema = z.object({
  chain_type: z.enum(['ethereum', 'solana', 'bitcoin']),
  user_id: z.string().optional()
});

async function createWallet(input: unknown) {
  const validated = CreateWalletSchema.parse(input);
  return await privy.wallets().create(validated);
}
```

## Monitoring and Logging

### Structured Logging

Implement structured logging:

```typescript
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

// Usage
logger.info('Wallet created', { walletId: wallet.id, userId: user.id });
logger.error('Failed to create wallet', { error: error.message });
```

### Error Tracking

Integrate error tracking service:

```typescript
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV
});

try {
  await privy.wallets().create({ chain_type: 'ethereum' });
} catch (error) {
  Sentry.captureException(error);
  throw error;
}
```

### Performance Monitoring

Track API performance:

```typescript
async function monitoredOperation<T>(
  name: string,
  operation: () => Promise<T>
): Promise<T> {
  const start = Date.now();
  try {
    const result = await operation();
    const duration = Date.now() - start;
    logger.info(`${name} completed`, { duration });
    return result;
  } catch (error) {
    const duration = Date.now() - start;
    logger.error(`${name} failed`, { duration, error });
    throw error;
  }
}

// Usage
const wallet = await monitoredOperation(
  'create_wallet',
  () => privy.wallets().create({ chain_type: 'ethereum' })
);
```

## Scaling Considerations

### 1. Connection Pooling

Reuse Privy client instances:

```typescript
// ✅ Good - Single instance
export const privy = new PrivyClient({
  appId: Config.APP_ID,
  appSecret: Config.APP_SECRET
});

// ❌ Bad - Creating new instances
function getPrivy() {
  return new PrivyClient({
    appId: Config.APP_ID,
    appSecret: Config.APP_SECRET
  });
}
```

### 2. Caching

Cache frequently accessed data:

```typescript
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 600 }); // 10 minutes

async function getCachedUser(userId: string) {
  const cached = cache.get(userId);
  if (cached) return cached;

  const user = await privy.users().get(userId);
  cache.set(userId, user);
  return user;
}
```

### 3. Queue Processing

Use queues for bulk operations:

```typescript
import Bull from 'bull';

const walletQueue = new Bull('wallet-creation', {
  redis: process.env.REDIS_URL
});

walletQueue.process(async (job) => {
  const { userId, chainType } = job.data;
  return await privy.wallets().create({
    chain_type: chainType,
    user_id: userId
  });
});

// Add jobs
await walletQueue.add({ userId: 'user_123', chainType: 'ethereum' });
```

### 4. Load Balancing

Use a load balancer for multiple instances:

```nginx
# nginx.conf
upstream privy_app {
  server app1:3000;
  server app2:3000;
  server app3:3000;
}

server {
  listen 80;
  location / {
    proxy_pass http://privy_app;
  }
}
```

## Health Checks

Implement health check endpoints:

```typescript
import express from 'express';

const app = express();

app.get('/health', async (req, res) => {
  try {
    // Test Privy connection
    await privy.users().list({ limit: 1 });
    res.status(200).json({ status: 'healthy' });
  } catch (error) {
    res.status(503).json({ status: 'unhealthy', error: error.message });
  }
});

app.get('/ready', (req, res) => {
  res.status(200).json({ status: 'ready' });
});
```

## Backup and Recovery

### Database Backups

If storing wallet metadata:

```typescript
// Regular backup script
async function backupUserData() {
  const users = await getAllUsers();
  const backup = {
    timestamp: new Date().toISOString(),
    users: users
  };
  
  await fs.writeFile(
    `backup-${Date.now()}.json`,
    JSON.stringify(backup, null, 2)
  );
}
```

### Disaster Recovery Plan

1. Document recovery procedures
2. Test recovery process regularly
3. Keep backups in multiple locations
4. Monitor backup success/failure
5. Have rollback procedures ready

## Continuous Deployment

### GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
      
      - name: Deploy to production
        env:
          APP_ID: ${{ secrets.APP_ID }}
          APP_SECRET: ${{ secrets.APP_SECRET }}
        run: |
          # Your deployment commands here
```

## Post-Deployment

After deployment:

1. ✓ Verify health checks pass
2. ✓ Test critical endpoints
3. ✓ Monitor error rates
4. ✓ Check performance metrics
5. ✓ Review logs for issues
6. ✓ Verify environment variables
7. ✓ Test rollback procedure

## Resources

- [Privy Documentation](https://docs.privy.io)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [12 Factor App](https://12factor.net/)
