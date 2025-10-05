# Enterprise Seller Center Chat System

> Multi-tenant, AI-powered real-time communication platform for e-commerce marketplaces

## 🚀 Quick Start

### Prerequisites

- **Node.js** 20+ ([Download](https://nodejs.org/))
- **Python** 3.11+ ([Download](https://www.python.org/downloads/))
- **Docker Desktop** ([Download](https://www.docker.com/products/docker-desktop))
- **Anthropic API Key** ([Get one](https://console.anthropic.com/))

### Installation

```bash
# 1. Clone the repository
git clone <repository-url>
cd SellerCenter-Chat

# 2. Run the setup script
./scripts/setup.sh

# 3. Update environment variables
# Edit .env.local and add your Anthropic API key
nano .env.local

# 4. Start infrastructure services
docker-compose up -d
```

## 📦 Project Structure

```
SellerCenter-Chat/
├── docker-compose.yml          # Local infrastructure
├── package.json                # Root workspace config
├── turbo.json                  # Turborepo configuration
│
├── services/                   # Backend microservices
│   ├── chat-service/          # NestJS - Conversation management
│   ├── message-service/       # NestJS - Message persistence
│   ├── realtime-service/      # Socket.io - WebSocket
│   ├── integration-service/   # NestJS - External APIs
│   ├── notification-service/  # NestJS - Notifications
│   ├── ai-orchestrator/       # Python - AI routing
│   ├── analytics-service/     # Python - Metrics
│   └── moderation-service/    # Python - Content moderation
│
├── frontend/                   # Frontend applications
│   ├── customer-widget/       # Next.js - Customer interface
│   ├── seller-dashboard/      # Next.js - Seller interface
│   └── admin-panel/           # Next.js - Admin interface
│
├── shared/                     # Shared code
│   ├── types/                 # TypeScript types
│   ├── utils/                 # Common utilities
│   └── constants/             # Shared constants
│
├── infrastructure/             # Deployment configs
│   ├── local/                 # Local dev configs
│   ├── kubernetes/            # K8s manifests
│   └── terraform/             # Infrastructure as Code
│
└── scripts/                    # Helper scripts
    ├── setup.sh               # Initial setup
    ├── dev.sh                 # Start development
    └── seed.sh                # Seed test data
```

## 🛠️ Development

### Infrastructure Services

Start all infrastructure services (PostgreSQL, Redis, Kafka, etc.):

```bash
# Start infrastructure
docker-compose up -d

# View logs
docker-compose logs -f

# Stop infrastructure
docker-compose down

# Start with development tools (pgAdmin, Redis Commander, etc.)
docker-compose --profile tools up -d
```

### Backend Services

Each backend service can be run independently:

```bash
# Chat Service (NestJS)
cd services/chat-service
npm install
npm run start:dev  # Runs on port 3001

# AI Orchestrator (Python)
cd services/ai-orchestrator
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 3004
```

### Frontend Services

```bash
# Customer Widget
cd frontend/customer-widget
npm install
npm run dev -- --port 3000

# Seller Dashboard
cd frontend/seller-dashboard
npm install
npm run dev -- --port 3010

# Admin Panel
cd frontend/admin-panel
npm install
npm run dev -- --port 3020
```

### Run All Services (with Turborepo)

```bash
# Install all dependencies
npm install

# Run all services in parallel
npm run dev

# Run specific services
npm run dev --filter=chat-service
npm run dev --filter=customer-widget
```

## 🔌 Service Ports

### Application Services

| Service | Port | Description |
|---------|------|-------------|
| Customer Widget | 3000 | Customer chat interface |
| Chat API | 3001 | Conversation management |
| Message API | 3002 | Message persistence |
| Real-time WS | 3003 | WebSocket server |
| AI Orchestrator | 3004 | AI routing & processing |
| Integration API | 3005 | External API integrations |
| Analytics API | 3006 | Metrics & reporting |
| Notification API | 3007 | Email/SMS notifications |
| Moderation API | 3008 | Content moderation |
| Seller Dashboard | 3010 | Seller management interface |
| Admin Panel | 3020 | Admin control panel |

### Infrastructure Services

| Service | Port | Description |
|---------|------|-------------|
| PostgreSQL | 5432 | Primary database |
| Redis | 6379 | Cache & session store |
| Kafka | 9092 | Message broker |
| Elasticsearch | 9200 | Search engine |
| Azurite (Blob) | 10000 | Azure Storage emulator |

### Development Tools (optional)

| Tool | Port | Credentials |
|------|------|-------------|
| pgAdmin | 5050 | admin@sellerchat.local / admin |
| Redis Commander | 8081 | N/A |
| Kafka UI | 8080 | N/A |
| Mailhog | 8025 | N/A |

## 🗄️ Database

### Run Migrations

```bash
cd services/chat-service
npx prisma migrate dev --name init
```

### Seed Test Data

```bash
./scripts/seed.sh
```

### Reset Database

```bash
cd services/chat-service
npx prisma migrate reset
```

### Browse Database

```bash
# Open Prisma Studio
cd services/chat-service
npx prisma studio

# Or use pgAdmin
# http://localhost:5050 (if running with --profile tools)
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run specific service tests
cd services/chat-service
npm test

# Run with coverage
npm test -- --coverage

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e
```

## 🏗️ Building for Production

```bash
# Build all services
npm run build

# Build specific service
npm run build --filter=chat-service
```

## 🐳 Docker Commands Reference

```bash
# Start all infrastructure
docker-compose up -d

# Start with dev tools
docker-compose --profile tools up -d

# View logs
docker-compose logs -f

# View logs for specific service
docker-compose logs -f postgres

# Stop all services
docker-compose down

# Stop and remove volumes (⚠️ deletes data)
docker-compose down -v

# Restart a service
docker-compose restart redis

# Check running containers
docker-compose ps

# Execute command in container
docker-compose exec postgres psql -U postgres -d seller_chat
```

## 📊 Key Features

### ✅ Phase 0: Local Environment (Implemented)
- ✅ Docker Compose infrastructure setup
- ✅ Environment configuration
- ✅ Development scripts
- ✅ Project structure

### 🔄 Phase 1: Foundation (In Progress)
- [ ] Chat Service (NestJS)
- [ ] Message Service (NestJS)
- [ ] Real-time Service (Socket.io)
- [ ] Customer Chat Widget (Next.js)
- [ ] Database schema & migrations

### 🤖 Phase 2: AI Integration (Planned)
- [ ] AI Orchestrator Service
- [ ] Product Expert Agent
- [ ] Integration Service
- [ ] Tool calling for external APIs

### 👥 Phase 3: Seller Dashboard (Planned)
- [ ] Seller Dashboard UI
- [ ] Agent assignment
- [ ] File uploads
- [ ] Notifications

### 📈 Phase 4: Admin & Analytics (Planned)
- [ ] Admin Dashboard
- [ ] Analytics Service
- [ ] Real-time metrics
- [ ] Reports

### 🚀 Phase 5: Production (Planned)
- [ ] Azure deployment
- [ ] CI/CD pipelines
- [ ] Monitoring & logging
- [ ] Load testing

## 🔧 Troubleshooting

### Port Already in Use

```bash
# Find process using port
lsof -i :3001

# Kill process
kill -9 <PID>
```

### Database Connection Issues

```bash
# Check PostgreSQL is running
docker-compose ps postgres

# View PostgreSQL logs
docker-compose logs postgres

# Restart PostgreSQL
docker-compose restart postgres
```

### Docker Issues

```bash
# Check Docker is running
docker info

# Reset Docker volumes
docker-compose down -v
docker-compose up -d
```

## 📚 Documentation

- [Implementation Specification](/spec/implementation-spec-v3-local.md)
- [Project Guidelines](/CLAUDE.md)
- [API Documentation](/spec/api-documentation.md) (coming soon)

## 🔐 Environment Variables

All configuration is in `.env.local`. Key variables:

```bash
# Required
ANTHROPIC_API_KEY=your-key-here

# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/seller_chat

# Redis
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=redispass

# Feature flags
ENABLE_AI_AUTO_RESPONSE=true
ENABLE_MODERATION=false
```

See `.env.example` for full configuration.

## 👨‍💻 Development Workflow

1. **Start infrastructure**: `docker-compose up -d`
2. **Install dependencies**: `npm install` (in each service)
3. **Run migrations**: `npm run db:migrate`
4. **Seed data**: `./scripts/seed.sh`
5. **Start services**: `npm run dev` (or individually)
6. **Make changes**: Edit code, hot-reload enabled
7. **Test**: `npm test`
8. **Commit**: Follow conventional commits

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make changes and test
3. Commit: `git commit -m "feat: your feature"`
4. Push: `git push origin feature/your-feature`
5. Create pull request

## 📝 License

Proprietary - All rights reserved

## 🆘 Support

For issues and questions:
- Check [Troubleshooting](#-troubleshooting)
- Review [Documentation](#-documentation)
- Contact the development team

---

**Status**: 🚧 In Development (Phase 0 Complete)

**Last Updated**: 2025-10-04
