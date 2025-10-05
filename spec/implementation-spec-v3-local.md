# Enterprise Seller Center Chat System - Implementation Specification

**Version:** 3.0 (Local Development Enabled)
**Date:** 2025-10-04
**Status:** Draft
**Deployment:** Local Development + Azure Production

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Local Development Setup](#2-local-development-setup)
3. [System Architecture](#3-system-architecture)
4. [Frontend Implementation](#4-frontend-implementation)
5. [Backend Services Implementation (Node.js)](#5-backend-services-implementation-nodejs)
6. [Python Services Implementation](#6-python-services-implementation)
7. [Database Implementation](#7-database-implementation)
8. [AI Integration (Claude Agent SDK)](#8-ai-integration-claude-agent-sdk)
9. [Real-time Communication](#9-real-time-communication)
10. [Storage & File Management](#10-storage--file-management)
11. [API Specifications](#11-api-specifications)
12. [Security Implementation](#12-security-implementation)
13. [Testing Strategy](#13-testing-strategy)
14. [Deployment Architecture](#14-deployment-architecture)
15. [Monitoring & Observability](#15-monitoring--observability)
16. [Development Phases](#16-development-phases)

---

## 1. Executive Summary

### 1.1 Project Overview

The Enterprise Seller Center Chat System is a multi-tenant, AI-powered real-time communication platform designed for a large e-commerce marketplace. It enables seamless conversations between customers, sellers, and AI agents with the goal of automating 60%+ of customer inquiries while maintaining high quality and compliance.

**Deployment Strategy:**
- **Local Development**: Docker Compose with local services (PostgreSQL, Redis, Kafka, Azurite)
- **Production**: Microsoft Azure (AKS, Azure Database, Azure Cache for Redis, Azure Blob Storage)

### 1.2 Key Objectives

- **Scale**: Support thousands of sellers, millions of customers, hundreds of millions of messages/year
- **Performance**: Sub-200ms API response time, 99.95% uptime SLA
- **AI Automation**: 60%+ of customer inquiries handled by Claude AI agents
- **User Experience**: Intuitive interfaces for customers, sellers, and admins
- **Developer Experience**: Easy local development with Docker Compose

### 1.3 Technology Stack Summary

| Layer | Technologies |
|-------|-------------|
| **Frontend** | Next.js 14+, TypeScript, Tailwind CSS, shadcn/ui, Zustand |
| **Backend (Node.js)** | NestJS, TypeScript, Prisma ORM, Node.js 20+ |
| **Backend (Python)** | FastAPI, Python 3.11+, SQLAlchemy, Pydantic |
| **AI** | Claude Agent SDK (@anthropic-ai/sdk), Anthropic Python SDK |
| **Database** | PostgreSQL 15+ (Docker local / Azure production) |
| **Cache** | Redis 7+ (Docker local / Azure production) |
| **Message Queue** | Apache Kafka (Docker local / Azure Event Hubs production) |
| **Search** | Elasticsearch 8+ (Docker local / Azure Cognitive Search production) |
| **Real-time** | Socket.io with Redis adapter |
| **Storage** | Azurite (local) / Azure Blob Storage (production) |
| **Container** | Docker Compose (local) / Azure Kubernetes Service (production) |
| **Monitoring** | Console logs (local) / Azure Monitor + Application Insights (production) |

### 1.4 Success Metrics

- **AI Automation Rate**: ≥60% of conversations fully handled by AI
- **Response Time**: <2 minutes average first response
- **Customer Satisfaction**: ≥4.5/5.0
- **System Uptime**: 99.95%
- **API Performance**: <200ms p95 response time
- **Concurrent Conversations**: 10,000+

---

## 2. Local Development Setup

### 2.1 Prerequisites

```bash
# Required software
- Node.js 20+
- Python 3.11+
- Docker Desktop (or Docker + Docker Compose)
- Git
- VS Code (recommended)

# Recommended VS Code extensions
- ESLint
- Prettier
- Prisma
- Python
- Docker
```

### 2.2 Project Structure

```
SellerCenter-Chat/
├── docker-compose.yml              # Local infrastructure
├── docker-compose.prod.yml         # Production-like local testing
├── .env.example                    # Environment variables template
├── .env.local                      # Local development config (gitignored)
├── package.json                    # Root workspace config
├── turbo.json                      # Turborepo configuration
├── README.md
├── CLAUDE.md
├── spec/
│   ├── implementation-spec-v3-local.md
│   └── api-documentation.md
│
├── services/
│   ├── chat-service/               # NestJS - Conversation management
│   │   ├── src/
│   │   ├── prisma/
│   │   ├── test/
│   │   ├── package.json
│   │   ├── Dockerfile
│   │   └── .env.example
│   │
│   ├── message-service/            # NestJS - Message persistence
│   │   ├── src/
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   ├── realtime-service/           # Socket.io - WebSocket
│   │   ├── src/
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   ├── integration-service/        # NestJS - External APIs
│   │   ├── src/
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   ├── notification-service/       # NestJS - Notifications
│   │   ├── src/
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   ├── ai-orchestrator/            # Python - AI routing
│   │   ├── app/
│   │   ├── tests/
│   │   ├── requirements.txt
│   │   ├── Dockerfile
│   │   └── .env.example
│   │
│   ├── analytics-service/          # Python - Metrics & reporting
│   │   ├── app/
│   │   ├── requirements.txt
│   │   └── Dockerfile
│   │
│   └── moderation-service/         # Python - Content moderation
│       ├── app/
│       ├── requirements.txt
│       └── Dockerfile
│
├── frontend/
│   ├── customer-widget/            # Next.js - Customer interface
│   │   ├── src/
│   │   ├── public/
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   ├── seller-dashboard/           # Next.js - Seller interface
│   │   ├── src/
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   └── admin-panel/                # Next.js - Admin interface
│       ├── src/
│       ├── package.json
│       └── Dockerfile
│
├── shared/
│   ├── types/                      # Shared TypeScript types
│   ├── utils/                      # Common utilities
│   └── constants/                  # Shared constants
│
├── infrastructure/
│   ├── local/
│   │   ├── docker-compose.yml      # Local development
│   │   ├── init-scripts/           # DB initialization
│   │   └── configs/                # Local configs
│   ├── kubernetes/                 # K8s manifests for production
│   └── terraform/                  # Infrastructure as Code (Azure)
│
└── scripts/
    ├── dev.sh                      # Start all services locally
    ├── setup.sh                    # Initial setup
    ├── test.sh                     # Run all tests
    └── seed.sh                     # Seed test data
```

### 2.3 Docker Compose Configuration

```yaml
# docker-compose.yml

version: '3.8'

services:
  # ============================================
  # Infrastructure Services
  # ============================================

  postgres:
    image: postgres:15-alpine
    container_name: seller-chat-postgres
    restart: unless-stopped
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: seller_chat
      POSTGRES_INITDB_ARGS: "-A md5"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./infrastructure/local/init-scripts:/docker-entrypoint-initdb.d
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: seller-chat-redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    command: redis-server --appendonly yes --requirepass redispass
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "--raw", "incr", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  zookeeper:
    image: confluentinc/cp-zookeeper:7.5.0
    container_name: seller-chat-zookeeper
    restart: unless-stopped
    environment:
      ZOOKEEPER_CLIENT_PORT: 2181
      ZOOKEEPER_TICK_TIME: 2000
    volumes:
      - zookeeper_data:/var/lib/zookeeper/data
      - zookeeper_logs:/var/lib/zookeeper/log

  kafka:
    image: confluentinc/cp-kafka:7.5.0
    container_name: seller-chat-kafka
    restart: unless-stopped
    depends_on:
      - zookeeper
    ports:
      - "9092:9092"
      - "9093:9093"
    environment:
      KAFKA_BROKER_ID: 1
      KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://localhost:9092,PLAINTEXT_INTERNAL://kafka:9093
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: PLAINTEXT:PLAINTEXT,PLAINTEXT_INTERNAL:PLAINTEXT
      KAFKA_INTER_BROKER_LISTENER_NAME: PLAINTEXT_INTERNAL
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: "true"
    volumes:
      - kafka_data:/var/lib/kafka/data
    healthcheck:
      test: ["CMD-SHELL", "kafka-broker-api-versions --bootstrap-server localhost:9092"]
      interval: 30s
      timeout: 10s
      retries: 5

  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.11.0
    container_name: seller-chat-elasticsearch
    restart: unless-stopped
    ports:
      - "9200:9200"
      - "9300:9300"
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
      - "ES_JAVA_OPTS=-Xms512m -Xmx512m"
    volumes:
      - es_data:/usr/share/elasticsearch/data
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:9200/_cluster/health || exit 1"]
      interval: 30s
      timeout: 10s
      retries: 5

  # Azurite - Azure Storage Emulator
  azurite:
    image: mcr.microsoft.com/azure-storage/azurite:latest
    container_name: seller-chat-azurite
    restart: unless-stopped
    ports:
      - "10000:10000"  # Blob service
      - "10001:10001"  # Queue service
      - "10002:10002"  # Table service
    volumes:
      - azurite_data:/data
    command: azurite --blobHost 0.0.0.0 --queueHost 0.0.0.0 --tableHost 0.0.0.0 --loose
    healthcheck:
      test: ["CMD", "nc", "-z", "localhost", "10000"]
      interval: 10s
      timeout: 5s
      retries: 3

  # ============================================
  # Optional: Development Tools
  # ============================================

  # pgAdmin - PostgreSQL GUI
  pgadmin:
    image: dpage/pgadmin4:latest
    container_name: seller-chat-pgadmin
    restart: unless-stopped
    ports:
      - "5050:80"
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@sellerchat.local
      PGADMIN_DEFAULT_PASSWORD: admin
      PGADMIN_CONFIG_SERVER_MODE: "False"
    volumes:
      - pgadmin_data:/var/lib/pgadmin
    profiles:
      - tools

  # Redis Commander - Redis GUI
  redis-commander:
    image: rediscommander/redis-commander:latest
    container_name: seller-chat-redis-commander
    restart: unless-stopped
    ports:
      - "8081:8081"
    environment:
      REDIS_HOSTS: local:redis:6379:0:redispass
    profiles:
      - tools

  # Kafka UI
  kafka-ui:
    image: provectuslabs/kafka-ui:latest
    container_name: seller-chat-kafka-ui
    restart: unless-stopped
    ports:
      - "8080:8080"
    environment:
      KAFKA_CLUSTERS_0_NAME: local
      KAFKA_CLUSTERS_0_BOOTSTRAPSERVERS: kafka:9093
      KAFKA_CLUSTERS_0_ZOOKEEPER: zookeeper:2181
    profiles:
      - tools

  # Mailhog - Email testing
  mailhog:
    image: mailhog/mailhog:latest
    container_name: seller-chat-mailhog
    restart: unless-stopped
    ports:
      - "1025:1025"  # SMTP
      - "8025:8025"  # Web UI
    profiles:
      - tools

volumes:
  postgres_data:
  redis_data:
  zookeeper_data:
  zookeeper_logs:
  kafka_data:
  es_data:
  azurite_data:
  pgadmin_data:

networks:
  default:
    name: seller-chat-network
    driver: bridge
```

### 2.4 Environment Configuration

```bash
# .env.local

# ============================================
# Application
# ============================================
NODE_ENV=development
LOG_LEVEL=debug

# ============================================
# Database (Local PostgreSQL)
# ============================================
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/seller_chat?schema=public
DATABASE_POOL_SIZE=10

# Read replicas (same as primary in local)
DATABASE_REPLICA_1_URL=postgresql://postgres:postgres@localhost:5432/seller_chat

# ============================================
# Redis (Local)
# ============================================
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=redispass
REDIS_DB=0

# ============================================
# Kafka (Local)
# ============================================
KAFKA_BROKERS=localhost:9092
KAFKA_CLIENT_ID=seller-chat-local
KAFKA_GROUP_ID=seller-chat-consumer-local

# ============================================
# Elasticsearch (Local)
# ============================================
ELASTICSEARCH_URL=http://localhost:9200

# ============================================
# Azure Blob Storage Emulator (Azurite)
# ============================================
# This is the default Azurite connection string
AZURE_STORAGE_CONNECTION_STRING=DefaultEndpointsProtocol=http;AccountName=devstoreaccount1;AccountKey=Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw==;BlobEndpoint=http://localhost:10000/devstoreaccount1;
AZURE_STORAGE_CONTAINER_NAME=chat-attachments

# ============================================
# Claude AI
# ============================================
ANTHROPIC_API_KEY=your-anthropic-api-key-here
CLAUDE_MODEL=claude-sonnet-4-20250514
CLAUDE_MAX_TOKENS=4000

# ============================================
# Service URLs (Local)
# ============================================
CHAT_SERVICE_URL=http://localhost:3001
MESSAGE_SERVICE_URL=http://localhost:3002
REALTIME_SERVICE_URL=http://localhost:3003
AI_ORCHESTRATOR_URL=http://localhost:3004
INTEGRATION_SERVICE_URL=http://localhost:3005
ANALYTICS_SERVICE_URL=http://localhost:3006
NOTIFICATION_SERVICE_URL=http://localhost:3007
MODERATION_SERVICE_URL=http://localhost:3008

# ============================================
# External APIs (Mock or Staging)
# ============================================
SELLER_API_URL=http://localhost:4001
ORDER_API_URL=http://localhost:4002
PRODUCT_API_URL=http://localhost:4003
INTERNAL_API_TOKEN=local-dev-token

# ============================================
# Authentication
# ============================================
JWT_SECRET=local-dev-secret-change-in-production-12345
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d

# ============================================
# File Upload
# ============================================
MAX_FILE_SIZE=10485760  # 10MB
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,application/pdf

# ============================================
# Email (Local - Mailhog)
# ============================================
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM=noreply@sellerchat.local

# ============================================
# Feature Flags
# ============================================
ENABLE_AI_AUTO_RESPONSE=true
ENABLE_MODERATION=false  # Disable for faster local dev
ENABLE_ANALYTICS=true

# ============================================
# CORS
# ============================================
CORS_ORIGINS=http://localhost:3000,http://localhost:3001,http://localhost:3002

# ============================================
# Monitoring (Local - disabled)
# ============================================
APPLICATIONINSIGHTS_CONNECTION_STRING=
ENABLE_APPLICATION_INSIGHTS=false
```

### 2.5 Initial Setup Script

```bash
#!/bin/bash
# scripts/setup.sh

set -e

echo "🚀 Setting up Seller Center Chat System..."

# Check prerequisites
echo "📋 Checking prerequisites..."

command -v node >/dev/null 2>&1 || { echo "❌ Node.js is required but not installed."; exit 1; }
command -v python3 >/dev/null 2>&1 || { echo "❌ Python 3 is required but not installed."; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "❌ Docker is required but not installed."; exit 1; }

echo "✅ Prerequisites satisfied"

# Copy environment file
echo "📝 Setting up environment variables..."
if [ ! -f .env.local ]; then
    cp .env.example .env.local
    echo "✅ Created .env.local - Please update with your API keys"
else
    echo "⚠️  .env.local already exists - skipping"
fi

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Install service dependencies
echo "📦 Installing service dependencies..."

# Node.js services
for service in chat-service message-service realtime-service integration-service notification-service; do
    echo "Installing dependencies for $service..."
    cd services/$service
    npm install
    cd ../..
done

# Python services
for service in ai-orchestrator analytics-service moderation-service; do
    echo "Installing dependencies for $service..."
    cd services/$service

    # Create virtual environment
    python3 -m venv venv
    source venv/bin/activate

    # Install dependencies
    pip install --upgrade pip
    pip install -r requirements.txt

    # Additional setup for moderation service
    if [ "$service" = "moderation-service" ]; then
        python -m spacy download en_core_web_sm
    fi

    deactivate
    cd ../..
done

# Frontend services
for frontend in customer-widget seller-dashboard admin-panel; do
    echo "Installing dependencies for $frontend..."
    cd frontend/$frontend
    npm install
    cd ../..
done

# Start infrastructure
echo "🐳 Starting Docker infrastructure..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 15

# Run database migrations
echo "🗄️  Running database migrations..."
cd services/chat-service
npx prisma generate
npx prisma migrate dev --name init
cd ../..

# Seed database
echo "🌱 Seeding database..."
./scripts/seed.sh

echo "✅ Setup complete!"
echo ""
echo "📚 Next steps:"
echo "1. Update .env.local with your Anthropic API key"
echo "2. Run './scripts/dev.sh' to start all services"
echo "3. Open http://localhost:3000 for customer widget"
echo ""
echo "🔧 Development tools:"
echo "- pgAdmin: http://localhost:5050 (run with: docker-compose --profile tools up)"
echo "- Redis Commander: http://localhost:8081"
echo "- Kafka UI: http://localhost:8080"
echo "- Mailhog: http://localhost:8025"
```

### 2.6 Development Start Script

```bash
#!/bin/bash
# scripts/dev.sh

set -e

echo "🚀 Starting Seller Center Chat System (Local Development)..."

# Check if infrastructure is running
if ! docker ps | grep -q seller-chat-postgres; then
    echo "📦 Starting infrastructure services..."
    docker-compose up -d
    echo "⏳ Waiting for services to be ready..."
    sleep 10
fi

# Load environment variables
export $(cat .env.local | grep -v '^#' | xargs)

# Start services using Turborepo (if available) or individually
if command -v turbo >/dev/null 2>&1; then
    echo "🏃 Starting all services with Turborepo..."
    turbo run dev --parallel
else
    echo "🏃 Starting services individually..."

    # Start Node.js services in background
    cd services/chat-service && npm run start:dev &
    cd services/message-service && npm run start:dev &
    cd services/realtime-service && npm run start:dev &
    cd services/integration-service && npm run start:dev &
    cd services/notification-service && npm run start:dev &

    # Start Python services in background
    cd services/ai-orchestrator && source venv/bin/activate && uvicorn app.main:app --reload --port 3004 &
    cd services/analytics-service && source venv/bin/activate && uvicorn app.main:app --reload --port 3006 &
    cd services/moderation-service && source venv/bin/activate && uvicorn app.main:app --reload --port 3008 &

    # Start frontend services
    cd frontend/customer-widget && npm run dev -- --port 3000 &
    cd frontend/seller-dashboard && npm run dev -- --port 3010 &
    cd frontend/admin-panel && npm run dev -- --port 3020 &

    echo "✅ All services started!"
fi

echo ""
echo "🌐 Services running at:"
echo "  Customer Widget:    http://localhost:3000"
echo "  Seller Dashboard:   http://localhost:3010"
echo "  Admin Panel:        http://localhost:3020"
echo ""
echo "  Chat API:           http://localhost:3001"
echo "  Message API:        http://localhost:3002"
echo "  Real-time WS:       ws://localhost:3003"
echo "  AI Orchestrator:    http://localhost:3004"
echo "  Integration API:    http://localhost:3005"
echo "  Analytics API:      http://localhost:3006"
echo "  Notification API:   http://localhost:3007"
echo "  Moderation API:     http://localhost:3008"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for user interrupt
wait
```

### 2.7 Database Seed Script

```bash
#!/bin/bash
# scripts/seed.sh

echo "🌱 Seeding database with test data..."

cd services/chat-service

# Run Prisma seed
npx prisma db seed

echo "✅ Database seeded successfully!"
```

```typescript
// services/chat-service/prisma/seed.ts

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create test sellers
  const seller1 = await prisma.seller.upsert({
    where: { externalSellerId: 'seller-techflow' },
    update: {},
    create: {
      externalSellerId: 'seller-techflow',
      companyName: 'TechFlow Electronics',
      tier: 'premium',
      status: 'active',
      chatSettings: {
        ai: {
          enabled: true,
          businessHoursOnly: false,
          maxAutoResponses: 5,
        },
        businessHours: {
          start: 9,
          end: 18,
          days: [1, 2, 3, 4, 5],
        },
      },
    },
  });

  const seller2 = await prisma.seller.upsert({
    where: { externalSellerId: 'seller-greenfashion' },
    update: {},
    create: {
      externalSellerId: 'seller-greenfashion',
      companyName: 'Green Fashion Store',
      tier: 'basic',
      status: 'active',
      chatSettings: {
        ai: {
          enabled: true,
          businessHoursOnly: true,
          maxAutoResponses: 3,
        },
      },
    },
  });

  // Create test agents
  const agent1 = await prisma.sellerAgent.create({
    data: {
      sellerId: seller1.id,
      externalUserId: 'agent-john',
      name: 'John Smith',
      email: 'john@techflow.com',
      role: 'agent',
      status: 'online',
      maxConcurrentChats: 5,
      autoAssign: true,
    },
  });

  // Create test customers
  const customer1 = await prisma.customer.upsert({
    where: { externalCustomerId: 'customer-alex' },
    update: {},
    create: {
      externalCustomerId: 'customer-alex',
      email: 'alex@example.com',
      name: 'Alex Morgan',
      profileData: { tier: 'regular' },
      communicationPreferences: { emailNotifications: true },
    },
  });

  const customer2 = await prisma.customer.upsert({
    where: { externalCustomerId: 'customer-jennifer' },
    update: {},
    create: {
      externalCustomerId: 'customer-jennifer',
      email: 'jennifer@example.com',
      name: 'Jennifer Smith',
      profileData: { tier: 'vip' },
      communicationPreferences: { emailNotifications: true },
    },
  });

  // Create test conversations
  const conversation1 = await prisma.conversation.create({
    data: {
      sellerId: seller1.id,
      customerId: customer1.id,
      assignedAgentId: agent1.id,
      status: 'open',
      channel: 'web',
      priority: 'normal',
      firstMessageAt: new Date(),
      lastMessageAt: new Date(),
    },
  });

  // Create test messages
  await prisma.message.createMany({
    data: [
      {
        conversationId: conversation1.id,
        senderId: customer1.id,
        senderType: 'customer',
        content: "Hi! I'm interested in the new POPUP gaming headset. Do you have it in stock?",
        contentType: 'text',
        createdAt: new Date(Date.now() - 60000),
      },
      {
        conversationId: conversation1.id,
        senderId: 'ai',
        senderType: 'ai',
        content: "Hello! Yes, we have the POPUP gaming headset in stock. It's a great choice for gaming!",
        contentType: 'text',
        isAiGenerated: true,
        aiModel: 'claude-sonnet-4-20250514',
        aiConfidence: 0.92,
        createdAt: new Date(Date.now() - 50000),
      },
      {
        conversationId: conversation1.id,
        senderId: customer1.id,
        senderType: 'customer',
        content: 'Perfect! What are the key features and specifications?',
        contentType: 'text',
        createdAt: new Date(Date.now() - 30000),
      },
    ],
  });

  console.log('✅ Database seeded with test data');
  console.log('Test accounts:');
  console.log('- Seller: TechFlow Electronics');
  console.log('- Agent: John Smith (john@techflow.com)');
  console.log('- Customer: Alex Morgan (alex@example.com)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

### 2.8 Turborepo Configuration (Optional but Recommended)

```json
// turbo.json

{
  "$schema": "https://turbo.build/schema.json",
  "pipeline": {
    "dev": {
      "cache": false,
      "persistent": true
    },
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**"]
    },
    "test": {
      "dependsOn": ["build"],
      "outputs": ["coverage/**"]
    },
    "lint": {
      "outputs": []
    }
  }
}
```

```json
// package.json (root)

{
  "name": "seller-center-chat",
  "version": "1.0.0",
  "private": true,
  "workspaces": [
    "services/*",
    "frontend/*"
  ],
  "scripts": {
    "dev": "turbo run dev --parallel",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint",
    "setup": "./scripts/setup.sh",
    "start": "./scripts/dev.sh",
    "docker:up": "docker-compose up -d",
    "docker:down": "docker-compose down",
    "docker:logs": "docker-compose logs -f",
    "db:migrate": "cd services/chat-service && npx prisma migrate dev",
    "db:seed": "./scripts/seed.sh",
    "db:reset": "cd services/chat-service && npx prisma migrate reset"
  },
  "devDependencies": {
    "turbo": "^1.11.0",
    "prettier": "^3.1.0",
    "eslint": "^8.55.0"
  }
}
```

### 2.9 Quick Start Guide

```markdown
# Quick Start Guide

## Prerequisites
- Node.js 20+
- Python 3.11+
- Docker Desktop
- Anthropic API Key

## 1. Clone Repository
```bash
git clone <repository-url>
cd SellerCenter-Chat
```

## 2. Run Setup Script
```bash
chmod +x scripts/*.sh
./scripts/setup.sh
```

## 3. Configure Environment
Edit `.env.local` and add your Anthropic API key:
```bash
ANTHROPIC_API_KEY=your-actual-api-key-here
```

## 4. Start Development
```bash
./scripts/dev.sh
```

## 5. Access Applications
- Customer Widget: http://localhost:3000
- Seller Dashboard: http://localhost:3010
- Admin Panel: http://localhost:3020

## Development Tools (Optional)
Start development tools:
```bash
docker-compose --profile tools up -d
```

- pgAdmin: http://localhost:5050
- Redis Commander: http://localhost:8081
- Kafka UI: http://localhost:8080
- Mailhog: http://localhost:8025

## Common Commands
```bash
# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Reset database
npm run db:reset

# Run tests
npm test
```
```

---

## 3. System Architecture

### 3.1 Local Development Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Local Development (Docker)                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────────────────────────────────────┐        │
│  │         Frontend (Running on Host)                  │        │
│  ├────────────────────────────────────────────────────┤        │
│  │  • Customer Widget (localhost:3000)                │        │
│  │  • Seller Dashboard (localhost:3010)               │        │
│  │  • Admin Panel (localhost:3020)                    │        │
│  └────────────────────────────────────────────────────┘        │
│                          │                                       │
│                          ▼                                       │
│  ┌────────────────────────────────────────────────────┐        │
│  │      Backend Services (Running on Host)             │        │
│  ├────────────────────────────────────────────────────┤        │
│  │  Node.js Services:                                 │        │
│  │  • Chat Service (3001)                             │        │
│  │  • Message Service (3002)                          │        │
│  │  • Real-time Service (3003)                        │        │
│  │  • Integration Service (3005)                      │        │
│  │  • Notification Service (3007)                     │        │
│  │                                                      │        │
│  │  Python Services:                                  │        │
│  │  • AI Orchestrator (3004)                          │        │
│  │  • Analytics Service (3006)                        │        │
│  │  • Moderation Service (3008)                       │        │
│  └────────────────────────────────────────────────────┘        │
│                          │                                       │
│                          ▼                                       │
│  ┌────────────────────────────────────────────────────┐        │
│  │    Infrastructure (Docker Containers)               │        │
│  ├────────────────────────────────────────────────────┤        │
│  │  • PostgreSQL 15 (5432)                            │        │
│  │  • Redis 7 (6379)                                  │        │
│  │  • Kafka + Zookeeper (9092)                        │        │
│  │  • Elasticsearch 8 (9200)                          │        │
│  │  • Azurite (10000-10002)                           │        │
│  │                                                      │        │
│  │  Optional Tools:                                   │        │
│  │  • pgAdmin (5050)                                  │        │
│  │  • Redis Commander (8081)                          │        │
│  │  • Kafka UI (8080)                                 │        │
│  │  • Mailhog (8025)                                  │        │
│  └────────────────────────────────────────────────────┘        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 3.2 Production Architecture (Azure)

[Same as v2 - Azure-based production architecture]

### 3.3 Environment Comparison

| Component | Local Development | Production (Azure) |
|-----------|-------------------|-------------------|
| **Database** | PostgreSQL in Docker | Azure Database for PostgreSQL |
| **Cache** | Redis in Docker | Azure Cache for Redis (Premium) |
| **Storage** | Azurite emulator | Azure Blob Storage |
| **Message Queue** | Kafka in Docker | Azure Event Hubs or Kafka on AKS |
| **Search** | Elasticsearch in Docker | Elasticsearch on AKS or Azure Cognitive Search |
| **Container Orchestration** | Docker Compose | Azure Kubernetes Service (AKS) |
| **Monitoring** | Console logs | Azure Monitor + Application Insights |
| **Secrets** | .env.local file | Azure Key Vault |
| **Load Balancer** | None (direct access) | Azure Application Gateway |
| **SSL/TLS** | None | Azure-managed certificates |

---

## 4. Frontend Implementation

[Same as v2 - Customer Widget, Seller Dashboard, Admin Panel implementations]

---

## 5. Backend Services Implementation (Node.js)

[Same as v2 - NestJS services implementation]

### 5.X Storage Service with Environment Detection

```typescript
// services/shared/storage.service.ts

import { Injectable, Logger } from '@nestjs/common';
import { BlobServiceClient, ContainerClient } from '@azure/storage-blob';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private blobServiceClient: BlobServiceClient;
  private containerClient: ContainerClient;
  private isLocal: boolean;

  constructor() {
    const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
    const containerName = process.env.AZURE_STORAGE_CONTAINER_NAME || 'chat-attachments';

    this.isLocal = connectionString.includes('devstoreaccount1');

    if (this.isLocal) {
      this.logger.log('Using Azurite (local storage emulator)');
    } else {
      this.logger.log('Using Azure Blob Storage (production)');
    }

    this.blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
    this.containerClient = this.blobServiceClient.getContainerClient(containerName);

    // Create container if it doesn't exist (for local development)
    this.initializeContainer();
  }

  private async initializeContainer() {
    try {
      await this.containerClient.createIfNotExists({
        access: 'blob',
      });
      this.logger.log(`Container '${this.containerClient.containerName}' ready`);
    } catch (error) {
      this.logger.error('Failed to initialize container', error);
    }
  }

  async uploadFile(
    file: Express.Multer.File,
    folder: string = 'attachments'
  ): Promise<{
    url: string;
    blobName: string;
    contentType: string;
    size: number;
  }> {
    try {
      const blobName = `${folder}/${uuidv4()}-${file.originalname}`;
      const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);

      await blockBlobClient.uploadData(file.buffer, {
        blobHTTPHeaders: {
          blobContentType: file.mimetype,
        },
        metadata: {
          originalName: file.originalname,
          uploadedAt: new Date().toISOString(),
          environment: this.isLocal ? 'local' : 'production',
        },
      });

      this.logger.log(`File uploaded: ${blobName}`);

      return {
        url: blockBlobClient.url,
        blobName,
        contentType: file.mimetype,
        size: file.size,
      };
    } catch (error) {
      this.logger.error('File upload failed', error);
      throw error;
    }
  }

  async deleteFile(blobName: string): Promise<void> {
    try {
      const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);
      await blockBlobClient.delete();
      this.logger.log(`File deleted: ${blobName}`);
    } catch (error) {
      this.logger.error('File deletion failed', error);
      throw error;
    }
  }

  async getFileUrl(blobName: string): Promise<string> {
    const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);

    if (this.isLocal) {
      // In local environment, return direct URL
      return blockBlobClient.url;
    } else {
      // In production, generate SAS token for temporary access
      // TODO: Implement SAS token generation
      return blockBlobClient.url;
    }
  }
}
```

---

## 6. Python Services Implementation

[Same as v2 - AI Orchestrator, Analytics, Moderation services]

### 6.X Configuration with Environment Detection

```python
# app/config.py

from pydantic_settings import BaseSettings
from typing import List
import os


class Settings(BaseSettings):
    # Application
    APP_NAME: str = "AI Orchestrator Service"
    DEBUG: bool = True
    ENVIRONMENT: str = "local"  # local or production

    # Anthropic API
    ANTHROPIC_API_KEY: str
    CLAUDE_MODEL: str = "claude-sonnet-4-20250514"
    CLAUDE_MAX_TOKENS: int = 4000

    # Service URLs
    INTEGRATION_SERVICE_URL: str = "http://localhost:3005"
    ANALYTICS_SERVICE_URL: str = "http://localhost:3006"

    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:3010",
        "http://localhost:3020"
    ]

    # Database
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/seller_chat"

    # Redis
    REDIS_URL: str = "redis://localhost:6379"
    REDIS_PASSWORD: str = "redispass"

    # Kafka
    KAFKA_BROKERS: str = "localhost:9092"

    class Config:
        env_file = ".env.local"
        case_sensitive = True

    @property
    def is_local(self) -> bool:
        """Check if running in local development environment"""
        return self.ENVIRONMENT == "local" or "localhost" in self.DATABASE_URL


settings = Settings()
```

---

## 7. Database Implementation

[Same as v2]

---

## 8. AI Integration (Claude Agent SDK)

[Same as v2]

---

## 9. Real-time Communication

[Same as v2]

---

## 10. Storage & File Management

### 10.1 Azurite Setup (Local Development)

Azurite is included in the Docker Compose configuration and provides a full Azure Blob Storage emulator.

**Access Azurite:**
- Blob service: http://localhost:10000
- Queue service: http://localhost:10001
- Table service: http://localhost:10002

**Default credentials:**
```
Account name: devstoreaccount1
Account key: Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw==
```

**Using Azure Storage Explorer (recommended for local development):**
1. Download [Azure Storage Explorer](https://azure.microsoft.com/en-us/products/storage/storage-explorer/)
2. Connect to Azurite using "Local Storage Emulator"
3. Browse containers and blobs visually

### 10.2 File Upload Testing (Local)

```typescript
// test-upload.ts

import { BlobServiceClient } from '@azure/storage-blob';
import * as fs from 'fs';

async function testUpload() {
  const connectionString =
    'DefaultEndpointsProtocol=http;AccountName=devstoreaccount1;AccountKey=Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw==;BlobEndpoint=http://localhost:10000/devstoreaccount1;';

  const blobServiceClient =
    BlobServiceClient.fromConnectionString(connectionString);
  const containerClient = blobServiceClient.getContainerClient('chat-attachments');

  // Create container
  await containerClient.createIfNotExists();

  // Upload a test file
  const blockBlobClient = containerClient.getBlockBlobClient('test.txt');
  const content = 'Hello, Azurite!';
  await blockBlobClient.upload(content, content.length);

  console.log('✅ Upload successful!');
  console.log('URL:', blockBlobClient.url);

  // Download and verify
  const downloadResponse = await blockBlobClient.download();
  const downloaded = await streamToString(downloadResponse.readableStreamBody);
  console.log('Downloaded content:', downloaded);
}

async function streamToString(readableStream) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    readableStream.on('data', (data) => {
      chunks.push(data.toString());
    });
    readableStream.on('end', () => {
      resolve(chunks.join(''));
    });
    readableStream.on('error', reject);
  });
}

testUpload().catch(console.error);
```

---

## 11. API Specifications

[Same as v2]

---

## 12. Security Implementation

### 12.1 Local Development Security

For local development, we use simplified security:

```typescript
// Local JWT configuration
export const jwtConfig = {
  secret: process.env.JWT_SECRET || 'local-dev-secret',
  expiresIn: process.env.JWT_EXPIRES_IN || '24h', // Longer for local dev
};

// Disable SSL verification for local services
if (process.env.NODE_ENV === 'development') {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}
```

### 12.2 Production Security

[Same as v2 - full security implementation for production]

---

## 13. Testing Strategy

### 13.1 Local Testing Script

```bash
#!/bin/bash
# scripts/test.sh

echo "🧪 Running tests..."

# Unit tests (Node.js)
echo "📦 Running Node.js unit tests..."
for service in chat-service message-service realtime-service integration-service notification-service; do
    echo "Testing $service..."
    cd services/$service
    npm test
    cd ../..
done

# Unit tests (Python)
echo "🐍 Running Python unit tests..."
for service in ai-orchestrator analytics-service moderation-service; do
    echo "Testing $service..."
    cd services/$service
    source venv/bin/activate
    pytest
    deactivate
    cd ../..
done

# Integration tests
echo "🔗 Running integration tests..."
npm run test:integration

# E2E tests
echo "🌐 Running E2E tests..."
npm run test:e2e

echo "✅ All tests passed!"
```

### 13.2 Test with Docker

```yaml
# docker-compose.test.yml

version: '3.8'

services:
  test-runner:
    build:
      context: .
      dockerfile: Dockerfile.test
    depends_on:
      - postgres
      - redis
    environment:
      DATABASE_URL: postgresql://postgres:postgres@postgres:5432/seller_chat_test
      REDIS_URL: redis://redis:6379
    command: npm run test:all
```

---

## 14. Deployment Architecture

### 14.1 Local Deployment (Docker Compose)

Already covered in Section 2.

### 14.2 Production Deployment (Azure)

[Same as v2 - Azure Kubernetes Service deployment]

### 14.3 Transition from Local to Production

**Step 1: Update environment variables**
```bash
# Change from .env.local to .env.production
DATABASE_URL=<azure-postgres-connection-string>
REDIS_URL=<azure-redis-connection-string>
AZURE_STORAGE_CONNECTION_STRING=<azure-blob-storage-connection-string>
```

**Step 2: Build Docker images**
```bash
# Build all services
docker build -t sellerchatacrprod.azurecr.io/chat-service:latest ./services/chat-service
docker build -t sellerchatacrprod.azurecr.io/ai-orchestrator:latest ./services/ai-orchestrator
# ... etc
```

**Step 3: Push to Azure Container Registry**
```bash
az acr login --name sellerchatacrprod
docker push sellerchatacrprod.azurecr.io/chat-service:latest
```

**Step 4: Deploy to AKS**
```bash
kubectl apply -f infrastructure/kubernetes/
```

---

## 15. Monitoring & Observability

### 15.1 Local Monitoring

**Console Logging:**
```typescript
// Simple console logging for local development
import { Logger } from '@nestjs/common';

const logger = new Logger('ChatService');
logger.log('Message received', { conversationId, messageId });
logger.error('Error processing message', { error, conversationId });
```

**Docker Logs:**
```bash
# View all infrastructure logs
docker-compose logs -f

# View specific service
docker-compose logs -f postgres
docker-compose logs -f redis
```

### 15.2 Production Monitoring

[Same as v2 - Azure Monitor + Application Insights]

---

## 16. Development Phases

### Phase 0: Local Environment Setup (Week 1)

**Goal**: Get all developers up and running locally

**Tasks**:
1. ✅ Create project structure
2. ✅ Set up Docker Compose with all infrastructure
3. ✅ Create setup scripts (setup.sh, dev.sh, seed.sh)
4. ✅ Configure Turborepo for monorepo management
5. ✅ Set up Azurite for local blob storage
6. ✅ Create database seed data
7. ✅ Document local development workflow
8. ✅ Create .env.example with all required variables

**Deliverables**:
- Developer can run `./scripts/setup.sh` and have everything working
- All infrastructure services running in Docker
- Test data loaded in database
- README with clear instructions

**Success Criteria**:
- New developer can be productive within 30 minutes
- All services start without errors
- Can send and receive messages locally

---

### Phase 1: Foundation (Weeks 2-5)

**Goal**: Core chat functionality working locally

**Tasks**:
1. Implement Chat Service (NestJS)
   - Conversation management
   - Participant tracking
   - Basic API endpoints
2. Implement Message Service (NestJS)
   - Message persistence
   - Message retrieval with pagination
3. Build basic Customer Chat Widget
   - Conversation list
   - Chat window
   - Message sending
4. Implement Real-time Service (Socket.io)
   - WebSocket connection management
   - Message broadcasting
   - Presence tracking
5. Set up Prisma with PostgreSQL
   - Schema definition
   - Migrations
   - Seed data

**Local Testing**:
- Run all services with `./scripts/dev.sh`
- Test message sending and receiving
- Verify real-time updates

**Deliverables**:
- Customers can create conversations
- Messages sent in real-time
- Basic seller dashboard shows conversations

**Success Criteria**:
- E2E test: Send message, receive response
- WebSocket connections stable
- Unit test coverage >70%

---

### Phase 2: AI Integration (Weeks 6-9)

**Goal**: AI agents working locally with Claude API

**Tasks**:
1. Build AI Orchestrator Service (Python/FastAPI)
   - Intent classification
   - Agent routing
   - Confidence scoring
2. Implement Product Expert Agent
   - Claude API integration
   - Tool calling (product search, inventory check)
   - Response generation
3. Create Integration Service (NestJS)
   - Mock external APIs for local testing
   - Product catalog API
   - Order API
4. Implement AI interaction logging
5. Build escalation logic

**Local Testing**:
- Test with real Anthropic API key
- Mock product/order APIs
- Verify AI responses

**Deliverables**:
- AI can answer product questions
- Tool calling works with mock APIs
- Escalation to human works

**Success Criteria**:
- 40%+ of test conversations handled by AI
- AI confidence accuracy >85%
- No false positive auto-responses

---

### Phase 3: Seller Dashboard & Features (Weeks 10-13)

**Goal**: Complete seller experience locally

**Tasks**:
1. Build Seller Dashboard UI
   - Active conversations view
   - Chat interface
   - Customer info panel
2. Implement agent assignment
3. Create quick replies and templates
4. Build file upload with Azurite
5. Implement conversation filters
6. Build notification system (using Mailhog for local testing)

**Local Testing**:
- Upload files to Azurite
- Test email notifications via Mailhog
- Multiple browser windows for testing

**Deliverables**:
- Sellers can manage conversations
- File uploads work with Azurite
- Notifications sent to Mailhog

**Success Criteria**:
- Agent can handle 5+ concurrent chats
- File upload/download works
- Email previews visible in Mailhog

---

### Phase 4: Admin Panel & Analytics (Weeks 14-17)

**Goal**: Admin tools and analytics working locally

**Tasks**:
1. Build Admin Dashboard
2. Implement Analytics Service (Python + Pandas)
   - Real-time metrics
   - Data aggregation
   - Report generation
3. Create analytics API endpoints
4. Build charts and visualizations
5. Implement seller onboarding flow

**Local Testing**:
- Generate test data with seed script
- Verify analytics calculations
- Test real-time metric updates

**Deliverables**:
- Admin dashboard shows KPIs
- Analytics service calculates metrics
- Charts render correctly

**Success Criteria**:
- Dashboard loads <3 seconds
- Metrics accurate
- Can onboard new sellers

---

### Phase 5: Testing & Optimization (Weeks 18-20)

**Goal**: Comprehensive testing and optimization

**Tasks**:
1. Write comprehensive unit tests
2. Write integration tests
3. Write E2E tests
4. Performance testing with k6 or Artillery
5. Security audit
6. Code review and refactoring
7. Documentation

**Local Testing**:
- Run full test suite
- Load test with 100+ concurrent users
- Security scanning

**Deliverables**:
- Test coverage >80%
- All E2E tests passing
- Performance benchmarks documented

**Success Criteria**:
- All tests green
- P95 response time <200ms locally
- Zero critical security issues

---

### Phase 6: Azure Migration & Production Deployment (Weeks 21-24)

**Goal**: Deploy to Azure production

**Tasks**:
1. Provision Azure infrastructure
   - AKS cluster
   - Azure Database for PostgreSQL
   - Azure Cache for Redis
   - Azure Blob Storage
   - Azure Key Vault
2. Update environment configuration
3. Build and push Docker images to ACR
4. Deploy to AKS
5. Configure Azure Monitor
6. Set up CI/CD pipelines
7. Gradual rollout (10% → 50% → 100%)
8. Production monitoring

**Testing**:
- Smoke tests in production
- Load testing in production
- Monitor metrics

**Deliverables**:
- System live in Azure
- CI/CD pipeline working
- Monitoring dashboards configured

**Success Criteria**:
- 99.95% uptime
- AI automation rate ≥60%
- Zero critical bugs

---

## Appendix A: Environment Variables Reference

### Local Development (.env.local)

```bash
# See Section 2.4 for complete .env.local configuration
```

### Production (.env.production)

```bash
# Application
NODE_ENV=production
LOG_LEVEL=info

# Azure Database for PostgreSQL
DATABASE_URL=postgresql://username@servername:password@servername.postgres.database.azure.com:5432/seller_chat?sslmode=require

# Azure Cache for Redis
REDIS_URL=rediss://servername.redis.cache.windows.net:6380
REDIS_PASSWORD=your-redis-access-key

# Azure Blob Storage
AZURE_STORAGE_CONNECTION_STRING=DefaultEndpointsProtocol=https;AccountName=...

# Kafka / Azure Event Hubs
KAFKA_BROKERS=namespace.servicebus.windows.net:9093

# Azure Application Insights
APPLICATIONINSIGHTS_CONNECTION_STRING=InstrumentationKey=...

# All other settings same as local but with production URLs
```

---

## Appendix B: Troubleshooting

### Common Local Development Issues

**Issue: Docker containers won't start**
```bash
# Solution: Check Docker is running
docker info

# Reset Docker volumes
docker-compose down -v
docker-compose up -d
```

**Issue: Port already in use**
```bash
# Find process using port
lsof -i :3001

# Kill process
kill -9 <PID>
```

**Issue: Database connection refused**
```bash
# Check PostgreSQL is running
docker-compose ps postgres

# View PostgreSQL logs
docker-compose logs postgres

# Restart PostgreSQL
docker-compose restart postgres
```

**Issue: Python service won't start**
```bash
# Activate virtual environment
cd services/ai-orchestrator
source venv/bin/activate

# Reinstall dependencies
pip install -r requirements.txt

# Check for errors
python -m app.main
```

**Issue: Azurite connection failed**
```bash
# Restart Azurite
docker-compose restart azurite

# Check Azurite logs
docker-compose logs azurite

# Verify port 10000 is available
netstat -an | grep 10000
```

---

## Appendix C: VS Code Configuration

### Recommended Extensions

```json
// .vscode/extensions.json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "prisma.prisma",
    "ms-python.python",
    "ms-azuretools.vscode-docker",
    "humao.rest-client",
    "ms-vscode.vscode-typescript-next",
    "bradlc.vscode-tailwindcss"
  ]
}
```

### Workspace Settings

```json
// .vscode/settings.json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "[python]": {
    "editor.defaultFormatter": "ms-python.black-formatter"
  },
  "python.linting.enabled": true,
  "python.linting.pylintEnabled": true,
  "files.exclude": {
    "**/.git": true,
    "**/.DS_Store": true,
    "**/node_modules": true,
    "**/__pycache__": true,
    "**/*.pyc": true
  }
}
```

### Launch Configuration

```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Chat Service",
      "type": "node",
      "request": "launch",
      "cwd": "${workspaceFolder}/services/chat-service",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "start:debug"]
    },
    {
      "name": "Debug AI Orchestrator",
      "type": "python",
      "request": "launch",
      "module": "uvicorn",
      "args": ["app.main:app", "--reload", "--port", "3004"],
      "cwd": "${workspaceFolder}/services/ai-orchestrator"
    }
  ]
}
```

---

## Appendix D: Useful Commands Cheat Sheet

```bash
# ============================================
# Docker Commands
# ============================================

