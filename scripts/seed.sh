#!/bin/bash
# scripts/seed.sh

echo "🌱 Seeding database with test data..."

# Check if chat service exists
if [ ! -d "services/chat-service" ]; then
    echo "❌ Chat service not found. Please set up the service first."
    exit 1
fi

cd services/chat-service

# Check if Prisma is set up
if [ ! -f "prisma/schema.prisma" ]; then
    echo "❌ Prisma schema not found. Please set up Prisma first."
    exit 1
fi

# Run Prisma seed
echo "Running Prisma seed..."
npx prisma db seed

cd ../..

echo "✅ Database seeded successfully!"
echo ""
echo "Test accounts created:"
echo "- Seller: TechFlow Electronics"
echo "- Agent: John Smith (john@techflow.com)"
echo "- Customer: Alex Morgan (alex@example.com)"
