# Deployment Guide

This guide covers deploying the Seller Center Chat System to production environments.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Configuration](#environment-configuration)
3. [Docker Deployment](#docker-deployment)
4. [Kubernetes Deployment](#kubernetes-deployment)
5. [Azure Deployment](#azure-deployment)
6. [Monitoring & Logging](#monitoring--logging)
7. [Security Checklist](#security-checklist)
8. [Rollback Procedures](#rollback-procedures)

---

## Prerequisites

### Infrastructure Requirements

- **Compute**: Kubernetes cluster or Docker-capable VMs
- **Database**: PostgreSQL 15+ (managed service recommended)
- **Cache**: Redis 7+ (managed service recommended)
- **Message Queue**: Apache Kafka (managed service recommended)
- **Search**: Elasticsearch 8+ (optional, managed service recommended)
- **Storage**: Azure Blob Storage or equivalent for file attachments

### Required Tools

- Docker 24+
- kubectl 1.28+
- Azure CLI (if deploying to Azure)
- Helm 3+ (for Kubernetes deployments)

### Access Requirements

- Container registry access (Azure Container Registry, Docker Hub, etc.)
- Kubernetes cluster admin access
- Database admin credentials
- CI/CD pipeline access (GitHub Actions)

---

## Environment Configuration

### 1. Production Environment Variables

Create a `.env.production` file:

```bash
# Application
NODE_ENV=production
API_VERSION=v1

# Database
DATABASE_URL=postgresql://user:password@prod-db.postgres.database.azure.com:5432/seller_chat
DATABASE_POOL_SIZE=20
DATABASE_SSL=true

# Redis
REDIS_URL=redis://prod-redis.redis.cache.windows.net:6380
REDIS_PASSWORD=your-redis-password
REDIS_TLS=true

# Kafka
KAFKA_BROKERS=prod-kafka:9093
KAFKA_CLIENT_ID=seller-chat-prod
KAFKA_SSL=true
KAFKA_SASL_USERNAME=your-username
KAFKA_SASL_PASSWORD=your-password

# Claude AI
ANTHROPIC_API_KEY=your-production-api-key
CLAUDE_MODEL=claude-sonnet-4-20250514
CLAUDE_MAX_TOKENS=4000

# Security
JWT_SECRET=your-secure-jwt-secret-here
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
ENCRYPTION_KEY=your-encryption-key

# CORS
CORS_ORIGINS=https://yourcustomerdomain.com,https://yoursellerdomain.com,https://youradmindomain.com

# External APIs (if applicable)
SELLER_API_URL=https://api.yourcompany.com/sellers
ORDER_API_URL=https://api.yourcompany.com/orders
PRODUCT_API_URL=https://api.yourcompany.com/products
INTERNAL_API_TOKEN=your-internal-token

# File Upload
MAX_FILE_SIZE=10485760
S3_BUCKET=prod-seller-chat-attachments
S3_REGION=eastus
AZURE_STORAGE_CONNECTION_STRING=your-connection-string

# Monitoring
SENTRY_DSN=https://your-sentry-dsn
DATADOG_API_KEY=your-datadog-key
LOG_LEVEL=info

# Rate Limiting
RATE_LIMIT_WINDOW=60000
RATE_LIMIT_MAX_REQUESTS=100
```

### 2. Secrets Management

**Using Azure Key Vault:**

```bash
# Store secrets in Azure Key Vault
az keyvault secret set --vault-name your-vault --name DATABASE-URL --value "..."
az keyvault secret set --vault-name your-vault --name ANTHROPIC-API-KEY --value "..."
az keyvault secret set --vault-name your-vault --name JWT-SECRET --value "..."
```

**Using Kubernetes Secrets:**

```bash
kubectl create secret generic seller-chat-secrets \
  --from-literal=database-url="..." \
  --from-literal=redis-url="..." \
  --from-literal=anthropic-api-key="..." \
  --from-literal=jwt-secret="..."
```

---

## Docker Deployment

### 1. Build Production Images

```bash
# Build all services
docker build -t seller-chat/chat-service:latest -f services/chat-service/Dockerfile services/chat-service
docker build -t seller-chat/realtime-service:latest -f services/realtime-service/Dockerfile services/realtime-service
docker build -t seller-chat/ai-orchestrator:latest -f services/ai-orchestrator/Dockerfile services/ai-orchestrator
docker build -t seller-chat/integration-service:latest -f services/integration-service/Dockerfile services/integration-service
```

### 2. Tag and Push to Registry

```bash
# Azure Container Registry
az acr login --name yourregistry
docker tag seller-chat/chat-service:latest yourregistry.azurecr.io/chat-service:v1.0.0
docker push yourregistry.azurecr.io/chat-service:v1.0.0
```

### 3. Docker Compose Production

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  chat-service:
    image: yourregistry.azurecr.io/chat-service:v1.0.0
    restart: always
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
    ports:
      - "3001:3001"
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3001/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  realtime-service:
    image: yourregistry.azurecr.io/realtime-service:v1.0.0
    restart: always
    environment:
      - NODE_ENV=production
      - REDIS_URL=${REDIS_URL}
    ports:
      - "3003:3003"

  ai-orchestrator:
    image: yourregistry.azurecr.io/ai-orchestrator:v1.0.0
    restart: always
    environment:
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
    ports:
      - "3004:3004"

  integration-service:
    image: yourregistry.azurecr.io/integration-service:v1.0.0
    restart: always
    ports:
      - "3005:3005"
```

---

## Kubernetes Deployment

### 1. Create Namespace

```bash
kubectl create namespace seller-chat-prod
kubectl config set-context --current --namespace=seller-chat-prod
```

### 2. Deploy Services

```bash
# Apply all Kubernetes manifests
kubectl apply -f infrastructure/kubernetes/

# Verify deployments
kubectl get deployments
kubectl get pods
kubectl get services
```

### 3. Configure Ingress

```yaml
# infrastructure/kubernetes/ingress.yml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: seller-chat-ingress
  annotations:
    kubernetes.io/ingress.class: nginx
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  tls:
    - hosts:
        - api.yourcompany.com
      secretName: seller-chat-tls
  rules:
    - host: api.yourcompany.com
      http:
        paths:
          - path: /chat
            pathType: Prefix
            backend:
              service:
                name: chat-service
                port:
                  number: 3001
```

### 4. Horizontal Pod Autoscaling

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: chat-service-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: chat-service
  minReplicas: 3
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

---

## Azure Deployment

### 1. Provision Azure Resources

```bash
# Create resource group
az group create --name seller-chat-prod --location eastus

# Create AKS cluster
az aks create \
  --resource-group seller-chat-prod \
  --name seller-chat-cluster \
  --node-count 3 \
  --node-vm-size Standard_D4s_v3 \
  --enable-managed-identity \
  --generate-ssh-keys

# Get cluster credentials
az aks get-credentials --resource-group seller-chat-prod --name seller-chat-cluster
```

### 2. Create Managed Services

```bash
# PostgreSQL Flexible Server
az postgres flexible-server create \
  --resource-group seller-chat-prod \
  --name seller-chat-db \
  --location eastus \
  --admin-user selleradmin \
  --admin-password YourSecurePassword123! \
  --sku-name Standard_D4s_v3 \
  --tier GeneralPurpose \
  --version 15

# Redis Cache
az redis create \
  --resource-group seller-chat-prod \
  --name seller-chat-redis \
  --location eastus \
  --sku Premium \
  --vm-size P1

# Storage Account
az storage account create \
  --name sellerchatprod \
  --resource-group seller-chat-prod \
  --location eastus \
  --sku Standard_LRS
```

### 3. Deploy with Azure DevOps

Create `azure-pipelines.yml`:

```yaml
trigger:
  - main

pool:
  vmImage: 'ubuntu-latest'

stages:
  - stage: Build
    jobs:
      - job: BuildAndPush
        steps:
          - task: Docker@2
            inputs:
              containerRegistry: 'yourACR'
              repository: 'chat-service'
              command: 'buildAndPush'
              Dockerfile: 'services/chat-service/Dockerfile'

  - stage: Deploy
    jobs:
      - deployment: DeployToAKS
        environment: 'production'
        strategy:
          runOnce:
            deploy:
              steps:
                - task: Kubernetes@1
                  inputs:
                    connectionType: 'Kubernetes Service Connection'
                    command: 'apply'
                    arguments: '-f infrastructure/kubernetes/'
```

---

## Monitoring & Logging

### 1. Application Insights

```typescript
// Add to services
import { ApplicationInsights } from '@azure/monitor-opentelemetry';

const appInsights = new ApplicationInsights({
  connectionString: process.env.APPLICATIONINSIGHTS_CONNECTION_STRING,
});
appInsights.start();
```

### 2. Prometheus & Grafana

```yaml
# Add metrics endpoint to services
/metrics:
  get:
    summary: Prometheus metrics
    responses:
      200:
        description: Metrics in Prometheus format
```

### 3. Centralized Logging

```yaml
# Filebeat configuration for log aggregation
filebeat.inputs:
  - type: container
    paths:
      - '/var/lib/docker/containers/*/*.log'

output.elasticsearch:
  hosts: ["${ELASTICSEARCH_URL}"]
  username: "${ES_USERNAME}"
  password: "${ES_PASSWORD}"
```

---

## Security Checklist

- [ ] All secrets stored in Azure Key Vault or Kubernetes Secrets
- [ ] HTTPS/TLS enabled for all services
- [ ] Database connections encrypted (SSL/TLS)
- [ ] Redis connections encrypted
- [ ] API rate limiting enabled
- [ ] CORS properly configured
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (using Prisma ORM)
- [ ] XSS protection enabled
- [ ] Helmet.js configured for security headers
- [ ] Dependencies scanned for vulnerabilities (npm audit, Snyk)
- [ ] Network policies configured in Kubernetes
- [ ] Pod security policies enabled
- [ ] Regular security updates scheduled

---

## Rollback Procedures

### Quick Rollback

```bash
# Kubernetes
kubectl rollout undo deployment/chat-service
kubectl rollout status deployment/chat-service

# Docker Compose
docker-compose -f docker-compose.prod.yml up -d --no-deps chat-service
```

### Database Migration Rollback

```bash
cd services/chat-service
npx prisma migrate resolve --rolled-back <migration_name>
```

### Full System Rollback

```bash
# Tag previous version
git tag -a v1.0.0-rollback -m "Rollback to v1.0.0"

# Trigger CI/CD with previous version
git push origin v1.0.0-rollback
```

---

## Performance Tuning

### Database Optimization

```sql
-- Add indexes for frequently queried fields
CREATE INDEX idx_conversations_seller_status ON conversations(seller_id, status);
CREATE INDEX idx_messages_conversation_created ON messages(conversation_id, created_at);

-- Enable connection pooling
-- Configure in DATABASE_POOL_SIZE environment variable
```

### Redis Optimization

```bash
# Configure Redis for production
maxmemory 2gb
maxmemory-policy allkeys-lru
```

### Node.js Optimization

```bash
# Set Node.js options for production
NODE_OPTIONS="--max-old-space-size=4096"
UV_THREADPOOL_SIZE=128
```

---

## Health Checks & Monitoring

### Endpoints

- Chat Service: `GET /health`
- Real-time Service: `GET /health`
- AI Orchestrator: `GET /health`
- Integration Service: `GET /health`

### Alerts

Configure alerts for:
- CPU usage > 80%
- Memory usage > 85%
- Response time > 2 seconds
- Error rate > 1%
- Database connection pool exhaustion
- WebSocket connection failures

---

## Backup & Disaster Recovery

### Database Backups

```bash
# Automated daily backups
az postgres flexible-server backup create \
  --resource-group seller-chat-prod \
  --name seller-chat-db \
  --backup-name daily-backup-$(date +%Y%m%d)
```

### Redis Persistence

```bash
# Enable AOF persistence
appendonly yes
appendfsync everysec
```

### Disaster Recovery Plan

1. **RTO (Recovery Time Objective)**: 1 hour
2. **RPO (Recovery Point Objective)**: 15 minutes
3. **Backup Location**: Secondary Azure region
4. **Failover Procedure**: Documented in runbook

---

## Support & Troubleshooting

### Common Issues

**Issue**: High response times
- Check database connection pool
- Verify Redis cache hit rate
- Review slow query logs

**Issue**: WebSocket disconnections
- Check Redis pub/sub configuration
- Verify load balancer sticky sessions
- Review network policies

**Issue**: AI API failures
- Check Anthropic API status
- Verify API key validity
- Review rate limiting settings

### Getting Help

- Documentation: `/docs`
- Support: support@yourcompany.com
- On-call: PagerDuty rotation

---

**Last Updated**: 2025-10-04
**Version**: 1.0.0