# Start all infrastructure
docker-compose up -d

# Start with dev tools (pgAdmin, Redis Commander, etc.)
docker-compose --profile tools up -d

# View logs
docker-compose logs -f

# View logs for specific service
docker-compose logs -f postgres

# Stop all services
docker-compose down

# Stop and remove volumes (WARNING: deletes data)
docker-compose down -v

# Restart a service
docker-compose restart redis

# View running containers
docker-compose ps

# Execute command in container
docker-compose exec postgres psql -U postgres -d seller_chat

# ============================================
# Database Commands
# ============================================

# Run migrations
cd services/chat-service
npx prisma migrate dev

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Seed database
npm run db:seed

# Open Prisma Studio
npx prisma studio

# Generate Prisma Client
npx prisma generate

# ============================================
# Development Commands
# ============================================

# Start all services
npm run dev

# Start specific service
cd services/chat-service
npm run start:dev

# Run tests
npm test

# Run specific service tests
cd services/chat-service
npm test

# Lint code
npm run lint

# Build all services
npm run build

# ============================================
# Python Commands
# ============================================

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate  # macOS/Linux
venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Run Python service
uvicorn app.main:app --reload --port 3004

# Run Python tests
pytest

# Deactivate virtual environment
deactivate

# ============================================
# Debugging
# ============================================

# Check which process is using a port
lsof -i :3001  # macOS/Linux
netstat -ano | findstr :3001  # Windows

# Kill process by port
kill -9 $(lsof -t -i:3001)  # macOS/Linux

# View environment variables
printenv | grep SELLER_CHAT

# Test API endpoint
curl http://localhost:3001/health

# ============================================
# Git Commands
# ============================================

# Create feature branch
git checkout -b feature/your-feature-name

# Commit changes
git add .
git commit -m "feat: your feature description"

# Push to remote
git push origin feature/your-feature-name
```

---

**End of Implementation Specification v3.0 (Local Development Enabled)**

*This version enables full local development with Docker Compose while maintaining the ability to deploy to Azure production.*
