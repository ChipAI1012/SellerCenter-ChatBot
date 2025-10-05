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
if [ -f .env.local ]; then
    export $(cat .env.local | grep -v '^#' | xargs)
else
    echo "⚠️  .env.local not found. Please run './scripts/setup.sh' first."
    exit 1
fi

echo ""
echo "🌐 Infrastructure services:"
echo "  PostgreSQL:         localhost:5432"
echo "  Redis:              localhost:6379"
echo "  Kafka:              localhost:9092"
echo "  Elasticsearch:      localhost:9200"
echo "  Azurite (Blob):     localhost:10000"
echo ""
echo "💡 To start application services, navigate to each service directory and run:"
echo ""
echo "  Node.js services:"
echo "    cd services/chat-service && npm run start:dev"
echo "    cd services/message-service && npm run start:dev"
echo "    cd services/realtime-service && npm run start:dev"
echo "    cd services/integration-service && npm run start:dev"
echo "    cd services/notification-service && npm run start:dev"
echo ""
echo "  Python services:"
echo "    cd services/ai-orchestrator && source venv/bin/activate && uvicorn app.main:app --reload --port 3004"
echo "    cd services/analytics-service && source venv/bin/activate && uvicorn app.main:app --reload --port 3006"
echo "    cd services/moderation-service && source venv/bin/activate && uvicorn app.main:app --reload --port 3008"
echo ""
echo "  Frontend services:"
echo "    cd frontend/customer-widget && npm run dev -- --port 3000"
echo "    cd frontend/seller-dashboard && npm run dev -- --port 3010"
echo "    cd frontend/admin-panel && npm run dev -- --port 3020"
echo ""
echo "📚 Or use Turborepo to run all services:"
echo "    npm run dev"
echo ""
echo "Press Ctrl+C to stop infrastructure services"
echo ""

# Keep running and show logs
docker-compose logs -f
