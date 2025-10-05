# Enterprise Seller Center Chat System

## Project Overview

You are helping build an enterprise-grade, multi-tenant chat system for a large e-commerce corporation's Seller Center. This system enables real-time communication between customers, sellers, and uses AI (Claude Agent SDK) for intelligent automation.

**Scale Requirements:**
- Thousands of sellers
- Millions of customers
- Hundreds of millions of messages per year
- 99.95% uptime SLA
- Sub-200ms API response time
- AI handles 60%+ of customer inquiries

**Key Stakeholders:**
- Customers: Shopping on the e-commerce platform
- Sellers: Businesses selling products through the platform
- Platform Admins: E-commerce company employees managing the system

---

## Architecture Overview

### System Components

```
Frontend Layer:
├── Customer Chat Widget (React/Next.js)
├── Seller Dashboard (React/Next.js)
└── Admin Control Panel (React/Next.js)

Backend Layer (Microservices):
├── Chat Service (NestJS/Node.js) - Conversation management
├── Message Service (NestJS/Node.js) - Message persistence & delivery
├── Real-time Service (Socket.io/Node.js) - WebSocket connections
├── AI Orchestrator (Python/Node.js) - Claude Agent SDK integration
├── Integration Service (NestJS) - External system connections
├── Analytics Service (Python) - Metrics & reporting
├── Notification Service (Node.js) - Multi-channel notifications
└── Moderation Service (Python) - Content filtering & compliance

Data Layer:
├── PostgreSQL (Primary database with read replicas)
├── Redis Cluster (Caching, presence, rate limiting)
├── Apache Kafka (Message queue & event streaming)
├── Elasticsearch (Search & analytics)
└── Blob Storage (File attachments & archives)

AI Layer:
├── Claude Agent SDK (Anthropic)
├── Specialized Agents (Product, Order, Returns, General)
└── Context Management & Routing
```

### Tech Stack

**Backend:**
- Language: TypeScript (Node.js 20+)
- Framework: NestJS (primary), Express (lightweight services)
- ORM: Prisma
- Validation: class-validator, Zod
- Testing: Jest, Supertest

**Frontend:**
- Framework: Next.js 14+ (App Router)
- Language: TypeScript
- State: Zustand or Redux Toolkit
- UI: Tailwind CSS + shadcn/ui
- Real-time: Socket.io-client

**AI:**
- SDK: @anthropic-ai/sdk (Claude Agent SDK)
- Model: claude-sonnet-4-20250514
- Tools: Custom tools for product/order/inventory APIs

**Infrastructure:**
- Container: Docker
- Orchestration: Kubernetes (AKS)
- Message Queue: Apache Kafka
- Cache: Redis
- Database: PostgreSQL 15+
- Search: Elasticsearch 8+

---

## Database Schema

### Core Tables

```sql
-- Sellers (synced from seller management system)
sellers (
  id UUID PRIMARY KEY,
  external_seller_id VARCHAR(255) UNIQUE,
  company_name VARCHAR(255),
  tier VARCHAR(50), -- basic, premium, enterprise
  status VARCHAR(50),
  chat_settings JSONB,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)

-- Seller agents/representatives
seller_agents (
  id UUID PRIMARY KEY,
  seller_id UUID REFERENCES sellers(id),
  external_user_id VARCHAR(255),
  name VARCHAR(255),
  email VARCHAR(255),
  role VARCHAR(50), -- agent, supervisor, admin
  status VARCHAR(50), -- online, offline, busy, away
  max_concurrent_chats INTEGER DEFAULT 5,
  auto_assign BOOLEAN DEFAULT TRUE,
  last_active_at TIMESTAMP
)

-- Customers (synced from customer management system)
customers (
  id UUID PRIMARY KEY,
  external_customer_id VARCHAR(255) UNIQUE,
  email VARCHAR(255),
  name VARCHAR(255),
  profile_data JSONB,
  communication_preferences JSONB
)

-- Conversations
conversations (
  id UUID PRIMARY KEY,
  seller_id UUID REFERENCES sellers(id),
  customer_id UUID REFERENCES customers(id),
  assigned_agent_id UUID REFERENCES seller_agents(id),
  status VARCHAR(50), -- open, pending, resolved, closed
  channel VARCHAR(50), -- web, mobile, email
  priority VARCHAR(50),
  order_id VARCHAR(255), -- if related to specific order
  product_ids TEXT[],
  tags TEXT[],
  metadata JSONB,
  ai_handled BOOLEAN DEFAULT FALSE,
  ai_confidence_score DECIMAL(3,2),
  ai_turn_count INTEGER DEFAULT 0,
  first_message_at TIMESTAMP,
  last_message_at TIMESTAMP,
  first_response_at TIMESTAMP,
  resolved_at TIMESTAMP
)

-- Messages (partitioned by month)
messages (
  id UUID PRIMARY KEY,
  conversation_id UUID REFERENCES conversations(id),
  sender_id VARCHAR(255),
  sender_type VARCHAR(50), -- customer, agent, ai, system
  content TEXT,
  content_type VARCHAR(50), -- text, image, file, product_card
  attachments JSONB,
  metadata JSONB,
  is_ai_generated BOOLEAN DEFAULT FALSE,
  ai_model VARCHAR(100),
  ai_confidence DECIMAL(3,2),
  ai_intent VARCHAR(100),
  delivered_at TIMESTAMP,
  read_at TIMESTAMP,
  created_at TIMESTAMP
)

-- AI interactions log
ai_interactions (
  id UUID PRIMARY KEY,
  conversation_id UUID REFERENCES conversations(id),
  message_id UUID REFERENCES messages(id),
  agent_type VARCHAR(100), -- product_expert, order_support, etc.
  intent VARCHAR(100),
  input_prompt TEXT,
  output_response TEXT,
  confidence_score DECIMAL(3,2),
  tools_used TEXT[],
  execution_time_ms INTEGER,
  escalated BOOLEAN DEFAULT FALSE,
  escalation_reason TEXT,
  created_at TIMESTAMP
)
```

