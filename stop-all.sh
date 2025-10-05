#!/bin/bash

# Seller Center Chat - Stop All Services Script

echo "🛑 Stopping Seller Center Chat System..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Read PIDs from file
if [ -f .pids ]; then
    read -r CHAT_PID REALTIME_PID AI_PID INTEGRATION_PID CUSTOMER_PID SELLER_PID ADMIN_PID < .pids

    echo -e "${YELLOW}Stopping services...${NC}"

    # Kill each process if it exists
    [ ! -z "$CHAT_PID" ] && kill $CHAT_PID 2>/dev/null && echo -e "${GREEN}✅ Chat Service stopped${NC}"
    [ ! -z "$REALTIME_PID" ] && kill $REALTIME_PID 2>/dev/null && echo -e "${GREEN}✅ Real-time Service stopped${NC}"
    [ ! -z "$AI_PID" ] && kill $AI_PID 2>/dev/null && echo -e "${GREEN}✅ AI Orchestrator stopped${NC}"
    [ ! -z "$INTEGRATION_PID" ] && kill $INTEGRATION_PID 2>/dev/null && echo -e "${GREEN}✅ Integration Service stopped${NC}"
    [ ! -z "$CUSTOMER_PID" ] && kill $CUSTOMER_PID 2>/dev/null && echo -e "${GREEN}✅ Customer Widget stopped${NC}"
    [ ! -z "$SELLER_PID" ] && kill $SELLER_PID 2>/dev/null && echo -e "${GREEN}✅ Seller Dashboard stopped${NC}"
    [ ! -z "$ADMIN_PID" ] && kill $ADMIN_PID 2>/dev/null && echo -e "${GREEN}✅ Admin Panel stopped${NC}"

    # Remove PID file
    rm .pids
else
    echo -e "${YELLOW}⚠️  No PID file found. Trying to stop by port...${NC}"

    # Kill processes by port
    lsof -ti:3001 | xargs kill -9 2>/dev/null && echo -e "${GREEN}✅ Port 3001 freed${NC}"
    lsof -ti:3003 | xargs kill -9 2>/dev/null && echo -e "${GREEN}✅ Port 3003 freed${NC}"
    lsof -ti:3004 | xargs kill -9 2>/dev/null && echo -e "${GREEN}✅ Port 3004 freed${NC}"
    lsof -ti:3005 | xargs kill -9 2>/dev/null && echo -e "${GREEN}✅ Port 3005 freed${NC}"
    lsof -ti:3000 | xargs kill -9 2>/dev/null && echo -e "${GREEN}✅ Port 3000 freed${NC}"
    lsof -ti:3100 | xargs kill -9 2>/dev/null && echo -e "${GREEN}✅ Port 3100 freed${NC}"
    lsof -ti:3200 | xargs kill -9 2>/dev/null && echo -e "${GREEN}✅ Port 3200 freed${NC}"
fi

echo ""
echo -e "${GREEN}✅ All services stopped${NC}"
echo ""
echo -e "${YELLOW}💡 To stop Docker infrastructure, run:${NC}"
echo "   docker-compose down"
echo ""
