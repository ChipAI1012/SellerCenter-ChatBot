import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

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
        businessHours: {
          start: 10,
          end: 19,
          days: [1, 2, 3, 4, 5],
        },
      },
    },
  });

  console.log('✅ Created sellers:', seller1.companyName, seller2.companyName);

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

  const agent2 = await prisma.sellerAgent.create({
    data: {
      sellerId: seller1.id,
      externalUserId: 'agent-sarah',
      name: 'Sarah Johnson',
      email: 'sarah@techflow.com',
      role: 'supervisor',
      status: 'online',
      maxConcurrentChats: 10,
      autoAssign: true,
    },
  });

  const agent3 = await prisma.sellerAgent.create({
    data: {
      sellerId: seller2.id,
      externalUserId: 'agent-mike',
      name: 'Mike Chen',
      email: 'mike@greenfashion.com',
      role: 'agent',
      status: 'offline',
      maxConcurrentChats: 5,
      autoAssign: true,
    },
  });

  console.log('✅ Created agents:', agent1.name, agent2.name, agent3.name);

  // Create test customers
  const customer1 = await prisma.customer.upsert({
    where: { externalCustomerId: 'customer-alex' },
    update: {},
    create: {
      externalCustomerId: 'customer-alex',
      email: 'alex@example.com',
      name: 'Alex Morgan',
      profileData: { tier: 'regular', totalOrders: 5 },
      communicationPreferences: { emailNotifications: true, smsNotifications: false },
    },
  });

  const customer2 = await prisma.customer.upsert({
    where: { externalCustomerId: 'customer-jennifer' },
    update: {},
    create: {
      externalCustomerId: 'customer-jennifer',
      email: 'jennifer@example.com',
      name: 'Jennifer Smith',
      profileData: { tier: 'vip', totalOrders: 25 },
      communicationPreferences: { emailNotifications: true, smsNotifications: true },
    },
  });

  const customer3 = await prisma.customer.upsert({
    where: { externalCustomerId: 'customer-david' },
    update: {},
    create: {
      externalCustomerId: 'customer-david',
      email: 'david@example.com',
      name: 'David Lee',
      profileData: { tier: 'regular', totalOrders: 2 },
      communicationPreferences: { emailNotifications: true, smsNotifications: false },
    },
  });

  console.log('✅ Created customers:', customer1.name, customer2.name, customer3.name);

  // Create test conversations
  const conversation1 = await prisma.conversation.create({
    data: {
      sellerId: seller1.id,
      customerId: customer1.id,
      assignedAgentId: agent1.id,
      status: 'open',
      channel: 'web',
      priority: 'normal',
      productIds: ['prod-headset-001'],
      tags: ['product-inquiry'],
      firstMessageAt: new Date(),
      lastMessageAt: new Date(),
    },
  });

  const conversation2 = await prisma.conversation.create({
    data: {
      sellerId: seller1.id,
      customerId: customer2.id,
      status: 'pending',
      channel: 'web',
      priority: 'high',
      orderId: 'order-12345',
      tags: ['order-inquiry', 'vip'],
      firstMessageAt: new Date(Date.now() - 3600000), // 1 hour ago
      lastMessageAt: new Date(Date.now() - 1800000), // 30 min ago
    },
  });

  // Alex Morgan conversation with Green Fashion Store
  const conversation3 = await prisma.conversation.create({
    data: {
      sellerId: seller2.id,
      customerId: customer1.id,
      assignedAgentId: agent3.id,
      status: 'open',
      channel: 'web',
      priority: 'normal',
      productIds: ['prod-shirt-001', 'prod-jeans-002'],
      tags: ['product-inquiry', 'eco-friendly'],
      firstMessageAt: new Date(Date.now() - 7200000), // 2 hours ago
      lastMessageAt: new Date(Date.now() - 600000), // 10 min ago
    },
  });

  // David Lee conversation with Green Fashion Store
  const conversation4 = await prisma.conversation.create({
    data: {
      sellerId: seller2.id,
      customerId: customer3.id,
      assignedAgentId: agent3.id,
      status: 'resolved',
      channel: 'web',
      priority: 'low',
      productIds: ['prod-jacket-003'],
      tags: ['sizing-question'],
      firstMessageAt: new Date(Date.now() - 86400000), // 1 day ago
      lastMessageAt: new Date(Date.now() - 82800000), // 23 hours ago
      resolvedAt: new Date(Date.now() - 82800000),
    },
  });

  console.log('✅ Created conversations');

  // Create test messages
  await prisma.message.createMany({
    data: [
      {
        conversationId: conversation1.id,
        senderId: customer1.id,
        senderType: 'customer',
        content: "Hi! I'm interested in the POPUP gaming headset. Do you have it in stock?",
        contentType: 'text',
        createdAt: new Date(Date.now() - 60000),
      },
      {
        conversationId: conversation1.id,
        senderId: 'ai',
        senderType: 'ai',
        content:
          "Hello! Yes, we have the POPUP gaming headset in stock. It's a great choice for gaming!",
        contentType: 'text',
        isAiGenerated: true,
        aiModel: 'claude-sonnet-4-20250514',
        aiConfidence: 0.92,
        aiIntent: 'product_inquiry',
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
      {
        conversationId: conversation1.id,
        senderId: agent1.id,
        senderType: 'agent',
        content:
          'Great question! The POPUP headset features 7.1 surround sound, noise-canceling microphone, and RGB lighting. It works with PC, PS5, and Xbox.',
        contentType: 'text',
        createdAt: new Date(Date.now() - 10000),
      },
      // Conversation 2 messages
      {
        conversationId: conversation2.id,
        senderId: customer2.id,
        senderType: 'customer',
        content: 'Hello, I placed an order yesterday (order #12345) but I need to change the shipping address.',
        contentType: 'text',
        createdAt: new Date(Date.now() - 3600000),
      },
      {
        conversationId: conversation2.id,
        senderId: 'system',
        senderType: 'system',
        content: 'Your inquiry has been received and is waiting for an agent.',
        contentType: 'text',
        createdAt: new Date(Date.now() - 3590000),
      },
      // Conversation 3 messages (Alex Morgan with Green Fashion Store)
      {
        conversationId: conversation3.id,
        senderId: customer1.id,
        senderType: 'customer',
        content: "Hi! I'm looking for eco-friendly clothing. Do you have organic cotton t-shirts?",
        contentType: 'text',
        createdAt: new Date(Date.now() - 7200000),
      },
      {
        conversationId: conversation3.id,
        senderId: agent3.id,
        senderType: 'agent',
        content: 'Hello! Yes, we have a great selection of organic cotton t-shirts. All our products are sustainably sourced and eco-friendly.',
        contentType: 'text',
        createdAt: new Date(Date.now() - 7100000),
      },
      {
        conversationId: conversation3.id,
        senderId: customer1.id,
        senderType: 'customer',
        content: 'That sounds perfect! What sizes do you have available?',
        contentType: 'text',
        createdAt: new Date(Date.now() - 7000000),
      },
      {
        conversationId: conversation3.id,
        senderId: agent3.id,
        senderType: 'agent',
        content: 'We have sizes from XS to XXL. All our t-shirts are unisex and come in various colors - white, black, navy, and forest green.',
        contentType: 'text',
        createdAt: new Date(Date.now() - 600000),
      },
      // Conversation 4 messages (David Lee with Green Fashion Store)
      {
        conversationId: conversation4.id,
        senderId: customer3.id,
        senderType: 'customer',
        content: "I'm interested in your denim jacket. Does it run true to size?",
        contentType: 'text',
        createdAt: new Date(Date.now() - 86400000),
      },
      {
        conversationId: conversation4.id,
        senderId: agent3.id,
        senderType: 'agent',
        content: 'Yes, our denim jacket runs true to size. We recommend checking our size chart for exact measurements. Would you like me to send you the link?',
        contentType: 'text',
        createdAt: new Date(Date.now() - 86300000),
      },
      {
        conversationId: conversation4.id,
        senderId: customer3.id,
        senderType: 'customer',
        content: 'Yes please! That would be helpful.',
        contentType: 'text',
        createdAt: new Date(Date.now() - 86200000),
      },
      {
        conversationId: conversation4.id,
        senderId: agent3.id,
        senderType: 'agent',
        content: 'Here you go: https://greenfashion.com/size-chart. Let me know if you have any other questions!',
        contentType: 'text',
        createdAt: new Date(Date.now() - 82800000),
      },
    ],
  });

  console.log('✅ Created messages');

  // Create AI interaction log
  await prisma.aIInteraction.create({
    data: {
      conversationId: conversation1.id,
      agentType: 'product_expert',
      intent: 'product_inquiry',
      inputPrompt: "Hi! I'm interested in the POPUP gaming headset. Do you have it in stock?",
      outputResponse: "Hello! Yes, we have the POPUP gaming headset in stock. It's a great choice for gaming!",
      confidenceScore: 0.92,
      toolsUsed: ['product_search', 'check_inventory'],
      executionTimeMs: 1250,
      escalated: false,
    },
  });

  console.log('✅ Created AI interaction log');

  console.log('');
  console.log('✅ Database seeded successfully!');
  console.log('');
  console.log('Test accounts created:');
  console.log('- Sellers:');
  console.log('  1. TechFlow Electronics (Premium)');
  console.log('  2. Green Fashion Store (Basic)');
  console.log('- Agents:');
  console.log('  1. John Smith (john@techflow.com) - TechFlow');
  console.log('  2. Sarah Johnson (sarah@techflow.com) - TechFlow');
  console.log('  3. Mike Chen (mike@greenfashion.com) - Green Fashion');
  console.log('- Customers:');
  console.log('  1. Alex Morgan (alex@example.com) - Regular');
  console.log('  2. Jennifer Smith (jennifer@example.com) - VIP');
  console.log('  3. David Lee (david@example.com) - Regular');
  console.log('- Conversations: 4 conversations created');
  console.log('  1. Alex Morgan ↔ TechFlow Electronics (Open - 4 messages)');
  console.log('  2. Jennifer Smith ↔ TechFlow Electronics (Pending - 2 messages)');
  console.log('  3. Alex Morgan ↔ Green Fashion Store (Open - 4 messages)');
  console.log('  4. David Lee ↔ Green Fashion Store (Resolved - 4 messages)');
  console.log('');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