---

## Code Structure & Conventions

### Project Structure

```
seller-center-chat/
├── services/
│   ├── chat-service/           # Main chat & conversation logic
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── conversations/
│   │   │   │   ├── messages/
│   │   │   │   └── participants/
│   │   │   ├── common/
│   │   │   ├── config/
│   │   │   └── main.ts
│   │   ├── prisma/
│   │   │   └── schema.prisma
│   │   ├── test/
│   │   └── package.json
│   │
│   ├── realtime-service/       # WebSocket handling
│   ├── ai-orchestrator/        # Claude Agent SDK integration
│   ├── integration-service/    # External API integrations
│   ├── analytics-service/      # Metrics & reporting
│   └── notification-service/   # Email, SMS, push
│
├── frontend/
│   ├── seller-dashboard/       # Seller chat interface
│   ├── customer-widget/        # Customer chat widget
│   └── admin-panel/            # Admin control panel
│
├── shared/
│   ├── types/                  # Shared TypeScript types
│   ├── utils/                  # Common utilities
│   └── constants/              # Shared constants
│
├── infrastructure/
│   ├── kubernetes/             # K8s manifests
│   ├── terraform/              # Infrastructure as Code
│   └── docker/                 # Dockerfiles
│
├── docs/                       # Documentation
├── scripts/                    # DevOps scripts
└── CLAUDE.md                   # This file
```

### Naming Conventions

**Files:**
- Components: PascalCase (e.g., `ChatWidget.tsx`)
- Services: kebab-case (e.g., `message.service.ts`)
- Controllers: kebab-case (e.g., `conversation.controller.ts`)
- Types: kebab-case (e.g., `conversation.types.ts`)

**Code:**
- Classes: PascalCase
- Interfaces: PascalCase with 'I' prefix (e.g., `IConversation`)
- Functions: camelCase
- Constants: UPPER_SNAKE_CASE
- Environment variables: UPPER_SNAKE_CASE

**Database:**
- Tables: snake_case, plural (e.g., `conversations`)
- Columns: snake_case
- Indexes: `idx_table_column`
- Foreign keys: Explicit naming

**API Endpoints:**
```
POST   /api/v1/conversations
GET    /api/v1/conversations/:id
POST   /api/v1/conversations/:id/messages
GET    /api/v1/conversations/:id/messages
PATCH  /api/v1/conversations/:id
DELETE /api/v1/conversations/:id
```

### Code Quality Standards

**All code must:**
- Use TypeScript strict mode
- Follow ESLint configuration
- Use Prettier for formatting
- Include JSDoc comments for public APIs
- Handle errors properly (never swallow errors)
- Log appropriately (structured logging with context)
- Include input validation
- Be secure (sanitize inputs, prevent SQL injection, XSS)

**Error Handling Pattern:**
```typescript
try {
  // Operation
} catch (error) {
  this.logger.error('Failed to create conversation', {
    error: error.message,
    stack: error.stack,
    context: { sellerId, customerId }
  });
  throw new HttpException(
    'Failed to create conversation',
    HttpStatus.INTERNAL_SERVER_ERROR
  );
}
```

**Logging Pattern:**
```typescript
this.logger.log('Conversation created', {
  conversationId,
  sellerId,
  customerId,
  channel
});
```

---

## Claude Agent SDK Integration

### Agent Architecture

We use specialized agents for different types of customer inquiries:

1. **Product Expert Agent** - Product questions, recommendations
2. **Order Support Agent** - Order tracking, shipping
3. **Returns & Refunds Agent** - Return policies, refund processing
4. **General Support Agent** - FAQs, general inquiries

