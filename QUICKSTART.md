# Quick Start Guide - Enterprise Seller Center Chat

This guide will get you up and running with the entire system in **under 10 minutes**.

---

## Prerequisites

Ensure you have:
- ✅ Node.js 20+ installed
- ✅ Python 3.11+ installed
- ✅ Docker Desktop running
- ✅ Anthropic API key ([Get one here](https://console.anthropic.com/))

---

## Step 1: Initial Setup (2 minutes)

```bash
# Clone the repository
git clone <your-repo-url>
cd SellerCenter-Chat

# Run the automated setup script
chmod +x scripts/*.sh
./scripts/setup.sh
```

The setup script will:
- ✅ Check prerequisites
- ✅ Create .env.local from template
- ✅ Install root dependencies
- ✅ Create project directories
- ✅ Start Docker infrastructure
- ✅ Wait for services to be ready

---

## Step 2: Configure Environment (1 minute)

Edit `.env.local` and add your Anthropic API key:

```bash
nano .env.local
```

Update this line:
```env
ANTHROPIC_API_KEY=your-actual-api-key-here
```

Save and exit (`Ctrl+X`, then `Y`, then `Enter`)

---

## Step 3: Initialize Database (1 minute)

```bash
cd services/chat-service

# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Seed test data
npx prisma db seed

cd ../..
```

You should see:
```
✅ Database seeded successfully!

Test accounts created:
- Seller: TechFlow Electronics
- Agent: John Smith (john@techflow.com)
- Customer: Alex Morgan (alex@example.com)
```

---

## Step 4: Start Backend Services (3 minutes)

Open **4 separate terminal windows** and run each service:

### Terminal 1: Chat Service
```bash
cd services/chat-service
npm install
npm run start:dev
```

Wait for: `🚀 Chat Service is running` on **port 3001**

### Terminal 2: Real-time Service
```bash
cd services/realtime-service
npm install
npm run start:dev
```

Wait for: `🚀 Real-time Service is running` on **port 3003**

### Terminal 3: AI Orchestrator
```bash
cd services/ai-orchestrator

# Create and activate virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start service
uvicorn app.main:app --reload --port 3004
```

Wait for: `🚀 AI Orchestrator Service is starting` on **port 3004**

### Terminal 4: Integration Service
```bash
cd services/integration-service
npm install
npm run start:dev
```

Wait for: `🚀 Integration Service is running` on **port 3005**

---

## Step 5: Verify Everything Works (2 minutes)

### Check Infrastructure Services

```bash
# PostgreSQL
docker ps | grep postgres
# Should show: seller-chat-postgres

# Redis
docker ps | grep redis
# Should show: seller-chat-redis

# All Docker services
docker-compose ps
# All should show "Up" status
```

### Test the APIs

**Chat Service:**
```bash
# Get all conversations
curl http://localhost:3001/api/v1/conversations

# Get conversation stats
curl http://localhost:3001/api/v1/conversations/stats

# Open Swagger docs
open http://localhost:3001/api/docs  # macOS
# Or visit: http://localhost:3001/api/docs in browser
```

**Real-time Service:**
```bash
curl http://localhost:3003/health
# Expected: {"status":"healthy","service":"realtime-service","timestamp":"..."}
```

**AI Orchestrator:**
```bash
curl http://localhost:3004/health
# Expected: {"status":"healthy","service":"ai-orchestrator","timestamp":"..."}

# Open Swagger docs
open http://localhost:3004/docs
```

**Integration Service:**
```bash
# Get all products
curl http://localhost:3005/api/v1/products

# Search for headset
curl "http://localhost:3005/api/v1/products/search?q=headset"

# Check inventory
curl http://localhost:3005/api/v1/products/prod-headset-001/inventory

# Open Swagger docs
open http://localhost:3005/api/docs
```

---

## Step 6: Test AI Processing (1 minute)

Send a message to the AI Orchestrator:

```bash
curl -X POST http://localhost:3004/api/v1/ai/process-message \
  -H "Content-Type: application/json" \
  -d '{
    "conversation_id": "test-conv-1",
    "message": "Do you have the POPUP gaming headset in stock?",
    "seller_id": "seller-techflow",
    "customer_id": "customer-alex",
    "conversation_history": []
  }'
```

Expected response:
```json
{
  "should_respond": true,
  "response": "...",
  "confidence": 0.85,
  "intent": "availability_check",
  "agent_type": "product_expert",
  "tools_used": []
}
```

---

## 🎉 Success! Your System is Running

You now have a fully functional enterprise chat system running locally!

### Access Points

| Service | URL | Description |
|---------|-----|-------------|
| **Chat API** | http://localhost:3001 | Conversation management |
| **Chat Docs** | http://localhost:3001/api/docs | API documentation |
| **Real-time WS** | ws://localhost:3003 | WebSocket server |
| **AI Orchestrator** | http://localhost:3004 | AI processing |
| **AI Docs** | http://localhost:3004/docs | AI API docs |
| **Integration API** | http://localhost:3005 | Mock external APIs |
| **Integration Docs** | http://localhost:3005/api/docs | Mock API docs |

### Infrastructure Services

| Service | URL | Credentials |
|---------|-----|-------------|
| **PostgreSQL** | localhost:5432 | postgres / postgres |
| **Redis** | localhost:6379 | password: redispass |
| **Kafka** | localhost:9092 | - |
| **Elasticsearch** | localhost:9200 | - |

### Development Tools (Optional)

Start with: `docker-compose --profile tools up -d`

| Tool | URL | Credentials |
|------|-----|-------------|
| **pgAdmin** | http://localhost:5050 | admin@sellerchat.local / admin |
| **Redis Commander** | http://localhost:8081 | - |
| **Kafka UI** | http://localhost:8080 | - |
| **Mailhog** | http://localhost:8025 | - |

---

## What's Next?

### Test the System

1. **Create a conversation:**
```bash
curl -X POST http://localhost:3001/api/v1/conversations \
  -H "Content-Type: application/json" \
  -d '{
    "sellerId": "<seller-id-from-db>",
    "customerId": "<customer-id-from-db>",
    "channel": "web",
    "priority": "normal"
  }'
```

2. **Send a message:**
```bash
curl -X POST http://localhost:3001/api/v1/conversations/<conversation-id>/messages \
  -H "Content-Type: application/json" \
  -d '{
    "senderId": "<customer-id>",
    "senderType": "customer",
    "content": "Hello! I need help with my order"
  }'
```

3. **Get conversation messages:**
```bash
curl http://localhost:3001/api/v1/conversations/<conversation-id>/messages
```

### Build the Frontend

Next steps to complete the system:
1. Customer Widget (Next.js) - For customers to chat
2. Seller Dashboard (Next.js) - For sellers to manage conversations
3. Admin Panel (Next.js) - For platform admins

### Explore the Data

```bash
# Open Prisma Studio to browse database
cd services/chat-service
npx prisma studio
# Opens at http://localhost:5555
```

---

## Troubleshooting

### Issue: Port already in use

```bash
# Find and kill the process
lsof -i :3001  # Replace with your port
kill -9 <PID>
```

### Issue: Docker services not starting

```bash
# Check Docker is running
docker info

# Restart Docker services
docker-compose down
docker-compose up -d

# View logs
docker-compose logs -f
```

### Issue: Database connection error

```bash
# Restart PostgreSQL
docker-compose restart postgres

# Check if it's running
docker-compose ps postgres
```

### Issue: Prisma migration error

```bash
cd services/chat-service

# Reset database (WARNING: Deletes all data)
npx prisma migrate reset

# Or manually reset
docker-compose down -v
docker-compose up -d
# Wait 10 seconds
npx prisma migrate dev
npx prisma db seed
```

---

## Stopping the System

### Stop Application Services

Press `Ctrl+C` in each terminal window running a service.

For Python virtual environment:
```bash
deactivate
```

### Stop Infrastructure

```bash
# Stop but keep data
docker-compose stop

# Stop and remove containers (keeps volumes)
docker-compose down

# Stop and remove everything including data (⚠️ Destructive)
docker-compose down -v
```

---

## Useful Commands

```bash
# View all Docker containers
docker-compose ps

# View logs
docker-compose logs -f

# View logs for specific service
docker-compose logs -f postgres

# Restart a service
docker-compose restart redis

# Execute commands in PostgreSQL
docker-compose exec postgres psql -U postgres -d seller_chat

# Execute commands in Redis
docker-compose exec redis redis-cli -a redispass

# Check disk usage
docker system df
```

---

## Need Help?

- 📚 Read [README.md](./README.md) for detailed documentation
- 📊 Check [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md) for progress
- 📖 Review [CLAUDE.md](./CLAUDE.md) for project guidelines
- 🔍 Browse API docs: http://localhost:3001/api/docs

---

**Last Updated**: 2025-10-04
**Time to Complete**: ~10 minutes
**Difficulty**: Easy ⭐
