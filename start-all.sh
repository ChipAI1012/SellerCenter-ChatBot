#!/bin/bash

# Seller Center Chat - Start All Services Script

echo "🚀 Starting Seller Center Chat System..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if infrastructure is running
echo -e "${BLUE}📋 Checking Docker infrastructure...${NC}"
if ! docker ps | grep -q postgres; then
    echo -e "${YELLOW}⚠️  Infrastructure not running. Starting Docker services...${NC}"
    docker-compose up -d
    echo "⏳ Waiting for services to be ready..."
    sleep 10
fi

echo -e "${GREEN}✅ Infrastructure ready${NC}"

# Copy .env files
echo -e "${BLUE}📝 Copying environment files...${NC}"
cp .env services/chat-service/.env 2>/dev/null || true
cp .env services/realtime-service/.env 2>/dev/null || true
cp .env services/ai-orchestrator/.env 2>/dev/null || true
cp .env services/integration-service/.env 2>/dev/null || true
cp .env frontend/customer-widget/.env.local 2>/dev/null || true
cp .env frontend/seller-dashboard/.env.local 2>/dev/null || true
cp .env frontend/admin-panel/.env.local 2>/dev/null || true

# Create log directory
mkdir -p logs

echo ""
echo -e "${BLUE}🔧 Starting Backend Services...${NC}"

# Start Chat Service (Port 3001)
echo -e "${YELLOW}Starting Chat Service on port 3001...${NC}"
cd services/chat-service
npm run start:dev > ../../logs/chat-service.log 2>&1 &
CHAT_PID=$!
echo -e "${GREEN}✅ Chat Service started (PID: $CHAT_PID)${NC}"
cd ../..

# Start Real-time Service (Port 3003)
echo -e "${YELLOW}Starting Real-time Service on port 3003...${NC}"
cd services/realtime-service
npm run start:dev > ../../logs/realtime-service.log 2>&1 &
REALTIME_PID=$!
echo -e "${GREEN}✅ Real-time Service started (PID: $REALTIME_PID)${NC}"
cd ../..

# Start AI Orchestrator (Port 3004)
echo -e "${YELLOW}Starting AI Orchestrator on port 3004...${NC}"
cd services/ai-orchestrator
python3 -m uvicorn app.main:app --reload --port 3004 > ../../logs/ai-orchestrator.log 2>&1 &
AI_PID=$!
echo -e "${GREEN}✅ AI Orchestrator started (PID: $AI_PID)${NC}"
cd ../..

# Start Integration Service (Port 3005)
echo -e "${YELLOW}Starting Integration Service on port 3005...${NC}"
cd services/integration-service
npm run start:dev > ../../logs/integration-service.log 2>&1 &
INTEGRATION_PID=$!
echo -e "${GREEN}✅ Integration Service started (PID: $INTEGRATION_PID)${NC}"
cd ../..

echo ""
echo -e "${BLUE}🎨 Starting Frontend Applications...${NC}"

# Start Customer Widget (Port 3000)
echo -e "${YELLOW}Starting Customer Widget on port 3000...${NC}"
cd frontend/customer-widget
npm run dev > ../../logs/customer-widget.log 2>&1 &
CUSTOMER_PID=$!
echo -e "${GREEN}✅ Customer Widget started (PID: $CUSTOMER_PID)${NC}"
cd ../..

# Start Seller Dashboard (Port 3100)
echo -e "${YELLOW}Starting Seller Dashboard on port 3100...${NC}"
cd frontend/seller-dashboard
npm run dev > ../../logs/seller-dashboard.log 2>&1 &
SELLER_PID=$!
echo -e "${GREEN}✅ Seller Dashboard started (PID: $SELLER_PID)${NC}"
cd ../..

# Start Admin Panel (Port 3200)
echo -e "${YELLOW}Starting Admin Panel on port 3200...${NC}"
cd frontend/admin-panel
npm run dev > ../../logs/admin-panel.log 2>&1 &
ADMIN_PID=$!
echo -e "${GREEN}✅ Admin Panel started (PID: $ADMIN_PID)${NC}"
cd ../..

# Save PIDs to file for easy shutdown
echo "$CHAT_PID $REALTIME_PID $AI_PID $INTEGRATION_PID $CUSTOMER_PID $SELLER_PID $ADMIN_PID" > .pids

echo ""
echo -e "${GREEN}✨ All services started successfully!${NC}"
echo ""
echo -e "${BLUE}📍 Access Points:${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo -e "${GREEN}Frontend Applications:${NC}"
echo "  🛍️  Customer Widget:     http://localhost:3000"
echo "  💼 Seller Dashboard:     http://localhost:3100"
echo "  ⚙️  Admin Panel:          http://localhost:3200"
echo ""
echo -e "${GREEN}Backend Services:${NC}"
echo "  📡 Chat API:             http://localhost:3001/api/docs"
echo "  🔌 Real-time Service:    http://localhost:3003"
echo "  🤖 AI Orchestrator:      http://localhost:3004/docs"
echo "  🔗 Integration Service:  http://localhost:3005/api/docs"
echo ""
echo -e "${GREEN}Infrastructure:${NC}"
echo "  🐘 PostgreSQL:           localhost:5432"
echo "  🔴 Redis:                localhost:6379"
echo "  📨 Kafka:                localhost:9092"
echo "  🔍 Elasticsearch:        localhost:9200"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo -e "${YELLOW}📝 Logs are being written to ./logs/${NC}"
echo "   View logs: tail -f logs/<service-name>.log"
echo ""
echo -e "${YELLOW}🛑 To stop all services, run:${NC}"
echo "   ./stop-all.sh"
echo ""
echo -e "${GREEN}🎉 Happy chatting!${NC}"