### Agent Implementation Pattern

```typescript
// ai-orchestrator/src/agents/product-expert.agent.ts

import { Agent } from '@anthropic-ai/sdk';

export class ProductExpertAgent {
  private agent: Agent;

  constructor(
    private readonly sellerId: string,
    private readonly sellerContext: SellerContext
  ) {
    this.agent = new Agent({
      apiKey: process.env.ANTHROPIC_API_KEY,
      model: 'claude-sonnet-4-20250514',
      systemPrompt: this.buildSystemPrompt(),
      maxTurns: 15,
      allowedTools: [
        'product_search',
        'get_product_details',
        'check_inventory',
        'get_similar_products'
      ]
    });
  }

  private buildSystemPrompt(): string {
    const { companyName, products, policies } = this.sellerContext;

    return `You are a product expert for ${companyName}, helping customers find and understand products.

PRODUCT CATALOG:
${products.slice(0, 50).map(p => `- ${p.name} (${p.price}): ${p.description}`).join('\n')}
${products.length > 50 ? `... and ${products.length - 50} more products` : ''}

YOUR CAPABILITIES:
1. Answer product questions (features, specifications, compatibility)
2. Check product availability and inventory
3. Recommend products based on customer needs
4. Provide accurate pricing information
5. Compare products when asked

GUIDELINES:
- Be friendly, professional, and concise
- Use the product catalog for accurate information
- When unsure, check using tools rather than guessing
- If a product is out of stock, suggest similar alternatives
- Always include product names and prices in recommendations
- If you cannot help or the question is complex, say: "Let me connect you with our team for personalized assistance."

IMPORTANT:
- Never make up product information
- Never promise inventory or pricing without checking tools
- Escalate refund/complaint questions to human agents
- Only respond if you're confident (>80%) you can help accurately

Current seller policies:
${JSON.stringify(policies, null, 2)}`;
  }

  async handleMessage(
    message: string,
    conversationHistory: Message[]
  ): Promise<AgentResponse> {
    const messages = this.formatConversationHistory(conversationHistory);
    messages.push({ role: 'user', content: message });

    try {
      const result = await this.agent.run({ messages });

      return {
        content: result.content,
        confidence: this.calculateConfidence(result),
        intent: 'product_inquiry',
        toolsUsed: result.toolsUsed || [],
        shouldRespond: this.shouldAutoRespond(result)
      };
    } catch (error) {
      // Log and handle error
      throw error;
    }
  }

  private formatConversationHistory(messages: Message[]): Array<{role: string, content: string}> {
    return messages.slice(-10).map(msg => ({
      role: msg.senderType === 'customer' ? 'user' : 'assistant',
      content: msg.content
    }));
  }

  private calculateConfidence(result: any): number {
    // Implement confidence scoring logic
    // Based on: response length, tool usage, uncertainty phrases
    let confidence = 0.8;

    const uncertaintyPhrases = [
      "i'm not sure",
      "i don't know",
      "might be",
      "possibly",
      "unclear"
    ];

    const responseText = result.content?.toLowerCase() || '';
    if (uncertaintyPhrases.some(phrase => responseText.includes(phrase))) {
      confidence *= 0.6;
    }

    if (result.toolsUsed?.length > 0) {
      confidence = Math.min(confidence + 0.1, 1.0);
    }

    return confidence;
  }

  private shouldAutoRespond(result: any): boolean {
    const confidence = this.calculateConfidence(result);
    return confidence >= 0.85;
  }
}
```

### Tool Implementation Pattern

```typescript
// ai-orchestrator/src/tools/product-tools.ts

export const productTools = {
  product_search: {
    name: 'product_search',
    description: 'Search for products in the seller catalog',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query (product name, category, features)'
        },
        limit: {
          type: 'number',
          description: 'Maximum number of results',
          default: 10
        }
      },
      required: ['query']
    },
    execute: async (params: { query: string; limit?: number }, context: ToolContext) => {
      // Call product catalog API
      const products = await context.integrationService.searchProducts(
        context.sellerId,
        params.query,
        params.limit || 10
      );

      return {
        results: products.map(p => ({
          id: p.id,
          name: p.name,
          price: p.price,
          description: p.description,
          inStock: p.inventory > 0,
          inventory: p.inventory
        }))
      };
    }
  },

  check_inventory: {
    name: 'check_inventory',
    description: 'Check current inventory level for a specific product',
    parameters: {
      type: 'object',
      properties: {
        product_id: {
          type: 'string',
          description: 'Product ID to check'
        }
      },
      required: ['product_id']
    },
    execute: async (params: { product_id: string }, context: ToolContext) => {
      const inventory = await context.integrationService.getInventory(
        params.product_id
      );

      return {
        product_id: params.product_id,
        quantity: inventory.quantity,
        in_stock: inventory.quantity > 0,
        warehouse_locations: inventory.locations
      };
    }
  }
};
```

