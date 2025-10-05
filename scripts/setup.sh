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

# Create directories
echo "📁 Creating project structure..."
mkdir -p services/chat-service services/message-service services/realtime-service
mkdir -p services/integration-service services/notification-service
mkdir -p services/ai-orchestrator services/analytics-service services/moderation-service
mkdir -p frontend/customer-widget frontend/seller-dashboard frontend/admin-panel
mkdir -p shared/types shared/utils shared/constants

# Start infrastructure
echo "🐳 Starting Docker infrastructure..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
echo "Waiting for PostgreSQL..."
timeout=60
until docker-compose exec -T postgres pg_isready -U postgres > /dev/null 2>&1 || [ $timeout -eq 0 ]; do
    sleep 1
    ((timeout--))
done

echo "Waiting for Redis..."
timeout=30
until docker-compose exec -T redis redis-cli -a redispass ping > /dev/null 2>&1 || [ $timeout -eq 0 ]; do
    sleep 1
    ((timeout--))
done

echo "✅ Infrastructure services are ready!"

echo "✅ Setup complete!"
echo ""
echo "📚 Next steps:"
echo "1. Update .env.local with your Anthropic API key"
echo "2. Install individual service dependencies (see README)"
echo "3. Run './scripts/dev.sh' to start all services"
echo "4. Open http://localhost:3000 for customer widget"
echo ""
echo "🔧 Development tools (optional):"
echo "Run 'docker-compose --profile tools up -d' to start:"
echo "- pgAdmin: http://localhost:5050"
echo "- Redis Commander: http://localhost:8081"
echo "- Kafka UI: http://localhost:8080"
echo "- Mailhog: http://localhost:8025"