### AI Orchestrator Service

```typescript
// ai-orchestrator/src/orchestrator.service.ts

@Injectable()
export class AIOrchestrator {
  private agentPool: Map<string, Agent> = new Map();

  constructor(
    private readonly integrationService: IntegrationService,
    private readonly logger: Logger
  ) {}

  async processMessage(
    conversationId: string,
    message: string,
    context: ConversationContext
  ): Promise<AIResponse> {
    // 1. Classify intent
    const intent = await this.classifyIntent(message);
    
    // 2. Check if AI should handle
    const shouldHandle = await this.shouldAIHandle(context, intent);
    if (!shouldHandle) {
      return { shouldRespond: false, reason: 'route_to_human' };
    }

    // 3. Route to appropriate agent
    const agent = await this.getAgent(context.sellerId, intent);

    // 4. Execute agent
    const result = await agent.handleMessage(message, context.history);

    // 5. Validate response quality
    const quality = this.validateResponse(result, context);

    // 6. Make decision
    if (quality.confidence >= 0.85) {
      return {
        shouldRespond: true,
        content: result.content,
        confidence: quality.confidence,
        intent: intent.type
      };
    } else if (quality.confidence >= 0.7) {
      return {
        shouldRespond: false,
        reason: 'low_confidence',
        suggestion: result.content, // Draft for human review
        confidence: quality.confidence
      };
    } else {
      return {
        shouldRespond: false,
        reason: 'escalate_to_human',
        confidence: quality.confidence
      };
    }
  }

  private async classifyIntent(message: string): Promise<Intent> {
    // Use a simple classifier or another Claude call
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.match(/\b(price|cost|how much)\b/)) {
      return { type: 'pricing_inquiry', confidence: 0.9 };
    }
    if (lowerMessage.match(/\b(stock|available|availability)\b/)) {
      return { type: 'availability_check', confidence: 0.9 };
    }
    if (lowerMessage.match(/\b(order|tracking|shipment|delivery)\b/)) {
      return { type: 'order_inquiry', confidence: 0.9 };
    }
    if (lowerMessage.match(/\b(refund|return)\b/)) {
      return { type: 'refund_request', confidence: 0.85 };
    }
    
    return { type: 'general_inquiry', confidence: 0.7 };
  }

  private async shouldAIHandle(
    context: ConversationContext,
    intent: Intent
  ): Promise<boolean> {
    // Check AI settings for this seller
    const settings = context.seller.chatSettings.ai;
    if (!settings?.enabled) return false;

    // Check business hours if required
    if (settings.businessHoursOnly && !this.isBusinessHours()) {
      return false;
    }

    // Check max AI turns
    if (context.aiTurnCount >= settings.maxAutoResponses) {
      return false;
    }

    // Never auto-respond to sensitive intents
    const sensitiveIntents = ['refund_request', 'complaint', 'legal_inquiry'];
    if (sensitiveIntents.includes(intent.type)) {
      return false;
    }

    return true;
  }

  private async getAgent(
    sellerId: string,
    intent: Intent
  ): Promise<BaseAgent> {
    const agentKey = `${sellerId}-${intent.type}`;
    
    if (this.agentPool.has(agentKey)) {
      return this.agentPool.get(agentKey);
    }

    // Create new agent based on intent
    let agent: BaseAgent;
    switch (intent.type) {
      case 'product_inquiry':
      case 'availability_check':
      case 'pricing_inquiry':
        agent = new ProductExpertAgent(sellerId, await this.getSellerContext(sellerId));
        break;
      case 'order_inquiry':
        agent = new OrderSupportAgent(sellerId, await this.getSellerContext(sellerId));
        break;
      default:
        agent = new GeneralSupportAgent(sellerId, await this.getSellerContext(sellerId));
    }

    this.agentPool.set(agentKey, agent);
    return agent;
  }

  private validateResponse(result: any, context: any): QualityScore {
    // Implement response validation
    return {
      confidence: result.confidence,
      hasHallucination: false,
      isPolicyCompliant: true,
      isHelpful: true
    };
  }
}
```

---

## Key Workflows

### Workflow 1: Customer Sends Message

```typescript
// Sequence:
// 1. Customer sends message via WebSocket
// 2. Real-time service receives and validates
// 3. Message service saves to database
// 4. Broadcast to all conversation participants
// 5. AI orchestrator checks if should respond
// 6. If yes, generate AI response
// 7. Save AI response to database
// 8. Broadcast AI response
// 9. Log analytics event

// Implementation in chat-service:
@Post(':id/messages')
async sendMessage(
  @Param('id') conversationId: string,
  @Body() dto: SendMessageDto,
  @CurrentUser() user: User
) {
  // 1. Validate conversation exists and user has access
  const conversation = await this.conversationService.findOne(conversationId);
  if (!conversation) {
    throw new NotFoundException('Conversation not found');
  }

  // 2. Create message
  const message = await this.messageService.create({
    conversationId,
    senderId: user.id,
    senderType: user.type, // customer, agent
    content: dto.content,
    contentType: dto.contentType || 'text',
    metadata: dto.metadata
  });

  // 3. Update conversation
  await this.conversationService.update(conversationId, {
    lastMessageAt: new Date(),
    status: 'open'
  });

  // 4. Broadcast via WebSocket
  this.realtimeGateway.broadcastToConversation(conversationId, {
    event: 'message:new',
    data: message
  });

  // 5. Trigger AI processing (async)
  if (user.type === 'customer') {
    this.eventBus.publish(new MessageReceivedEvent({
      conversationId,
      message,
      context: {
        seller: conversation.seller,
        customer: conversation.customer,
        history: await this.getConversationHistory(conversationId)
      }
    }));
  }

  // 6. Analytics
  this.analyticsService.trackEvent('message_sent', {
    conversationId,
    senderType: user.type,
    contentType: dto.contentType
  });

  return message;
}
```

### Workflow 2: AI Processes Message

```typescript
// Event handler in ai-orchestrator:
@OnEvent('message.received')
async handleMessageReceived(event: MessageReceivedEvent) {
  const { conversationId, message, context } = event;

  try {
    // 1. Process with AI
    const aiResponse = await this.orchestrator.processMessage(
      conversationId,
      message.content,
      context
    );

    // 2. If AI should respond
    if (aiResponse.shouldRespond) {
      // Save AI message
      const aiMessage = await this.messageService.create({
        conversationId,
        senderId: 'ai',
        senderType: 'ai',
        content: aiResponse.content,
        isAiGenerated: true,
        aiModel: 'claude-sonnet-4-20250514',
        aiConfidence: aiResponse.confidence,
        aiIntent: aiResponse.intent
      });

      // Log AI interaction
      await this.aiInteractionService.create({
        conversationId,
        messageId: aiMessage.id,
        agentType: aiResponse.agentType,
        intent: aiResponse.intent,
        confidenceScore: aiResponse.confidence,
        toolsUsed: aiResponse.toolsUsed
      });

      // Broadcast AI response
      this.realtimeGateway.broadcastToConversation(conversationId, {
        event: 'message:new',
        data: aiMessage
      });

      // Increment AI turn count
      await this.conversationService.incrementAITurnCount(conversationId);

    } else if (aiResponse.reason === 'route_to_human') {
      // Route to human agent
      await this.routingService.assignToAgent(conversationId);
      
      // Notify seller
      this.notificationService.notifySellerNewConversation(
        context.seller.id,
        conversationId
      );
    }

  } catch (error) {
    this.logger.error('AI processing failed', {
      error: error.message,
      conversationId,
      messageId: message.id
    });

    // Fallback: route to human
    await this.routingService.assignToAgent(conversationId);
  }
}
```

### Workflow 3: Integration with Order System

```typescript
// integration-service/src/order-integration.ts

@Injectable()
export class OrderIntegrationService {
  constructor(
    private readonly httpService: HttpService,
    private readonly eventBus: EventBus
  ) {
    // Subscribe to order system events
    this.subscribeToOrderEvents();
  }

  private subscribeToOrderEvents() {
    // Kafka consumer for order.status_changed events
    this.kafkaConsumer.subscribe('order.events', async (event) => {
      if (event.type === 'order.status_changed') {
        await this.handleOrderStatusChanged(event);
      }
    });
  }

  private async handleOrderStatusChanged(event: OrderStatusChangedEvent) {
    const { orderId, customerId, sellerId, oldStatus, newStatus } = event;

    // Find active conversation between customer and seller
    const conversation = await this.conversationService.findActive({
      customerId,
      sellerId
    });

    let conversationId: string;

    if (!conversation) {
      // Create new conversation for proactive message
      const newConv = await this.conversationService.create({
        customerId,
        sellerId,
        channel: 'system',
        orderId
      });
      conversationId = newConv.id;
    } else {
      conversationId = conversation.id;
    }

    // Generate proactive message
    const message = this.generateOrderUpdateMessage(orderId, newStatus);

    // Send system message
    await this.messageService.create({
      conversationId,
      senderId: 'system',
      senderType: 'system',
      content: message,
      contentType: 'order_card',
      metadata: {
        orderId,
        newStatus,
        trackingNumber: event.trackingNumber
      }
    });

    // Prepare AI agent for potential follow-up
    this.eventBus.publish(new PrepareAIContextEvent({
      conversationId,
      context: {
        orderId,
        orderDetails: await this.getOrderDetails(orderId)
      }
    }));
  }

  // Tool for AI agents
  async getOrderStatus(orderId: string): Promise<OrderStatus> {
    const response = await this.httpService.get(
      `${process.env.ORDER_API_URL}/api/orders/${orderId}`,
      {
        headers: {
          'Authorization': `Bearer ${process.env.INTERNAL_API_TOKEN}`
        }
      }
    );

    return response.data;
  }
}
```

---

## Testing Guidelines

### Unit Tests

```typescript
// Example: Testing conversation service
describe('ConversationService', () => {
  let service: ConversationService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ConversationService,
        {
          provide: PrismaService,
          useValue: mockPrisma
        }
      ]
    }).compile();

    service = module.get<ConversationService>(ConversationService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('create', () => {
    it('should create a new conversation', async () => {
      const dto = {
        sellerId: 'seller-123',
        customerId: 'customer-456',
        channel: 'web'
      };

      mockPrisma.conversation.create.mockResolvedValue({
        id: 'conv-789',
        ...dto,
        status: 'open',
        createdAt: new Date()
      });

      const result = await service.create(dto);

      expect(result.id).toBe('conv-789');
      expect(result.status).toBe('open');
      expect(mockPrisma.conversation.create).toHaveBeenCalledWith({
        data: expect.objectContaining(dto)
      });
    });

    it('should throw error if seller does not exist', async () => {
      mockPrisma.seller.findUnique.mockResolvedValue(null);

      await expect(
        service.create({
          sellerId: 'invalid-seller',
          customerId: 'customer-456',
          channel: 'web'
        })
      ).rejects.toThrow('Seller not found');
    });
  });
});
```

### Integration Tests

```typescript
// Example: Testing AI orchestrator
describe('AI Orchestrator Integration', () => {
  it('should route product inquiry to Product Expert Agent', async () => {
    const message = 'Do you have this headset in blue?';
    const context = {
      conversationId: 'conv-123',
      sellerId: 'seller-456',
      history: []
    };

    const result = await orchestrator.processMessage(
      context.conversationId,
      message,
      context
    );

    expect(result.intent).toBe('product_inquiry');
    expect(result.agentType).toBe('product_expert');
    expect(result.shouldRespond).toBe(true);
    expect(result.confidence).toBeGreaterThan(0.8);
  });

  it('should escalate to human for refund requests', async () => {
    const message = 'I want a refund for my order';
    const context = { /* ... */ };

    const result = await orchestrator.processMessage(
      context.conversationId,
      message,
      context
    );

    expect(result.shouldRespond).toBe(false);
    expect(result.reason).toBe('escalate_to_human');
  });
});
```

### E2E Tests

```typescript
// Example: Full conversation flow
describe('Customer Chat E2E', () => {
  it('should handle complete customer inquiry flow', async () => {
    // 1. Create conversation
    const { body: conversation } = await request(app.getHttpServer())
      .post('/api/v1/conversations')
      .send({
        sellerId: testSeller.id,
        customerId: testCustomer.id,
        channel: 'web'
      })
      .expect(201);

    // 2. Customer sends message
    const { body: message } = await request(app.getHttpServer())
      .post(`/api/v1/conversations/${conversation.id}/messages`)
      .send({
        content: 'Is the POPUP headset in stock?',
        senderType: 'customer'
      })
      .expect(201);

    // 3. Wait for AI response
    await sleep(2000);

    // 4. Check AI responded
    const { body: messages } = await request(app.getHttpServer())
      .get(`/api/v1/conversations/${conversation.id}/messages`)
      .expect(200);

    const aiMessage = messages.find(m => m.isAiGenerated);
    expect(aiMessage).toBeDefined();
    expect(aiMessage.content).toContain('in stock');

    // 5. Check analytics
    const { body: analytics } = await request(app.getHttpServer())
      .get(`/api/v1/analytics/conversations/${conversation.id}`)
      .expect(200);

    expect(analytics.aiHandled).toBe(true);
    expect(analytics.aiConfidence).toBeGreaterThan(0.8);
  });
});
```

---

## Performance Optimization

### Caching Strategy

```typescript
// Use Redis for frequently accessed data
@Injectable()
export class ConversationService {
  constructor(
    private readonly redis: Redis,
    private readonly prisma: PrismaService
  ) {}

  async findOne(id: string): Promise<Conversation> {
    // Try cache first
    const cached = await this.redis.get(`conversation:${id}`);
    if (cached) {
      return JSON.parse(cached);
    }

    // Fetch from database
    const conversation = await this.prisma.conversation.findUnique({
      where: { id },
      include: {
        seller: true,
        customer: true,
        assignedAgent: true
      }
    });

    // Cache for 5 minutes
    await this.redis.setex(
      `conversation:${id}`,
      300,
      JSON.stringify(conversation)
    );

    return conversation;
  }

  // Invalidate cache on update
  async update(id: string, data: UpdateConversationDto): Promise<Conversation> {
    const updated = await this.prisma.conversation.update({
      where: { id },
      data
    });

    // Invalidate cache
    await this.redis.del(`conversation:${id}`);

    return updated;
  }
}
```

### Database Query Optimization

```typescript
// Use select to fetch only needed fields
async findMany(filters: ConversationFilters) {
  return this.prisma.conversation.findMany({
    where: {
      sellerId: filters.sellerId,
      status: { in: filters.statuses }
    },
    select: {
      id: true,
      status: true,
      lastMessageAt: true,
      customer: {
        select: {
          id: true,
          name: true,
          email: true
        }
      }
    },
    orderBy: { lastMessageAt: 'desc' },
    take: filters.limit || 50
  });
}

// Use cursor-based pagination for large datasets
async findManyPaginated(cursor?: string, limit = 50) {
  return this.prisma.conversation.findMany({
    take: limit,
    ...(cursor && {
      skip: 1,
      cursor: { id: cursor }
    }),
    orderBy: { lastMessageAt: 'desc' }
  });
}
```

### WebSocket Connection Pooling

```typescript
// Efficiently manage WebSocket connections
@WebSocketGateway()
export class RealtimeGateway {
  private connectionPool = new Map<string, Set<string>>();

  handleConnection(client: Socket) {
    const userId = client.handshake.auth.userId;
    
    if (!this.connectionPool.has(userId)) {
      this.connectionPool.set(userId, new Set());
    }
    this.connectionPool.get(userId).add(client.id);

    // Join user-specific room
    client.join(`user:${userId}`);
  }

  handleDisconnect(client: Socket) {
    const userId = client.handshake.auth.userId;
    const connections = this.connectionPool.get(userId);
    
    if (connections) {
      connections.delete(client.id);
      if (connections.size === 0) {
        this.connectionPool.delete(userId);
        // User fully disconnected
        this.updateUserStatus(userId, 'offline');
      }
    }
  }

  broadcastToUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
  }
}
```

---

## Security Best Practices

### Input Validation

```typescript
// Use class-validator for DTOs
export class SendMessageDto {
  @IsString()
  @MinLength(1)
  @MaxLength(10000)
  content: string;

  @IsEnum(['text', 'image', 'file'])
  @IsOptional()
  contentType?: string;

  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}

// Sanitize user input
import DOMPurify from 'isomorphic-dompurify';

function sanitizeMessage(content: string): string {
  return DOMPurify.sanitize(content, {
    ALLOWED_TAGS: ['b', 'i', 'u', 'br'],
    ALLOWED_ATTR: []
  });
}
```

### Authentication & Authorization

```typescript
// JWT validation guard
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  handleRequest(err, user, info) {
    if (err || !user) {
      throw new UnauthorizedException('Invalid token');
    }
    return user;
  }
}

// Permission check for conversations
@Injectable()
export class ConversationAccessGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const conversationId = request.params.id;

    const conversation = await this.conversationService.findOne(conversationId);

    // Check if user has access
    if (user.type === 'customer' && conversation.customerId !== user.id) {
      throw new ForbiddenException('Access denied');
    }

    if (user.type === 'agent' && conversation.sellerId !== user.sellerId) {
      throw new ForbiddenException('Access denied');
    }

    return true;
  }
}
```

### Rate Limiting

```typescript
// Use Redis for rate limiting
@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(private readonly redis: Redis) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user.id;
    const key = `rate_limit:${userId}`;

    const current = await this.redis.incr(key);
    if (current === 1) {
      await this.redis.expire(key, 60); // 60 seconds window
    }

    if (current > 100) { // 100 requests per minute
      throw new TooManyRequestsException('Rate limit exceeded');
    }

    return true;
  }
}
```

---

## Monitoring & Observability

### Structured Logging

```typescript
import { Logger } from '@nestjs/common';

export class ConversationService {
  private readonly logger = new Logger(ConversationService.name);

  async create(dto: CreateConversationDto) {
    this.logger.log('Creating conversation', {
      sellerId: dto.sellerId,
      customerId: dto.customerId,
      channel: dto.channel
    });

    try {
      const conversation = await this.prisma.conversation.create({
        data: dto
      });

      this.logger.log('Conversation created successfully', {
        conversationId: conversation.id,
        sellerId: dto.sellerId
      });

      return conversation;
    } catch (error) {
      this.logger.error('Failed to create conversation', {
        error: error.message,
        stack: error.stack,
        sellerId: dto.sellerId,
        customerId: dto.customerId
      });
      throw error;
    }
  }
}
```

### Metrics Collection

```typescript
// Use Prometheus for metrics
import { Counter, Histogram } from 'prom-client';

const messageCounter = new Counter({
  name: 'chat_messages_total',
  help: 'Total number of messages sent',
  labelNames: ['sender_type', 'content_type']
});

const aiResponseTime = new Histogram({
  name: 'ai_response_duration_seconds',
  help: 'AI response generation time',
  labelNames: ['agent_type', 'intent']
});

// Track metrics
messageCounter.inc({ sender_type: 'customer', content_type: 'text' });

const timer = aiResponseTime.startTimer({ agent_type: 'product_expert' });
await agent.handleMessage(message, history);
timer();
```

### Health Checks

```typescript
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: Redis
  ) {}

  @Get()
  async check() {
    const checks = await Promise.all([
      this.checkDatabase(),
      this.checkRedis(),
      this.checkKafka()
    ]);

    const isHealthy = checks.every(c => c.healthy);

    return {
      status: isHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      checks
    };
  }

  private async checkDatabase() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { name: 'database', healthy: true };
    } catch (error) {
      return { name: 'database', healthy: false, error: error.message };
    }
  }

  private async checkRedis() {
    try {
      await this.redis.ping();
      return { name: 'redis', healthy: true };
    } catch (error) {
      return { name: 'redis', healthy: false, error: error.message };
    }
  }
}
```

---

## Common Commands

```bash
# Development
npm run start:dev           # Start in development mode
npm run test                # Run unit tests
npm run test:e2e            # Run E2E tests
npm run test:cov            # Test coverage report

# Database
npx prisma migrate dev      # Create and apply migration
npx prisma studio           # Open Prisma Studio
npx prisma generate         # Generate Prisma Client

# Docker
docker-compose up -d        # Start local services
docker-compose logs -f      # View logs

# Kubernetes
kubectl apply -f k8s/       # Deploy to K8s
kubectl get pods            # Check pod status
kubectl logs <pod-name>     # View pod logs

# Code Quality
npm run lint                # Run ESLint
npm run format              # Format with Prettier
npm run type-check          # TypeScript check
```

---

## When Working on This Project

### DO:
✅ Write comprehensive tests (aim for 80%+ coverage)
✅ Use TypeScript strict mode
✅ Follow the established naming conventions
✅ Log important events with context
✅ Handle errors gracefully
✅ Validate all inputs
✅ Use Prisma for database access
✅ Cache frequently accessed data
✅ Monitor AI performance and costs
✅ Document complex logic
✅ Keep security in mind

### DON'T:
❌ Commit secrets or API keys
❌ Skip input validation
❌ Ignore errors or swallow exceptions
❌ Write direct SQL queries (use Prisma)
❌ Expose internal IDs to external APIs
❌ Store sensitive data in logs
❌ Make breaking API changes without versioning
❌ Deploy without testing
❌ Ignore performance implications
❌ Hardcode configuration values

---

## Environment Variables

```bash
# Application
NODE_ENV=development
PORT=3000
API_VERSION=v1

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/seller_chat
DATABASE_POOL_SIZE=20

# Redis
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=
REDIS_DB=0

# Kafka
KAFKA_BROKERS=localhost:9092
KAFKA_CLIENT_ID=seller-chat-service
KAFKA_GROUP_ID=seller-chat-consumer-group

# Claude AI
ANTHROPIC_API_KEY=your-api-key-here
CLAUDE_MODEL=claude-sonnet-4-20250514
CLAUDE_MAX_TOKENS=4000

# External APIs
SELLER_API_URL=https://api.internal.company.com/sellers
ORDER_API_URL=https://api.internal.company.com/orders
PRODUCT_API_URL=https://api.internal.company.com/products
INTERNAL_API_TOKEN=your-internal-token

# Authentication
JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d

# File Upload
MAX_FILE_SIZE=10485760  # 10MB
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,application/pdf
S3_BUCKET=seller-chat-attachments
S3_REGION=us-east-1

# Monitoring
SENTRY_DSN=
DATADOG_API_KEY=

# Feature Flags
ENABLE_AI_AUTO_RESPONSE=true
ENABLE_MODERATION=true
ENABLE_ANALYTICS=true
```

---

## Getting Help

- **Architecture Questions**: Review the full architecture document
- **API Reference**: Check Swagger/OpenAPI docs at `/api/docs`
- **Claude Agent SDK**: https://docs.claude.com/en/api/agent-sdk
- **Prisma Docs**: https://www.prisma.io/docs
- **NestJS Docs**: https://docs.nestjs.com

---

## Project Goals & Success Metrics

**Primary Goals:**
1. Enable seamless communication between customers and sellers
2. Automate 60%+ of customer inquiries with AI
3. Reduce average response time to < 2 minutes
4. Achieve 99.95% uptime
5. Handle 10,000+ concurrent conversations

---
