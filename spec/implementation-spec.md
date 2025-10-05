# Enterprise Seller Center Chat System - Implementation Specification

**Version:** 1.0
**Date:** 2025-10-04
**Status:** Draft

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [System Architecture](#2-system-architecture)
3. [Frontend Implementation](#3-frontend-implementation)
4. [Backend Services Implementation](#4-backend-services-implementation)
5. [Database Implementation](#5-database-implementation)
6. [AI Integration (Claude Agent SDK)](#6-ai-integration-claude-agent-sdk)
7. [Real-time Communication](#7-real-time-communication)
8. [API Specifications](#8-api-specifications)
9. [Security Implementation](#9-security-implementation)
10. [Testing Strategy](#10-testing-strategy)
11. [Deployment Architecture](#11-deployment-architecture)
12. [Monitoring & Observability](#12-monitoring--observability)
13. [Development Phases](#13-development-phases)

---

## 1. Executive Summary

### 1.1 Project Overview

The Enterprise Seller Center Chat System is a multi-tenant, AI-powered real-time communication platform designed for a large e-commerce marketplace. It enables seamless conversations between customers, sellers, and AI agents with the goal of automating 60%+ of customer inquiries while maintaining high quality and compliance.

### 1.2 Key Objectives

- **Scale**: Support thousands of sellers, millions of customers, hundreds of millions of messages/year
- **Performance**: Sub-200ms API response time, 99.95% uptime SLA
- **AI Automation**: 60%+ of customer inquiries handled by Claude AI agents
- **User Experience**: Intuitive interfaces for customers, sellers, and admins
- **Integration**: Seamless connection with existing order, product, and seller management systems

### 1.3 Technology Stack Summary

| Layer | Technologies |
|-------|-------------|
| **Frontend** | Next.js 14+, TypeScript, Tailwind CSS, shadcn/ui, Zustand |
| **Backend** | NestJS, TypeScript, Prisma ORM, Node.js 20+ |
| **AI** | Claude Agent SDK (@anthropic-ai/sdk), claude-sonnet-4-20250514 |
| **Database** | PostgreSQL 15+ (with read replicas) |
| **Cache** | Redis Cluster |
| **Message Queue** | Apache Kafka |
| **Search** | Elasticsearch 8+ |
| **Real-time** | Socket.io |
| **Container** | Docker, Kubernetes (AKS) |

### 1.4 Success Metrics

- **AI Automation Rate**: ≥60% of conversations fully handled by AI
- **Response Time**: <2 minutes average first response
- **Customer Satisfaction**: ≥4.5/5.0
- **System Uptime**: 99.95%
- **API Performance**: <200ms p95 response time
- **Concurrent Conversations**: 10,000+

---

## 2. System Architecture

### 2.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Layer                              │
├─────────────────────────────────────────────────────────────────┤
│  Customer Widget  │  Seller Dashboard  │  Admin Control Panel   │
│   (Next.js 14+)   │    (Next.js 14+)   │     (Next.js 14+)     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Load Balancer (NGINX)                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API Gateway Layer                           │
│                    (Rate Limiting, Auth)                         │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│ Chat Service │    │   Real-time  │    │ AI Orchestr. │
│   (NestJS)   │    │   (Socket.io)│    │   (NestJS)   │
└──────────────┘    └──────────────┘    └──────────────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  Message     │    │ Integration  │    │  Analytics   │
│  Service     │    │   Service    │    │   Service    │
└──────────────┘    └──────────────┘    └──────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  PostgreSQL  │    │    Redis     │    │    Kafka     │
│  (Primary +  │    │   Cluster    │    │   Cluster    │
│   Replicas)  │    │              │    │              │
└──────────────┘    └──────────────┘    └──────────────┘
```

### 2.2 Microservices Architecture

#### 2.2.1 Chat Service (Core)
- **Responsibility**: Conversation lifecycle management
- **Port**: 3001
- **Database**: PostgreSQL (conversations, participants)
- **Cache**: Redis (active conversations, user sessions)
- **Technologies**: NestJS, Prisma, TypeScript

#### 2.2.2 Message Service
- **Responsibility**: Message persistence, retrieval, search
- **Port**: 3002
- **Database**: PostgreSQL (partitioned by month)
- **Search**: Elasticsearch
- **Technologies**: NestJS, Prisma, Elasticsearch client

#### 2.2.3 Real-time Service
- **Responsibility**: WebSocket connection management
- **Port**: 3003
- **Cache**: Redis (connection pooling, presence)
- **Technologies**: Socket.io, Node.js, Redis adapter

#### 2.2.4 AI Orchestrator Service
- **Responsibility**: AI agent routing, decision-making, response generation
- **Port**: 3004
- **AI**: Claude Agent SDK
- **Technologies**: NestJS, @anthropic-ai/sdk, Langchain

#### 2.2.5 Integration Service
- **Responsibility**: External API integration (orders, products, sellers)
- **Port**: 3005
- **Technologies**: NestJS, Axios, Bull queue

#### 2.2.6 Analytics Service
- **Responsibility**: Metrics, reporting, dashboards
- **Port**: 3006
- **Database**: PostgreSQL (aggregated metrics)
- **Technologies**: NestJS, TimescaleDB extension

#### 2.2.7 Notification Service
- **Responsibility**: Email, SMS, push notifications
- **Port**: 3007
- **Queue**: Kafka (notification events)
- **Technologies**: NestJS, SendGrid, Twilio, FCM

#### 2.2.8 Moderation Service
- **Responsibility**: Content filtering, compliance checks
- **Port**: 3008
- **Technologies**: Python, FastAPI, Claude API (moderation)

### 2.3 Data Flow Architecture

#### Customer Sends Message Flow
```
1. Customer (Frontend) → WebSocket → Real-time Service
2. Real-time Service → Validates & Publishes → Kafka (message.received)
3. Message Service (Kafka Consumer) → Saves → PostgreSQL
4. Message Service → Broadcasts → Real-time Service → All Participants
5. AI Orchestrator (Kafka Consumer) → Analyzes Intent
6. AI Orchestrator → Routes to Specialized Agent
7. Agent → Generates Response
8. Agent → Decision: Auto-respond or Escalate
9. If Auto-respond: AI Message → Kafka → Message Service → Broadcast
10. If Escalate: Route to Human Agent → Notification Service
```

### 2.4 Technology Justifications

| Technology | Justification |
|------------|---------------|
| **Next.js 14+** | Server-side rendering, App Router for better SEO, built-in optimization |
| **NestJS** | Enterprise-grade Node.js framework, built-in DI, microservices support |
| **Prisma** | Type-safe ORM, migrations, excellent TypeScript integration |
| **PostgreSQL** | ACID compliance, JSON support, excellent performance at scale |
| **Redis** | In-memory speed for caching, pub/sub, presence tracking |
| **Kafka** | High-throughput message queue, event sourcing, replay capability |
| **Socket.io** | Reliable WebSocket library, fallback mechanisms, room support |
| **Claude SDK** | State-of-the-art LLM, tool calling, high quality responses |
| **Kubernetes** | Container orchestration, auto-scaling, self-healing |

---

## 3. Frontend Implementation

### 3.1 Customer Chat Interface

Based on `mockup-ui/Customer-Chat-Interface.png`:

#### 3.1.1 UI Components

**Left Sidebar: Conversation List**
```typescript
// components/customer/ConversationList.tsx

interface ConversationListItem {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerAvatar: string;
  lastMessage: string;
  lastMessageAt: Date;
  unreadCount: number;
  sellerStatus: 'online' | 'offline' | 'away';
  responseTimeInfo: string; // "Usually replies within minutes"
}

export function ConversationList() {
  return (
    <div className="w-full max-w-md bg-white h-screen flex flex-col">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4">
        <h1 className="text-xl font-semibold">My Marketplace Chats</h1>
      </div>

      {/* Search */}
      <div className="p-4">
        <input
          type="text"
          placeholder="Search merchants..."
          className="w-full px-4 py-2 border rounded-full"
        />
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto">
        {conversations.map(conv => (
          <ConversationItem key={conv.id} conversation={conv} />
        ))}
      </div>
    </div>
  );
}
```

**Right Panel: Chat Window**
```typescript
// components/customer/ChatWindow.tsx

export function ChatWindow({ conversationId }: { conversationId: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    // Initialize Socket.io connection
    const socket = io(process.env.NEXT_PUBLIC_REALTIME_URL);

    socket.emit('join:conversation', conversationId);

    socket.on('message:new', (message) => {
      setMessages(prev => [...prev, message]);
    });

    socket.on('typing:start', () => setIsTyping(true));
    socket.on('typing:stop', () => setIsTyping(false));

    return () => socket.disconnect();
  }, [conversationId]);

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <ChatHeader seller={seller} />

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
        {messages.map(msg => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {isTyping && <TypingIndicator />}
      </div>

      {/* Input */}
      <ChatInput onSend={handleSend} />
    </div>
  );
}
```

**Message Bubble with Product Card**
```typescript
// components/shared/MessageBubble.tsx

interface ProductCard {
  id: string;
  name: string;
  price: number;
  image: string;
  currency: string;
}

export function MessageBubble({ message }: { message: Message }) {
  const isCustomer = message.senderType === 'customer';
  const isAI = message.isAiGenerated;

  return (
    <div className={`flex ${isCustomer ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`max-w-xl rounded-2xl px-4 py-3 ${
          isCustomer
            ? 'bg-gray-200 text-gray-900'
            : 'bg-blue-500 text-white'
        }`}
      >
        <p className="whitespace-pre-wrap">{message.content}</p>

        {/* Product Card */}
        {message.contentType === 'product_card' && message.metadata?.product && (
          <ProductCardDisplay product={message.metadata.product} />
        )}

        <span className="text-xs opacity-70 mt-1 block">
          {formatTime(message.createdAt)}
        </span>
      </div>
    </div>
  );
}

function ProductCardDisplay({ product }: { product: ProductCard }) {
  return (
    <div className="bg-white rounded-lg p-3 mt-2 flex items-center gap-3">
      <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
        {product.image ? (
          <img src={product.image} alt={product.name} className="w-full h-full object-cover rounded" />
        ) : (
          <PackageIcon className="w-6 h-6 text-gray-400" />
        )}
      </div>
      <div className="flex-1">
        <p className="font-medium text-gray-900">{product.name}</p>
        <p className="text-lg font-bold text-green-600">
          {product.currency} {product.price}
        </p>
      </div>
    </div>
  );
}
```

#### 3.1.2 State Management (Zustand)

```typescript
// stores/chatStore.ts

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: Record<string, Message[]>;
  socket: Socket | null;

  // Actions
  setActiveConversation: (id: string) => void;
  addMessage: (conversationId: string, message: Message) => void;
  updateConversation: (id: string, updates: Partial<Conversation>) => void;
  connectSocket: () => void;
  disconnectSocket: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  messages: {},
  socket: null,

  setActiveConversation: (id) => set({ activeConversationId: id }),

  addMessage: (conversationId, message) => set((state) => ({
    messages: {
      ...state.messages,
      [conversationId]: [...(state.messages[conversationId] || []), message]
    }
  })),

  updateConversation: (id, updates) => set((state) => ({
    conversations: state.conversations.map(conv =>
      conv.id === id ? { ...conv, ...updates } : conv
    )
  })),

  connectSocket: () => {
    const socket = io(process.env.NEXT_PUBLIC_REALTIME_URL, {
      auth: { token: getAuthToken() }
    });

    socket.on('message:new', (data) => {
      get().addMessage(data.conversationId, data.message);
    });

    set({ socket });
  },

  disconnectSocket: () => {
    get().socket?.disconnect();
    set({ socket: null });
  }
}));
```

#### 3.1.3 API Integration

```typescript
// lib/api/chat.ts

export class ChatAPI {
  private baseURL = process.env.NEXT_PUBLIC_API_URL;

  async getConversations(): Promise<Conversation[]> {
    const response = await fetch(`${this.baseURL}/api/v1/conversations`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    return response.json();
  }

  async getMessages(conversationId: string, cursor?: string): Promise<{
    messages: Message[];
    nextCursor: string | null;
  }> {
    const url = new URL(`${this.baseURL}/api/v1/conversations/${conversationId}/messages`);
    if (cursor) url.searchParams.set('cursor', cursor);

    const response = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    return response.json();
  }

  async sendMessage(conversationId: string, content: string, metadata?: any): Promise<Message> {
    const response = await fetch(
      `${this.baseURL}/api/v1/conversations/${conversationId}/messages`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify({ content, metadata })
      }
    );
    return response.json();
  }

  async createConversation(sellerId: string): Promise<Conversation> {
    const response = await fetch(`${this.baseURL}/api/v1/conversations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify({ sellerId, channel: 'web' })
    });
    return response.json();
  }
}
```

### 3.2 Seller Dashboard

Based on `mockup-ui/Merchant-Chat-Inteface.png`:

#### 3.2.1 UI Components

**Left Sidebar: Navigation**
```typescript
// components/seller/Sidebar.tsx

export function SellerSidebar() {
  return (
    <div className="w-64 bg-slate-800 text-white h-screen flex flex-col">
      {/* Brand */}
      <div className="p-4 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
            <span className="text-xl font-bold">TF</span>
          </div>
          <div>
            <h2 className="font-semibold">TechFlow Electronics</h2>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <NavItem icon={<MessageSquare />} label="Customer Chats" active />
        <NavItem icon={<BarChart2 />} label="Analytics" />
        <NavItem icon={<Star />} label="Reviews" />
        <NavItem icon={<Package />} label="Orders" />
        <NavItem icon={<Box />} label="Products" />
        <NavItem icon={<Settings />} label="Settings" />
      </nav>
    </div>
  );
}
```

**Middle Panel: Active Conversations**
```typescript
// components/seller/ActiveConversations.tsx

export function ActiveConversations() {
  return (
    <div className="w-96 bg-white border-r h-screen flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <h2 className="text-xl font-semibold mb-3">Active Conversations</h2>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Search customers..."
            className="flex-1 px-3 py-2 border rounded"
          />
          <button className="px-3 py-2 border rounded">Filter</button>
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto">
        {conversations.map(conv => (
          <SellerConversationItem
            key={conv.id}
            conversation={conv}
            onClick={() => setActive(conv.id)}
          />
        ))}
      </div>
    </div>
  );
}

function SellerConversationItem({ conversation, onClick }) {
  return (
    <div
      onClick={onClick}
      className="p-4 border-b hover:bg-gray-50 cursor-pointer"
    >
      <div className="flex items-start justify-between mb-1">
        <div className="flex items-center gap-3">
          <Avatar name={conversation.customerName} />
          <div>
            <p className="font-medium">{conversation.customerName}</p>
            {conversation.customerTier === 'vip' && (
              <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded">
                VIP
              </span>
            )}
          </div>
        </div>
        <span className="text-xs text-gray-500">
          {formatTime(conversation.lastMessageAt)}
        </span>
      </div>
      <p className="text-sm text-gray-600 truncate">
        {conversation.lastMessage}
      </p>
      {conversation.unreadCount > 0 && (
        <span className="inline-block mt-1 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
          {conversation.unreadCount}
        </span>
      )}
    </div>
  );
}
```

**Right Panel: Chat Interface with Tools**
```typescript
// components/seller/SellerChatWindow.tsx

export function SellerChatWindow({ conversationId }: { conversationId: string }) {
  return (
    <div className="flex-1 flex flex-col h-screen">
      {/* Header */}
      <div className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar name={customer.name} />
          <div>
            <h3 className="font-semibold">{customer.name}</h3>
            <p className="text-sm text-gray-500">
              <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-1"></span>
              Online · Last seen now
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 hover:bg-gray-100 rounded">
            <User className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded">
            <Phone className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
        {messages.map(msg => <MessageBubble key={msg.id} message={msg} />)}
      </div>

      {/* Quick Action Tools */}
      <div className="px-4 py-2 border-t bg-white flex gap-2">
        <button className="flex items-center gap-2 px-3 py-2 border rounded hover:bg-gray-50">
          <Paperclip className="w-4 h-4" />
          Attach File
        </button>
        <button className="flex items-center gap-2 px-3 py-2 border rounded hover:bg-gray-50">
          <Package className="w-4 h-4 text-pink-500" />
          Send Product
        </button>
        <button className="flex items-center gap-2 px-3 py-2 border rounded hover:bg-gray-50">
          <Zap className="w-4 h-4 text-orange-500" />
          Quick Reply
        </button>
        <button className="flex items-center gap-2 px-3 py-2 border rounded hover:bg-gray-50">
          <FileText className="w-4 h-4" />
          Template
        </button>
      </div>

      {/* Input */}
      <div className="p-4 border-t bg-white">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Type your message to Alex..."
            className="flex-1 px-4 py-3 border rounded-lg"
          />
          <button className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
            Send
          </button>
        </div>

        {/* Quick Replies */}
        <div className="mt-2 flex flex-wrap gap-2">
          <QuickReplyChip text="Thanks for your interest!" />
          <QuickReplyChip text="Let me check availability" />
          <QuickReplyChip text="Here are the specs:" />
          <QuickReplyChip text="Would you like to place an order?" />
        </div>
      </div>
    </div>
  );
}
```

### 3.3 Admin Dashboard

Based on `mockup-ui/Marketplace-Admin-Dashboard.png`:

#### 3.3.1 Dashboard Overview

```typescript
// components/admin/DashboardOverview.tsx

export function DashboardOverview() {
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Chat System Overview</h1>
          <p className="text-gray-600">Monitor and manage marketplace conversations</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 border rounded-lg bg-white">
            Export Report
          </button>
          <button className="px-4 py-2 bg-blue-500 text-white rounded-lg">
            Add Merchant
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <KPICard
          title="Active Conversations"
          value="342"
          change="+12% from yesterday"
          changeType="positive"
          icon={<MessageSquare className="w-5 h-5 text-blue-500" />}
        />
        <KPICard
          title="Online Merchants"
          value="28"
          change="+3 since morning"
          changeType="positive"
          icon={<Star className="w-5 h-5 text-green-500" />}
        />
        <KPICard
          title="Avg Response Time"
          value="2.4m"
          change="+30s from last hour"
          changeType="negative"
          icon={<Clock className="w-5 h-5 text-orange-500" />}
        />
        <KPICard
          title="Customer Satisfaction"
          value="4.8"
          change="+0.2 this week"
          changeType="positive"
          icon={<Smile className="w-5 h-5 text-purple-500" />}
        />
      </div>

      {/* Active Merchants & Recent Activity */}
      <div className="grid grid-cols-2 gap-6">
        <ActiveMerchantsList />
        <RecentActivityFeed />
      </div>
    </div>
  );
}

function KPICard({ title, value, change, changeType, icon }) {
  return (
    <div className="bg-white rounded-lg p-6 border">
      <div className="flex items-center justify-between mb-3">
        <span className="text-gray-600 text-sm">{title}</span>
        {icon}
      </div>
      <div className="text-3xl font-bold mb-1">{value}</div>
      <div className={`text-sm ${
        changeType === 'positive' ? 'text-green-600' : 'text-red-600'
      }`}>
        {change}
      </div>
    </div>
  );
}
```

#### 3.3.2 Active Merchants List

```typescript
// components/admin/ActiveMerchantsList.tsx

export function ActiveMerchantsList() {
  return (
    <div className="bg-white rounded-lg border">
      <div className="p-4 border-b flex items-center justify-between">
        <h2 className="font-semibold">Active Merchants</h2>
        <button className="text-blue-500 text-sm">View All</button>
      </div>

      <div className="divide-y">
        {merchants.map(merchant => (
          <MerchantListItem key={merchant.id} merchant={merchant} />
        ))}
      </div>
    </div>
  );
}

function MerchantListItem({ merchant }) {
  return (
    <div className="p-4 flex items-center justify-between hover:bg-gray-50">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
          merchant.color || 'bg-blue-500'
        }`}>
          <span className="text-white font-bold">
            {merchant.name.substring(0, 2).toUpperCase()}
          </span>
        </div>
        <div>
          <p className="font-medium">{merchant.name}</p>
          <p className="text-sm text-gray-500">
            <span className={`inline-block w-2 h-2 rounded-full mr-1 ${
              merchant.status === 'online' ? 'bg-green-500' : 'bg-gray-400'
            }`}></span>
            {merchant.status} · {merchant.activeAgents} agents active
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-2xl font-bold">{merchant.activeConversations}</p>
        <p className="text-xs text-gray-500">{merchant.avgResponseTime} avg</p>
      </div>
    </div>
  );
}
```

### 3.4 Shared Components Library

```typescript
// components/shared/Avatar.tsx
export function Avatar({ src, name, size = 'md' }: AvatarProps) {
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base'
  };

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizeClasses[size]} rounded-full object-cover`}
      />
    );
  }

  const initials = name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);

  return (
    <div className={`${sizeClasses[size]} rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold`}>
      {initials}
    </div>
  );
}

// components/shared/TypingIndicator.tsx
export function TypingIndicator({ userName }: { userName: string }) {
  return (
    <div className="flex items-center gap-2 text-gray-500 text-sm italic">
      <span>{userName} is typing</span>
      <div className="flex gap-1">
        <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
        <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
        <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
      </div>
    </div>
  );
}
```

---

## 4. Backend Services Implementation

### 4.1 Chat Service (NestJS)

#### 4.1.1 Project Structure

```
chat-service/
├── src/
│   ├── modules/
│   │   ├── conversations/
│   │   │   ├── dto/
│   │   │   │   ├── create-conversation.dto.ts
│   │   │   │   ├── update-conversation.dto.ts
│   │   │   │   └── query-conversation.dto.ts
│   │   │   ├── entities/
│   │   │   │   └── conversation.entity.ts
│   │   │   ├── conversations.controller.ts
│   │   │   ├── conversations.service.ts
│   │   │   ├── conversations.repository.ts
│   │   │   └── conversations.module.ts
│   │   ├── messages/
│   │   │   ├── dto/
│   │   │   ├── entities/
│   │   │   ├── messages.controller.ts
│   │   │   ├── messages.service.ts
│   │   │   └── messages.module.ts
│   │   ├── participants/
│   │   │   └── ...
│   │   └── health/
│   │       └── health.controller.ts
│   ├── common/
│   │   ├── decorators/
│   │   │   ├── current-user.decorator.ts
│   │   │   └── roles.decorator.ts
│   │   ├── filters/
│   │   │   └── http-exception.filter.ts
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── roles.guard.ts
│   │   ├── interceptors/
│   │   │   ├── logging.interceptor.ts
│   │   │   └── transform.interceptor.ts
│   │   └── pipes/
│   │       └── validation.pipe.ts
│   ├── config/
│   │   ├── database.config.ts
│   │   ├── redis.config.ts
│   │   └── app.config.ts
│   ├── app.module.ts
│   └── main.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── test/
│   ├── unit/
│   └── e2e/
├── .env.example
├── Dockerfile
├── package.json
└── tsconfig.json
```

#### 4.1.2 Conversation Service Implementation

```typescript
// src/modules/conversations/conversations.service.ts

import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { RedisService } from '@/common/redis/redis.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CreateConversationDto, UpdateConversationDto, QueryConversationDto } from './dto';
import { Conversation } from './entities/conversation.entity';

@Injectable()
export class ConversationsService {
  private readonly logger = new Logger(ConversationsService.name);
  private readonly CACHE_TTL = 300; // 5 minutes

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(dto: CreateConversationDto, userId: string): Promise<Conversation> {
    this.logger.log('Creating conversation', {
      sellerId: dto.sellerId,
      customerId: dto.customerId,
      channel: dto.channel,
    });

    try {
      // Validate seller exists
      const seller = await this.prisma.seller.findUnique({
        where: { id: dto.sellerId },
      });

      if (!seller) {
        throw new NotFoundException('Seller not found');
      }

      // Check if active conversation already exists
      const existingConversation = await this.prisma.conversation.findFirst({
        where: {
          sellerId: dto.sellerId,
          customerId: dto.customerId,
          status: { in: ['open', 'pending'] },
        },
      });

      if (existingConversation) {
        this.logger.log('Returning existing active conversation', {
          conversationId: existingConversation.id,
        });
        return existingConversation;
      }

      // Create new conversation
      const conversation = await this.prisma.conversation.create({
        data: {
          sellerId: dto.sellerId,
          customerId: dto.customerId,
          channel: dto.channel || 'web',
          status: 'open',
          priority: dto.priority || 'normal',
          orderId: dto.orderId,
          productIds: dto.productIds || [],
          tags: dto.tags || [],
          metadata: dto.metadata || {},
          firstMessageAt: new Date(),
        },
        include: {
          seller: true,
          customer: true,
        },
      });

      // Emit event for analytics
      this.eventEmitter.emit('conversation.created', {
        conversationId: conversation.id,
        sellerId: dto.sellerId,
        customerId: dto.customerId,
        channel: dto.channel,
      });

      this.logger.log('Conversation created successfully', {
        conversationId: conversation.id,
      });

      return conversation;
    } catch (error) {
      this.logger.error('Failed to create conversation', {
        error: error.message,
        stack: error.stack,
        sellerId: dto.sellerId,
        customerId: dto.customerId,
      });
      throw error;
    }
  }

  async findOne(id: string): Promise<Conversation> {
    // Try cache first
    const cacheKey = `conversation:${id}`;
    const cached = await this.redis.get(cacheKey);

    if (cached) {
      this.logger.debug('Conversation retrieved from cache', { id });
      return JSON.parse(cached);
    }

    // Fetch from database
    const conversation = await this.prisma.conversation.findUnique({
      where: { id },
      include: {
        seller: {
          select: {
            id: true,
            companyName: true,
            tier: true,
            chatSettings: true,
          },
        },
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        assignedAgent: {
          select: {
            id: true,
            name: true,
            status: true,
          },
        },
      },
    });

    if (!conversation) {
      throw new NotFoundException(`Conversation ${id} not found`);
    }

    // Cache for 5 minutes
    await this.redis.setex(cacheKey, this.CACHE_TTL, JSON.stringify(conversation));

    return conversation;
  }

  async findMany(query: QueryConversationDto): Promise<{
    data: Conversation[];
    total: number;
    hasMore: boolean;
  }> {
    const {
      sellerId,
      customerId,
      status,
      channel,
      assignedAgentId,
      limit = 50,
      cursor,
    } = query;

    const where: any = {};

    if (sellerId) where.sellerId = sellerId;
    if (customerId) where.customerId = customerId;
    if (status) where.status = { in: Array.isArray(status) ? status : [status] };
    if (channel) where.channel = channel;
    if (assignedAgentId) where.assignedAgentId = assignedAgentId;

    const [conversations, total] = await Promise.all([
      this.prisma.conversation.findMany({
        where,
        take: limit + 1,
        ...(cursor && {
          skip: 1,
          cursor: { id: cursor },
        }),
        orderBy: { lastMessageAt: 'desc' },
        include: {
          customer: {
            select: { id: true, name: true, email: true },
          },
          seller: {
            select: { id: true, companyName: true },
          },
          assignedAgent: {
            select: { id: true, name: true, status: true },
          },
        },
      }),
      this.prisma.conversation.count({ where }),
    ]);

    const hasMore = conversations.length > limit;
    const data = hasMore ? conversations.slice(0, -1) : conversations;

    return { data, total, hasMore };
  }

  async update(id: string, dto: UpdateConversationDto): Promise<Conversation> {
    this.logger.log('Updating conversation', { id, updates: dto });

    const conversation = await this.prisma.conversation.update({
      where: { id },
      data: {
        ...dto,
        ...(dto.status === 'resolved' && { resolvedAt: new Date() }),
      },
    });

    // Invalidate cache
    await this.redis.del(`conversation:${id}`);

    // Emit event
    this.eventEmitter.emit('conversation.updated', {
      conversationId: id,
      updates: dto,
    });

    return conversation;
  }

  async assignToAgent(conversationId: string, agentId: string): Promise<Conversation> {
    const conversation = await this.update(conversationId, {
      assignedAgentId: agentId,
      status: 'open',
    });

    // Notify agent
    this.eventEmitter.emit('conversation.assigned', {
      conversationId,
      agentId,
    });

    return conversation;
  }

  async incrementAITurnCount(conversationId: string): Promise<void> {
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: {
        aiTurnCount: { increment: 1 },
      },
    });

    await this.redis.del(`conversation:${conversationId}`);
  }

  async markAsAIHandled(conversationId: string, confidence: number): Promise<void> {
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: {
        aiHandled: true,
        aiConfidenceScore: confidence,
      },
    });

    await this.redis.del(`conversation:${conversationId}`);
  }
}
```

#### 4.1.3 Conversation Controller

```typescript
// src/modules/conversations/conversations.controller.ts

import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ConversationsService } from './conversations.service';
import { CreateConversationDto, UpdateConversationDto, QueryConversationDto } from './dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { User } from '@/common/types/user.type';

@Controller('api/v1/conversations')
@UseGuards(JwtAuthGuard)
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateConversationDto,
    @CurrentUser() user: User,
  ) {
    return this.conversationsService.create(dto, user.id);
  }

  @Get()
  async findMany(@Query() query: QueryConversationDto, @CurrentUser() user: User) {
    // Apply user-specific filters based on role
    if (user.type === 'customer') {
      query.customerId = user.id;
    } else if (user.type === 'agent') {
      query.sellerId = user.sellerId;
    }

    return this.conversationsService.findMany(query);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @CurrentUser() user: User) {
    const conversation = await this.conversationsService.findOne(id);

    // Authorization check
    if (user.type === 'customer' && conversation.customerId !== user.id) {
      throw new ForbiddenException('Access denied');
    }
    if (user.type === 'agent' && conversation.sellerId !== user.sellerId) {
      throw new ForbiddenException('Access denied');
    }

    return conversation;
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateConversationDto,
    @CurrentUser() user: User,
  ) {
    return this.conversationsService.update(id, dto);
  }

  @Post(':id/assign')
  async assignToAgent(
    @Param('id') id: string,
    @Body('agentId') agentId: string,
  ) {
    return this.conversationsService.assignToAgent(id, agentId);
  }
}
```

### 4.2 Message Service

#### 4.2.1 Message Service Implementation

```typescript
// src/modules/messages/messages.service.ts

import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CreateMessageDto, QueryMessagesDto } from './dto';
import { Message } from './entities/message.entity';

@Injectable()
export class MessagesService {
  private readonly logger = new Logger(MessagesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(dto: CreateMessageDto): Promise<Message> {
    this.logger.log('Creating message', {
      conversationId: dto.conversationId,
      senderType: dto.senderType,
      contentType: dto.contentType,
    });

    try {
      const message = await this.prisma.message.create({
        data: {
          conversationId: dto.conversationId,
          senderId: dto.senderId,
          senderType: dto.senderType,
          content: dto.content,
          contentType: dto.contentType || 'text',
          attachments: dto.attachments || [],
          metadata: dto.metadata || {},
          isAiGenerated: dto.isAiGenerated || false,
          aiModel: dto.aiModel,
          aiConfidence: dto.aiConfidence,
          aiIntent: dto.aiIntent,
          createdAt: new Date(),
        },
      });

      // Update conversation last message timestamp
      await this.prisma.conversation.update({
        where: { id: dto.conversationId },
        data: {
          lastMessageAt: message.createdAt,
          ...(dto.senderType === 'agent' &&
            !message.isAiGenerated && {
              firstResponseAt: {
                setOnInsert: message.createdAt, // Only set if null
              },
            }),
        },
      });

      // Emit event for real-time broadcast
      this.eventEmitter.emit('message.created', {
        conversationId: dto.conversationId,
        message,
      });

      this.logger.log('Message created successfully', {
        messageId: message.id,
        conversationId: dto.conversationId,
      });

      return message;
    } catch (error) {
      this.logger.error('Failed to create message', {
        error: error.message,
        stack: error.stack,
        conversationId: dto.conversationId,
      });
      throw error;
    }
  }

  async findMany(query: QueryMessagesDto): Promise<{
    data: Message[];
    nextCursor: string | null;
  }> {
    const { conversationId, limit = 50, cursor } = query;

    const messages = await this.prisma.message.findMany({
      where: { conversationId },
      take: limit + 1,
      ...(cursor && {
        skip: 1,
        cursor: { id: cursor },
      }),
      orderBy: { createdAt: 'desc' },
    });

    const hasMore = messages.length > limit;
    const data = hasMore ? messages.slice(0, -1) : messages;
    const nextCursor = hasMore ? data[data.length - 1].id : null;

    // Reverse to show oldest first
    data.reverse();

    return { data, nextCursor };
  }

  async markAsDelivered(messageId: string): Promise<void> {
    await this.prisma.message.update({
      where: { id: messageId },
      data: { deliveredAt: new Date() },
    });
  }

  async markAsRead(messageId: string): Promise<void> {
    await this.prisma.message.update({
      where: { id: messageId },
      data: { readAt: new Date() },
    });
  }

  async searchMessages(conversationId: string, searchTerm: string): Promise<Message[]> {
    // Use PostgreSQL full-text search or Elasticsearch
    return this.prisma.message.findMany({
      where: {
        conversationId,
        content: {
          contains: searchTerm,
          mode: 'insensitive',
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }
}
```

### 4.3 Real-time Service (Socket.io)

#### 4.3.1 Gateway Implementation

```typescript
// src/gateways/realtime.gateway.ts

import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { WsJwtGuard } from '@/common/guards/ws-jwt.guard';
import { RedisService } from '@/common/redis/redis.service';

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  },
  transports: ['websocket', 'polling'],
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(RealtimeGateway.name);
  private connectionPool = new Map<string, Set<string>>();

  constructor(private readonly redis: RedisService) {}

  async handleConnection(client: Socket) {
    try {
      const userId = client.handshake.auth.userId;
      const userType = client.handshake.auth.userType;

      if (!userId) {
        client.disconnect();
        return;
      }

      this.logger.log('Client connected', {
        socketId: client.id,
        userId,
        userType,
      });

      // Track connection
      if (!this.connectionPool.has(userId)) {
        this.connectionPool.set(userId, new Set());
      }
      this.connectionPool.get(userId).add(client.id);

      // Join user-specific room
      client.join(`user:${userId}`);

      // Update user status to online
      await this.updateUserStatus(userId, userType, 'online');

      // Send pending notifications
      await this.sendPendingNotifications(client, userId);
    } catch (error) {
      this.logger.error('Connection error', { error: error.message });
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    const userId = client.handshake.auth.userId;
    const userType = client.handshake.auth.userType;

    this.logger.log('Client disconnected', {
      socketId: client.id,
      userId,
    });

    // Remove connection
    const connections = this.connectionPool.get(userId);
    if (connections) {
      connections.delete(client.id);

      // If no more connections, mark user as offline
      if (connections.size === 0) {
        this.connectionPool.delete(userId);
        await this.updateUserStatus(userId, userType, 'offline');
      }
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('join:conversation')
  async handleJoinConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    const { conversationId } = data;

    client.join(`conversation:${conversationId}`);

    this.logger.log('Client joined conversation', {
      socketId: client.id,
      conversationId,
    });

    return { event: 'joined:conversation', data: { conversationId } };
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('leave:conversation')
  async handleLeaveConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    const { conversationId } = data;

    client.leave(`conversation:${conversationId}`);

    this.logger.log('Client left conversation', {
      socketId: client.id,
      conversationId,
    });
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('typing:start')
  async handleTypingStart(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string; userName: string },
  ) {
    const { conversationId, userName } = data;

    // Broadcast to other participants
    client.to(`conversation:${conversationId}`).emit('typing:start', {
      conversationId,
      userName,
      userId: client.handshake.auth.userId,
    });
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('typing:stop')
  async handleTypingStop(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    const { conversationId } = data;

    client.to(`conversation:${conversationId}`).emit('typing:stop', {
      conversationId,
      userId: client.handshake.auth.userId,
    });
  }

  // Broadcast methods called by other services
  broadcastToConversation(conversationId: string, event: string, data: any) {
    this.server.to(`conversation:${conversationId}`).emit(event, data);
  }

  broadcastToUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
  }

  private async updateUserStatus(
    userId: string,
    userType: string,
    status: 'online' | 'offline' | 'away',
  ) {
    const key = `user:status:${userId}`;
    await this.redis.setex(
      key,
      3600, // 1 hour TTL
      JSON.stringify({ status, lastSeen: new Date(), userType }),
    );

    // Broadcast status change
    this.server.emit('user:status', { userId, status });
  }

  private async sendPendingNotifications(client: Socket, userId: string) {
    // Fetch and send any pending notifications from Redis
    const notifications = await this.redis.lrange(
      `notifications:${userId}`,
      0,
      -1,
    );

    notifications.forEach((notification) => {
      client.emit('notification', JSON.parse(notification));
    });

    // Clear notifications
    await this.redis.del(`notifications:${userId}`);
  }
}
```

---

## 5. Database Implementation

### 5.1 Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Seller {
  id                String   @id @default(uuid())
  externalSellerId  String   @unique @map("external_seller_id")
  companyName       String   @map("company_name")
  tier              String   // basic, premium, enterprise
  status            String   // active, inactive, suspended
  chatSettings      Json     @map("chat_settings")
  createdAt         DateTime @default(now()) @map("created_at")
  updatedAt         DateTime @updatedAt @map("updated_at")

  // Relations
  conversations     Conversation[]
  agents            SellerAgent[]

  @@map("sellers")
  @@index([status])
  @@index([tier])
}

model SellerAgent {
  id               String    @id @default(uuid())
  sellerId         String    @map("seller_id")
  externalUserId   String    @map("external_user_id")
  name             String
  email            String
  role             String    // agent, supervisor, admin
  status           String    // online, offline, busy, away
  maxConcurrentChats Int    @default(5) @map("max_concurrent_chats")
  autoAssign       Boolean   @default(true) @map("auto_assign")
  lastActiveAt     DateTime? @map("last_active_at")
  createdAt        DateTime  @default(now()) @map("created_at")
  updatedAt        DateTime  @updatedAt @map("updated_at")

  // Relations
  seller           Seller    @relation(fields: [sellerId], references: [id])
  conversations    Conversation[]

  @@map("seller_agents")
  @@index([sellerId])
  @@index([status])
  @@index([autoAssign])
}

model Customer {
  id                    String   @id @default(uuid())
  externalCustomerId    String   @unique @map("external_customer_id")
  email                 String?
  name                  String?
  profileData           Json     @map("profile_data")
  communicationPreferences Json  @map("communication_preferences")
  createdAt             DateTime @default(now()) @map("created_at")
  updatedAt             DateTime @updatedAt @map("updated_at")

  // Relations
  conversations         Conversation[]

  @@map("customers")
  @@index([email])
}

model Conversation {
  id                  String    @id @default(uuid())
  sellerId            String    @map("seller_id")
  customerId          String    @map("customer_id")
  assignedAgentId     String?   @map("assigned_agent_id")
  status              String    @default("open") // open, pending, resolved, closed
  channel             String    // web, mobile, email
  priority            String    @default("normal") // low, normal, high, urgent
  orderId             String?   @map("order_id")
  productIds          String[]  @map("product_ids")
  tags                String[]
  metadata            Json      @default("{}")
  aiHandled           Boolean   @default(false) @map("ai_handled")
  aiConfidenceScore   Decimal?  @map("ai_confidence_score") @db.Decimal(3, 2)
  aiTurnCount         Int       @default(0) @map("ai_turn_count")
  firstMessageAt      DateTime? @map("first_message_at")
  lastMessageAt       DateTime? @map("last_message_at")
  firstResponseAt     DateTime? @map("first_response_at")
  resolvedAt          DateTime? @map("resolved_at")
  createdAt           DateTime  @default(now()) @map("created_at")
  updatedAt           DateTime  @updatedAt @map("updated_at")

  // Relations
  seller              Seller       @relation(fields: [sellerId], references: [id])
  customer            Customer     @relation(fields: [customerId], references: [id])
  assignedAgent       SellerAgent? @relation(fields: [assignedAgentId], references: [id])
  messages            Message[]
  aiInteractions      AIInteraction[]

  @@map("conversations")
  @@index([sellerId, status])
  @@index([customerId])
  @@index([assignedAgentId])
  @@index([status])
  @@index([lastMessageAt])
  @@index([aiHandled])
}

model Message {
  id              String    @id @default(uuid())
  conversationId  String    @map("conversation_id")
  senderId        String    @map("sender_id")
  senderType      String    @map("sender_type") // customer, agent, ai, system
  content         String    @db.Text
  contentType     String    @default("text") @map("content_type") // text, image, file, product_card
  attachments     Json      @default("[]")
  metadata        Json      @default("{}")
  isAiGenerated   Boolean   @default(false) @map("is_ai_generated")
  aiModel         String?   @map("ai_model")
  aiConfidence    Decimal?  @map("ai_confidence") @db.Decimal(3, 2)
  aiIntent        String?   @map("ai_intent")
  deliveredAt     DateTime? @map("delivered_at")
  readAt          DateTime? @map("read_at")
  createdAt       DateTime  @default(now()) @map("created_at")

  // Relations
  conversation    Conversation @relation(fields: [conversationId], references: [id])
  aiInteractions  AIInteraction[]

  @@map("messages")
  @@index([conversationId, createdAt])
  @@index([senderType])
  @@index([isAiGenerated])
}

model AIInteraction {
  id                String   @id @default(uuid())
  conversationId    String   @map("conversation_id")
  messageId         String?  @map("message_id")
  agentType         String   @map("agent_type")
  intent            String
  inputPrompt       String   @db.Text @map("input_prompt")
  outputResponse    String   @db.Text @map("output_response")
  confidenceScore   Decimal  @map("confidence_score") @db.Decimal(3, 2)
  toolsUsed         String[] @map("tools_used")
  executionTimeMs   Int      @map("execution_time_ms")
  escalated         Boolean  @default(false)
  escalationReason  String?  @map("escalation_reason")
  createdAt         DateTime @default(now()) @map("created_at")

  // Relations
  conversation      Conversation @relation(fields: [conversationId], references: [id])
  message           Message?     @relation(fields: [messageId], references: [id])

  @@map("ai_interactions")
  @@index([conversationId])
  @@index([agentType])
  @@index([intent])
  @@index([createdAt])
}
```

### 5.2 Database Migrations

```bash
# Create initial migration
npx prisma migrate dev --name init

# Generate Prisma Client
npx prisma generate

# View database in Prisma Studio
npx prisma studio
```

### 5.3 Database Optimization Strategies

#### 5.3.1 Partitioning Strategy (Messages Table)

```sql
-- Partition messages table by month for better performance
CREATE TABLE messages_2025_01 PARTITION OF messages
  FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');

CREATE TABLE messages_2025_02 PARTITION OF messages
  FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');

-- Auto-create partitions via cron job
```

#### 5.3.2 Read Replicas Configuration

```typescript
// config/database.config.ts

export const databaseConfig = {
  primary: {
    url: process.env.DATABASE_URL,
  },
  replicas: [
    { url: process.env.DATABASE_REPLICA_1_URL },
    { url: process.env.DATABASE_REPLICA_2_URL },
  ],
};

// Use read replica for read-heavy operations
export class ConversationRepository {
  async findMany(query: any) {
    // Use read replica
    return this.prismaReplica.conversation.findMany(query);
  }

  async create(data: any) {
    // Use primary for writes
    return this.prismaPrimary.conversation.create({ data });
  }
}
```

#### 5.3.3 Indexing Strategy

```sql
-- Composite indexes for common queries
CREATE INDEX idx_conversations_seller_status ON conversations(seller_id, status);
CREATE INDEX idx_conversations_customer_active ON conversations(customer_id) WHERE status IN ('open', 'pending');
CREATE INDEX idx_messages_conversation_created ON messages(conversation_id, created_at DESC);

-- Partial indexes for better performance
CREATE INDEX idx_conversations_ai_handled ON conversations(ai_handled) WHERE ai_handled = true;
CREATE INDEX idx_messages_unread ON messages(conversation_id) WHERE read_at IS NULL;

-- Full-text search index
CREATE INDEX idx_messages_content_fts ON messages USING gin(to_tsvector('english', content));
```

---

## 6. AI Integration (Claude Agent SDK)

### 6.1 AI Orchestrator Architecture

```typescript
// ai-orchestrator/src/orchestrator.service.ts

import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { ProductExpertAgent } from './agents/product-expert.agent';
import { OrderSupportAgent } from './agents/order-support.agent';
import { GeneralSupportAgent } from './agents/general-support.agent';
import { IntentClassifier } from './classifiers/intent.classifier';
import { SellerContextService } from './services/seller-context.service';
import { AIInteractionRepository } from './repositories/ai-interaction.repository';

interface MessageReceivedEvent {
  conversationId: string;
  message: Message;
  context: ConversationContext;
}

interface AIResponse {
  shouldRespond: boolean;
  content?: string;
  confidence?: number;
  intent?: string;
  agentType?: string;
  toolsUsed?: string[];
  reason?: string;
  suggestion?: string;
}

@Injectable()
export class AIOrchestrator {
  private readonly logger = new Logger(AIOrchestrator.name);
  private agentPool = new Map<string, any>();

  constructor(
    private readonly intentClassifier: IntentClassifier,
    private readonly sellerContextService: SellerContextService,
    private readonly aiInteractionRepo: AIInteractionRepository,
  ) {}

  @OnEvent('message.received')
  async handleMessageReceived(event: MessageReceivedEvent) {
    const { conversationId, message, context } = event;
    const startTime = Date.now();

    this.logger.log('Processing message with AI', {
      conversationId,
      messageId: message.id,
      messageLength: message.content.length,
    });

    try {
      // 1. Classify intent
      const intent = await this.intentClassifier.classify(message.content);

      this.logger.debug('Intent classified', {
        conversationId,
        intent: intent.type,
        confidence: intent.confidence,
      });

      // 2. Check if AI should handle this
      const shouldHandle = await this.shouldAIHandle(context, intent);

      if (!shouldHandle) {
        this.logger.log('AI should not handle, routing to human', {
          conversationId,
          reason: 'policy_check_failed',
        });
        await this.routeToHuman(conversationId, context);
        return;
      }

      // 3. Get appropriate agent
      const agent = await this.getAgent(context.seller.id, intent);

      // 4. Execute agent
      const result = await agent.handleMessage(message.content, context.history);

      // 5. Validate response quality
      const quality = this.validateResponse(result, context);

      // 6. Log interaction
      await this.aiInteractionRepo.create({
        conversationId,
        messageId: message.id,
        agentType: agent.constructor.name,
        intent: intent.type,
        inputPrompt: message.content,
        outputResponse: result.content,
        confidenceScore: quality.confidence,
        toolsUsed: result.toolsUsed || [],
        executionTimeMs: Date.now() - startTime,
        escalated: !quality.shouldRespond,
        escalationReason: quality.reason,
      });

      // 7. Make decision
      if (quality.confidence >= 0.85) {
        this.logger.log('AI responding with high confidence', {
          conversationId,
          confidence: quality.confidence,
        });

        await this.sendAIResponse(conversationId, result);
      } else if (quality.confidence >= 0.7) {
        this.logger.log('Low confidence, creating draft for human review', {
          conversationId,
          confidence: quality.confidence,
        });

        await this.createDraftForHumanReview(conversationId, result);
      } else {
        this.logger.log('Confidence too low, escalating to human', {
          conversationId,
          confidence: quality.confidence,
        });

        await this.routeToHuman(conversationId, context);
      }
    } catch (error) {
      this.logger.error('AI processing failed', {
        error: error.message,
        stack: error.stack,
        conversationId,
        messageId: message.id,
      });

      // Fallback: route to human
      await this.routeToHuman(conversationId, context);
    }
  }

  private async shouldAIHandle(
    context: ConversationContext,
    intent: Intent,
  ): Promise<boolean> {
    const settings = context.seller.chatSettings?.ai;

    // Check if AI is enabled for this seller
    if (!settings?.enabled) {
      return false;
    }

    // Check business hours
    if (settings.businessHoursOnly && !this.isBusinessHours(context.seller)) {
      return false;
    }

    // Check max AI turns
    if (context.conversation.aiTurnCount >= (settings.maxAutoResponses || 5)) {
      this.logger.debug('Max AI turns reached', {
        conversationId: context.conversation.id,
        aiTurnCount: context.conversation.aiTurnCount,
      });
      return false;
    }

    // Never auto-respond to sensitive intents
    const sensitiveIntents = [
      'refund_request',
      'complaint',
      'legal_inquiry',
      'account_security',
      'dispute',
    ];

    if (sensitiveIntents.includes(intent.type)) {
      this.logger.debug('Sensitive intent detected, routing to human', {
        intent: intent.type,
      });
      return false;
    }

    return true;
  }

  private async getAgent(sellerId: string, intent: Intent): Promise<any> {
    const agentKey = `${sellerId}-${intent.type}`;

    if (this.agentPool.has(agentKey)) {
      return this.agentPool.get(agentKey);
    }

    // Fetch seller context
    const sellerContext = await this.sellerContextService.getContext(sellerId);

    // Create appropriate agent based on intent
    let agent: any;

    switch (intent.type) {
      case 'product_inquiry':
      case 'availability_check':
      case 'pricing_inquiry':
        agent = new ProductExpertAgent(sellerId, sellerContext);
        break;

      case 'order_inquiry':
      case 'shipping_question':
        agent = new OrderSupportAgent(sellerId, sellerContext);
        break;

      default:
        agent = new GeneralSupportAgent(sellerId, sellerContext);
    }

    // Cache agent (with TTL management)
    this.agentPool.set(agentKey, agent);

    // Cleanup old agents after 30 minutes
    setTimeout(() => {
      this.agentPool.delete(agentKey);
    }, 30 * 60 * 1000);

    return agent;
  }

  private validateResponse(result: any, context: any): {
    confidence: number;
    shouldRespond: boolean;
    reason?: string;
  } {
    let confidence = result.confidence || 0.8;

    // Check for uncertainty phrases
    const uncertaintyPhrases = [
      "i'm not sure",
      "i don't know",
      "might be",
      "possibly",
      "unclear",
      "i think",
      "maybe",
    ];

    const responseText = result.content?.toLowerCase() || '';
    const hasUncertainty = uncertaintyPhrases.some((phrase) =>
      responseText.includes(phrase),
    );

    if (hasUncertainty) {
      confidence *= 0.6;
    }

    // Boost confidence if tools were used successfully
    if (result.toolsUsed && result.toolsUsed.length > 0) {
      confidence = Math.min(confidence + 0.1, 1.0);
    }

    // Check response length (too short or too long might indicate issues)
    if (responseText.length < 20 || responseText.length > 2000) {
      confidence *= 0.8;
    }

    return {
      confidence,
      shouldRespond: confidence >= 0.85,
      reason: confidence < 0.85 ? 'low_confidence' : undefined,
    };
  }

  private async sendAIResponse(conversationId: string, result: any) {
    // Publish message.create event
    this.eventEmitter.emit('ai.response.send', {
      conversationId,
      content: result.content,
      metadata: {
        agentType: result.agentType,
        toolsUsed: result.toolsUsed,
        confidence: result.confidence,
      },
    });
  }

  private async createDraftForHumanReview(conversationId: string, result: any) {
    // Store draft in Redis for agent to review
    await this.redis.setex(
      `draft:${conversationId}`,
      3600, // 1 hour
      JSON.stringify({
        content: result.content,
        confidence: result.confidence,
        createdAt: new Date(),
      }),
    );

    // Notify agent
    this.eventEmitter.emit('draft.created', {
      conversationId,
      draft: result.content,
    });
  }

  private async routeToHuman(conversationId: string, context: any) {
    this.eventEmitter.emit('conversation.route_to_human', {
      conversationId,
      sellerId: context.seller.id,
    });
  }

  private isBusinessHours(seller: any): boolean {
    const now = new Date();
    const hours = now.getHours();
    const day = now.getDay();

    const businessHours = seller.chatSettings?.businessHours || {
      start: 9,
      end: 18,
      days: [1, 2, 3, 4, 5], // Mon-Fri
    };

    return (
      businessHours.days.includes(day) &&
      hours >= businessHours.start &&
      hours < businessHours.end
    );
  }
}
```

### 6.2 Product Expert Agent

```typescript
// ai-orchestrator/src/agents/product-expert.agent.ts

import Anthropic from '@anthropic-ai/sdk';
import { Logger } from '@nestjs/common';

export class ProductExpertAgent {
  private readonly logger = new Logger(ProductExpertAgent.name);
  private anthropic: Anthropic;

  constructor(
    private readonly sellerId: string,
    private readonly sellerContext: SellerContext,
  ) {
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }

  async handleMessage(
    message: string,
    conversationHistory: Message[],
  ): Promise<AgentResponse> {
    const systemPrompt = this.buildSystemPrompt();
    const messages = this.formatConversationHistory(conversationHistory);
    messages.push({ role: 'user', content: message });

    this.logger.debug('Calling Claude API', {
      sellerId: this.sellerId,
      messageLength: message.length,
      historyLength: conversationHistory.length,
    });

    try {
      const response = await this.anthropic.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4000,
        system: systemPrompt,
        messages: messages,
        tools: this.getTools(),
      });

      // Handle tool calls if any
      let finalContent = '';
      const toolsUsed: string[] = [];

      for (const block of response.content) {
        if (block.type === 'text') {
          finalContent += block.text;
        } else if (block.type === 'tool_use') {
          toolsUsed.push(block.name);
          const toolResult = await this.executeTool(block.name, block.input);

          // Continue conversation with tool result
          const followUp = await this.anthropic.messages.create({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 4000,
            system: systemPrompt,
            messages: [
              ...messages,
              { role: 'assistant', content: response.content },
              {
                role: 'user',
                content: [
                  {
                    type: 'tool_result',
                    tool_use_id: block.id,
                    content: JSON.stringify(toolResult),
                  },
                ],
              },
            ],
            tools: this.getTools(),
          });

          finalContent += followUp.content[0].text;
        }
      }

      const confidence = this.calculateConfidence(finalContent, toolsUsed);

      return {
        content: finalContent,
        confidence,
        intent: 'product_inquiry',
        toolsUsed,
        shouldRespond: confidence >= 0.85,
      };
    } catch (error) {
      this.logger.error('Claude API error', {
        error: error.message,
        sellerId: this.sellerId,
      });
      throw error;
    }
  }

  private buildSystemPrompt(): string {
    const { companyName, products, policies } = this.sellerContext;

    return `You are a product expert for ${companyName}, helping customers find and understand products.

PRODUCT CATALOG OVERVIEW:
${this.formatProductCatalog(products)}

YOUR CAPABILITIES:
1. Answer product questions (features, specifications, compatibility)
2. Check product availability and inventory using tools
3. Recommend products based on customer needs
4. Provide accurate pricing information
5. Compare products when asked

GUIDELINES:
- Be friendly, professional, and concise
- Use the product catalog for accurate information
- When unsure about inventory or pricing, ALWAYS use the provided tools rather than guessing
- If a product is out of stock, proactively suggest similar alternatives
- Always include product names and prices in recommendations
- Format prices clearly with currency symbol
- If you cannot help confidently or the question is complex, say: "Let me connect you with our team for personalized assistance."

IMPORTANT RULES:
- NEVER make up product information
- NEVER promise inventory or pricing without checking tools first
- ALWAYS escalate refund requests, complaints, or disputes to human agents
- Only respond if you're confident (>85%) you can help accurately
- Use tools whenever specific product data is needed

RESPONSE FORMAT:
- Keep responses under 200 words
- Use bullet points for product features
- Include product cards when recommending items
- End with a helpful follow-up question when appropriate

CURRENT SELLER POLICIES:
${JSON.stringify(policies, null, 2)}`;
  }

  private formatProductCatalog(products: Product[]): string {
    const topProducts = products.slice(0, 50);
    const formatted = topProducts
      .map(
        (p) =>
          `- ${p.name} (${p.currency} ${p.price}): ${p.description.substring(0, 100)}`,
      )
      .join('\n');

    if (products.length > 50) {
      return `${formatted}\n\n... and ${products.length - 50} more products (use search tool to find specific items)`;
    }

    return formatted;
  }

  private getTools() {
    return [
      {
        name: 'product_search',
        description: 'Search for products in the seller catalog by keyword or category',
        input_schema: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'Search query (product name, category, features)',
            },
            limit: {
              type: 'number',
              description: 'Maximum number of results (default: 10)',
              default: 10,
            },
          },
          required: ['query'],
        },
      },
      {
        name: 'get_product_details',
        description: 'Get detailed information about a specific product',
        input_schema: {
          type: 'object',
          properties: {
            product_id: {
              type: 'string',
              description: 'Product ID to retrieve',
            },
          },
          required: ['product_id'],
        },
      },
      {
        name: 'check_inventory',
        description: 'Check current inventory level for a specific product',
        input_schema: {
          type: 'object',
          properties: {
            product_id: {
              type: 'string',
              description: 'Product ID to check inventory for',
            },
          },
          required: ['product_id'],
        },
      },
      {
        name: 'get_similar_products',
        description: 'Find similar or alternative products',
        input_schema: {
          type: 'object',
          properties: {
            product_id: {
              type: 'string',
              description: 'Reference product ID',
            },
            limit: {
              type: 'number',
              description: 'Maximum number of results',
              default: 5,
            },
          },
          required: ['product_id'],
        },
      },
    ];
  }

  private async executeTool(toolName: string, input: any): Promise<any> {
    this.logger.debug('Executing tool', {
      toolName,
      input,
      sellerId: this.sellerId,
    });

    switch (toolName) {
      case 'product_search':
        return this.productSearch(input.query, input.limit);

      case 'get_product_details':
        return this.getProductDetails(input.product_id);

      case 'check_inventory':
        return this.checkInventory(input.product_id);

      case 'get_similar_products':
        return this.getSimilarProducts(input.product_id, input.limit);

      default:
        throw new Error(`Unknown tool: ${toolName}`);
    }
  }

  private async productSearch(query: string, limit: number = 10): Promise<any> {
    // Call Integration Service to search products
    const response = await fetch(
      `${process.env.INTEGRATION_SERVICE_URL}/api/products/search`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sellerId: this.sellerId, query, limit }),
      },
    );

    const products = await response.json();

    return {
      results: products.map((p: any) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        currency: p.currency,
        description: p.description,
        inStock: p.inventory > 0,
        inventory: p.inventory,
        imageUrl: p.imageUrl,
      })),
      totalResults: products.length,
    };
  }

  private async getProductDetails(productId: string): Promise<any> {
    const response = await fetch(
      `${process.env.INTEGRATION_SERVICE_URL}/api/products/${productId}`,
    );

    return response.json();
  }

  private async checkInventory(productId: string): Promise<any> {
    const response = await fetch(
      `${process.env.INTEGRATION_SERVICE_URL}/api/products/${productId}/inventory`,
    );

    const inventory = await response.json();

    return {
      productId,
      quantity: inventory.quantity,
      inStock: inventory.quantity > 0,
      warehouseLocations: inventory.locations,
      lastUpdated: inventory.lastUpdated,
    };
  }

  private async getSimilarProducts(productId: string, limit: number = 5): Promise<any> {
    const response = await fetch(
      `${process.env.INTEGRATION_SERVICE_URL}/api/products/${productId}/similar?limit=${limit}`,
    );

    return response.json();
  }

  private formatConversationHistory(messages: Message[]): Array<{
    role: string;
    content: string;
  }> {
    // Take last 10 messages for context
    return messages.slice(-10).map((msg) => ({
      role: msg.senderType === 'customer' ? 'user' : 'assistant',
      content: msg.content,
    }));
  }

  private calculateConfidence(content: string, toolsUsed: string[]): number {
    let confidence = 0.8;

    const uncertaintyPhrases = [
      "i'm not sure",
      "i don't know",
      "might be",
      "possibly",
      "unclear",
      "i think",
      "maybe",
    ];

    const lowerContent = content.toLowerCase();
    const hasUncertainty = uncertaintyPhrases.some((phrase) =>
      lowerContent.includes(phrase),
    );

    if (hasUncertainty) {
      confidence *= 0.6;
    }

    // Boost confidence if tools were used
    if (toolsUsed.length > 0) {
      confidence = Math.min(confidence + 0.15, 1.0);
    }

    // Check for escalation phrases
    const escalationPhrases = ['connect you with', 'transfer you to', 'speak with our team'];
    const hasEscalation = escalationPhrases.some((phrase) =>
      lowerContent.includes(phrase),
    );

    if (hasEscalation) {
      confidence = 0.5; // Low confidence means it will escalate
    }

    return parseFloat(confidence.toFixed(2));
  }
}
```

### 6.3 Intent Classifier

```typescript
// ai-orchestrator/src/classifiers/intent.classifier.ts

import { Injectable } from '@nestjs/common';
import Anthropic from '@anthropic-ai/sdk';

interface Intent {
  type: string;
  confidence: number;
  subtype?: string;
}

@Injectable()
export class IntentClassifier {
  private anthropic: Anthropic;

  constructor() {
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }

  async classify(message: string): Promise<Intent> {
    // Quick pattern-based classification for common intents
    const quickIntent = this.quickClassify(message);
    if (quickIntent.confidence >= 0.9) {
      return quickIntent;
    }

    // Use Claude for complex intent classification
    const response = await this.anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 200,
      messages: [
        {
          role: 'user',
          content: `Classify the intent of this customer message. Return ONLY a JSON object with "type" and "confidence" (0-1).

Possible intent types:
- product_inquiry: Questions about products, features, specs
- availability_check: Check if product is in stock
- pricing_inquiry: Questions about price or cost
- order_inquiry: Questions about existing orders
- shipping_question: Delivery or shipping questions
- refund_request: Request for refund or return
- complaint: Complaint or negative feedback
- general_inquiry: General questions
- greeting: Just saying hello
- other: Doesn't fit other categories

Customer message: "${message}"

Return JSON only, no explanation.`,
        },
      ],
    });

    const content = response.content[0].text;
    const result = JSON.parse(content);

    return {
      type: result.type,
      confidence: result.confidence,
    };
  }

  private quickClassify(message: string): Intent {
    const lowerMessage = message.toLowerCase();

    // Pattern matching for high-confidence intents
    if (lowerMessage.match(/\b(hello|hi|hey|good morning|good afternoon)\b/)) {
      return { type: 'greeting', confidence: 0.95 };
    }

    if (lowerMessage.match(/\b(refund|return|money back|cancel order)\b/)) {
      return { type: 'refund_request', confidence: 0.9 };
    }

    if (
      lowerMessage.match(
        /\b(price|cost|how much|expensive|cheap|dollar|payment)\b/,
      )
    ) {
      return { type: 'pricing_inquiry', confidence: 0.85 };
    }

    if (
      lowerMessage.match(
        /\b(stock|available|availability|in stock|sold out)\b/,
      )
    ) {
      return { type: 'availability_check', confidence: 0.85 };
    }

    if (
      lowerMessage.match(
        /\b(order|tracking|shipment|delivery|when will|shipped)\b/,
      )
    ) {
      return { type: 'order_inquiry', confidence: 0.8 };
    }

    // Default to low confidence for AI to classify
    return { type: 'general_inquiry', confidence: 0.5 };
  }
}
```

---

## 7. Real-time Communication

### 7.1 Socket.io Event Schema

```typescript
// Event types and their payloads

// Client to Server
interface ClientToServerEvents {
  'join:conversation': (data: { conversationId: string }) => void;
  'leave:conversation': (data: { conversationId: string }) => void;
  'typing:start': (data: { conversationId: string; userName: string }) => void;
  'typing:stop': (data: { conversationId: string }) => void;
  'message:send': (data: { conversationId: string; content: string; metadata?: any }) => void;
  'message:read': (data: { messageId: string }) => void;
}

// Server to Client
interface ServerToClientEvents {
  'message:new': (data: { conversationId: string; message: Message }) => void;
  'message:delivered': (data: { messageId: string }) => void;
  'message:read': (data: { messageId: string }) => void;
  'typing:start': (data: { conversationId: string; userId: string; userName: string }) => void;
  'typing:stop': (data: { conversationId: string; userId: string }) => void;
  'conversation:updated': (data: { conversationId: string; updates: any }) => void;
  'conversation:assigned': (data: { conversationId: string; agentId: string }) => void;
  'user:status': (data: { userId: string; status: 'online' | 'offline' | 'away' }) => void;
  'notification': (data: Notification) => void;
  error: (data: { message: string; code: string }) => void;
}
```

### 7.2 Redis Adapter for Horizontal Scaling

```typescript
// realtime-service/src/main.ts

import { NestFactory } from '@nestjs/core';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';
import { AppModule } from './app.module';

class RedisIoAdapter extends IoAdapter {
  private adapterConstructor: ReturnType<typeof createAdapter>;

  async connectToRedis(): Promise<void> {
    const pubClient = createClient({ url: process.env.REDIS_URL });
    const subClient = pubClient.duplicate();

    await Promise.all([pubClient.connect(), subClient.connect()]);

    this.adapterConstructor = createAdapter(pubClient, subClient);
  }

  createIOServer(port: number, options?: any): any {
    const server = super.createIOServer(port, options);
    server.adapter(this.adapterConstructor);
    return server;
  }
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const redisIoAdapter = new RedisIoAdapter(app);
  await redisIoAdapter.connectToRedis();

  app.useWebSocketAdapter(redisIoAdapter);

  await app.listen(3003);
}
bootstrap();
```

---

## 8. API Specifications

### 8.1 REST API Endpoints

#### Conversations

```
POST   /api/v1/conversations
GET    /api/v1/conversations
GET    /api/v1/conversations/:id
PATCH  /api/v1/conversations/:id
DELETE /api/v1/conversations/:id
POST   /api/v1/conversations/:id/assign
POST   /api/v1/conversations/:id/close
```

#### Messages

```
POST   /api/v1/conversations/:conversationId/messages
GET    /api/v1/conversations/:conversationId/messages
GET    /api/v1/messages/:id
PATCH  /api/v1/messages/:id
DELETE /api/v1/messages/:id
POST   /api/v1/messages/:id/read
```

#### Sellers

```
GET    /api/v1/sellers
GET    /api/v1/sellers/:id
PATCH  /api/v1/sellers/:id
GET    /api/v1/sellers/:id/agents
```

#### Analytics

```
GET    /api/v1/analytics/dashboard
GET    /api/v1/analytics/conversations
GET    /api/v1/analytics/ai-performance
GET    /api/v1/analytics/seller/:sellerId
```

### 8.2 API Response Formats

```typescript
// Success Response
{
  "success": true,
  "data": { ... },
  "meta": {
    "timestamp": "2025-10-04T10:30:00Z",
    "requestId": "req_abc123"
  }
}

// Error Response
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input provided",
    "details": [
      {
        "field": "sellerId",
        "message": "Seller ID is required"
      }
    ]
  },
  "meta": {
    "timestamp": "2025-10-04T10:30:00Z",
    "requestId": "req_abc123"
  }
}

// Paginated Response
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "total": 342,
    "limit": 50,
    "cursor": "conv_xyz789",
    "hasMore": true
  }
}
```

---

## 9. Security Implementation

### 9.1 Authentication Flow

```typescript
// JWT Authentication Strategy

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
    });
  }

  async validate(payload: any) {
    return {
      id: payload.sub,
      email: payload.email,
      type: payload.type, // customer, agent, admin
      sellerId: payload.sellerId,
    };
  }
}
```

### 9.2 Rate Limiting

```typescript
// Rate Limiting Guard

import { Injectable, ExecutionContext, TooManyRequestsException } from '@nestjs/common';
import { Throttler, ThrottlerGuard } from '@nestjs/throttler';
import { RedisService } from '@/common/redis/redis.service';

@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  constructor(private readonly redis: RedisService) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user?.id || request.ip;

    const key = `rate_limit:${userId}`;
    const current = await this.redis.incr(key);

    if (current === 1) {
      await this.redis.expire(key, 60); // 60 second window
    }

    if (current > 100) { // 100 requests per minute
      throw new TooManyRequestsException('Rate limit exceeded');
    }

    return true;
  }
}
```

### 9.3 Input Sanitization

```typescript
// Content Sanitization

import DOMPurify from 'isomorphic-dompurify';

export function sanitizeMessage(content: string): string {
  return DOMPurify.sanitize(content, {
    ALLOWED_TAGS: ['b', 'i', 'u', 'br', 'a'],
    ALLOWED_ATTR: ['href', 'target'],
  });
}

// SQL Injection Prevention - Handled by Prisma ORM
// XSS Prevention - Sanitize all user input
// CSRF Protection - Use CSRF tokens for state-changing operations
```

---

## 10. Testing Strategy

### 10.1 Unit Tests

```typescript
// Example: Conversation Service Unit Test

describe('ConversationsService', () => {
  let service: ConversationsService;
  let prisma: PrismaService;
  let redis: RedisService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ConversationsService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: RedisService, useValue: mockRedisService },
        { provide: EventEmitter2, useValue: mockEventEmitter },
      ],
    }).compile();

    service = module.get<ConversationsService>(ConversationsService);
    prisma = module.get<PrismaService>(PrismaService);
    redis = module.get<RedisService>(RedisService);
  });

  describe('create', () => {
    it('should create a new conversation', async () => {
      const dto = {
        sellerId: 'seller-123',
        customerId: 'customer-456',
        channel: 'web',
      };

      mockPrismaService.conversation.create.mockResolvedValue({
        id: 'conv-789',
        ...dto,
        status: 'open',
      });

      const result = await service.create(dto, 'customer-456');

      expect(result.id).toBe('conv-789');
      expect(result.status).toBe('open');
      expect(mockPrismaService.conversation.create).toHaveBeenCalled();
    });

    it('should return existing active conversation if exists', async () => {
      mockPrismaService.conversation.findFirst.mockResolvedValue({
        id: 'existing-conv',
        status: 'open',
      });

      const result = await service.create({ ... }, 'customer-456');

      expect(result.id).toBe('existing-conv');
      expect(mockPrismaService.conversation.create).not.toHaveBeenCalled();
    });
  });
});
```

### 10.2 Integration Tests

```typescript
// Example: AI Orchestrator Integration Test

describe('AI Orchestrator Integration', () => {
  let orchestrator: AIOrchestrator;

  beforeAll(async () => {
    // Setup test environment
  });

  it('should route product inquiry to Product Expert Agent', async () => {
    const message = 'Do you have the POPUP headset in blue?';
    const context = {
      conversationId: 'conv-123',
      sellerId: 'seller-456',
      seller: { ... },
      history: [],
    };

    const result = await orchestrator.processMessage(
      context.conversationId,
      message,
      context,
    );

    expect(result.intent).toBe('product_inquiry');
    expect(result.shouldRespond).toBe(true);
    expect(result.confidence).toBeGreaterThan(0.8);
  });

  it('should escalate refund requests to human', async () => {
    const message = 'I want a refund for my order';
    // ... test implementation
  });
});
```

### 10.3 E2E Tests

```typescript
// Example: Complete conversation flow E2E test

describe('Customer Chat E2E', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('should handle complete customer inquiry flow', async () => {
    // 1. Create conversation
    const { body: conversation } = await request(app.getHttpServer())
      .post('/api/v1/conversations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        sellerId: testSeller.id,
        channel: 'web',
      })
      .expect(201);

    expect(conversation.id).toBeDefined();

    // 2. Customer sends message
    const { body: message } = await request(app.getHttpServer())
      .post(`/api/v1/conversations/${conversation.id}/messages`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        content: 'Is the POPUP gaming headset in stock?',
      })
      .expect(201);

    // 3. Wait for AI response
    await new Promise(resolve => setTimeout(resolve, 3000));

    // 4. Fetch messages
    const { body: messagesResponse } = await request(app.getHttpServer())
      .get(`/api/v1/conversations/${conversation.id}/messages`)
      .set('Authorization', `Bearer ${customerToken}`)
      .expect(200);

    const aiMessage = messagesResponse.data.find(m => m.isAiGenerated);
    expect(aiMessage).toBeDefined();
    expect(aiMessage.content).toContain('POPUP');

    // 5. Verify analytics
    const { body: analytics } = await request(app.getHttpServer())
      .get(`/api/v1/analytics/conversations/${conversation.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(analytics.aiHandled).toBe(true);
  });
});
```

---

## 11. Deployment Architecture

### 11.1 Kubernetes Deployment

```yaml
# kubernetes/deployments/chat-service.yaml

apiVersion: apps/v1
kind: Deployment
metadata:
  name: chat-service
  namespace: seller-chat
spec:
  replicas: 3
  selector:
    matchLabels:
      app: chat-service
  template:
    metadata:
      labels:
        app: chat-service
    spec:
      containers:
      - name: chat-service
        image: registry.company.com/chat-service:latest
        ports:
        - containerPort: 3001
        env:
        - name: NODE_ENV
          value: "production"
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: database-secrets
              key: url
        - name: REDIS_URL
          valueFrom:
            secretKeyRef:
              name: redis-secrets
              key: url
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "1Gi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3001
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3001
          initialDelaySeconds: 10
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: chat-service
  namespace: seller-chat
spec:
  selector:
    app: chat-service
  ports:
  - protocol: TCP
    port: 80
    targetPort: 3001
  type: ClusterIP
```

### 11.2 Horizontal Pod Autoscaler

```yaml
# kubernetes/hpa/chat-service-hpa.yaml

apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: chat-service-hpa
  namespace: seller-chat
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: chat-service
  minReplicas: 3
  maxReplicas: 20
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
```

### 11.3 CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml

name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm test

      - name: Run E2E tests
        run: npm run test:e2e

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Build Docker image
        run: docker build -t chat-service:${{ github.sha }} .

      - name: Push to registry
        run: |
          docker tag chat-service:${{ github.sha }} registry.company.com/chat-service:${{ github.sha }}
          docker push registry.company.com/chat-service:${{ github.sha }}

  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Kubernetes
        run: |
          kubectl set image deployment/chat-service \
            chat-service=registry.company.com/chat-service:${{ github.sha }} \
            -n seller-chat
```

---

## 12. Monitoring & Observability

### 12.1 Logging Strategy

```typescript
// Structured logging with Winston

import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';

export const loggerConfig = WinstonModule.createLogger({
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),
      ),
    }),
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),
      ),
    }),
  ],
});

// Usage in services
this.logger.log('Message processed', {
  conversationId,
  messageId,
  duration: Date.now() - startTime,
  aiHandled: true,
});
```

### 12.2 Metrics Collection

```typescript
// Prometheus metrics

import { Counter, Histogram, Gauge } from 'prom-client';

export const metrics = {
  messagesTotal: new Counter({
    name: 'chat_messages_total',
    help: 'Total number of messages',
    labelNames: ['sender_type', 'content_type', 'seller_id'],
  }),

  aiResponseTime: new Histogram({
    name: 'ai_response_duration_seconds',
    help: 'AI response generation time',
    labelNames: ['agent_type', 'intent'],
    buckets: [0.1, 0.5, 1, 2, 5, 10],
  }),

  activeConversations: new Gauge({
    name: 'chat_active_conversations',
    help: 'Number of active conversations',
    labelNames: ['seller_id', 'status'],
  }),

  aiConfidence: new Histogram({
    name: 'ai_confidence_score',
    help: 'AI confidence scores',
    labelNames: ['agent_type'],
    buckets: [0.5, 0.6, 0.7, 0.8, 0.85, 0.9, 0.95, 1.0],
  }),
};

// Usage
metrics.messagesTotal.inc({ sender_type: 'customer', content_type: 'text' });
```

### 12.3 Health Checks

```typescript
// Health check endpoint

@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Get()
  async check() {
    const checks = await Promise.all([
      this.checkDatabase(),
      this.checkRedis(),
      this.checkAnthropicAPI(),
    ]);

    const isHealthy = checks.every(c => c.healthy);

    return {
      status: isHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      checks,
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

  private async checkAnthropicAPI() {
    try {
      // Simple API check
      return { name: 'anthropic', healthy: true };
    } catch (error) {
      return { name: 'anthropic', healthy: false, error: error.message };
    }
  }
}
```

---

## 13. Development Phases

### Phase 1: Foundation (Weeks 1-4)

**Goal**: Set up core infrastructure and basic chat functionality

**Tasks**:
1. Initialize monorepo structure
2. Set up PostgreSQL with Prisma
3. Implement Chat Service (conversations, messages)
4. Build basic Customer Chat Widget (UI)
5. Implement Real-time Service (Socket.io)
6. Set up Redis for caching
7. Create authentication system
8. Deploy to development environment

**Deliverables**:
- Customers can create conversations with sellers
- Customers can send and receive messages in real-time
- Basic seller dashboard shows active conversations
- All services deployed and running

**Success Criteria**:
- API response time <200ms
- WebSocket connections stable
- Unit test coverage >70%

---

### Phase 2: AI Integration (Weeks 5-8)

**Goal**: Integrate Claude AI agents for automated responses

**Tasks**:
1. Build AI Orchestrator Service
2. Implement Intent Classifier
3. Create Product Expert Agent
4. Create Order Support Agent
5. Implement tool calling for product/inventory APIs
6. Build Integration Service for external APIs
7. Create AI interaction logging
8. Implement confidence scoring and escalation logic

**Deliverables**:
- AI agents can handle product inquiries
- AI agents can check inventory and pricing
- Low-confidence conversations escalate to humans
- AI interaction metrics tracked

**Success Criteria**:
- 40%+ of conversations handled by AI
- AI confidence accuracy >85%
- No false positive auto-responses

---

### Phase 3: Seller Dashboard & Features (Weeks 9-12)

**Goal**: Complete seller-facing features

**Tasks**:
1. Build Seller Dashboard (based on mockup)
2. Implement agent assignment logic
3. Create quick replies and templates
4. Build product card sending
5. Implement file attachment handling
6. Create conversation filters and search
7. Build notification system
8. Implement analytics dashboard (basic)

**Deliverables**:
- Sellers can manage multiple conversations
- Agents can send quick replies and product cards
- Conversation routing and assignment works
- Sellers receive notifications for new conversations

**Success Criteria**:
- Sellers can handle 5+ concurrent conversations
- Average response time <2 minutes
- Agent satisfaction >4.0/5.0

---

### Phase 4: Admin Panel & Analytics (Weeks 13-16)

**Goal**: Build admin tools and comprehensive analytics

**Tasks**:
1. Build Admin Dashboard (based on mockup)
2. Implement real-time metrics
3. Create detailed analytics reports
4. Build AI performance monitoring
5. Implement seller onboarding flow
6. Create system alerts and monitoring
7. Build conversation export functionality
8. Implement moderation tools

**Deliverables**:
- Admin can monitor system health
- Real-time KPIs visible on dashboard
- AI performance tracked and reported
- Sellers can be onboarded via admin panel

**Success Criteria**:
- Dashboard loads in <3 seconds
- Metrics update in real-time
- Admin can identify performance issues quickly

---

### Phase 5: Scale & Optimize (Weeks 17-20)

**Goal**: Optimize for production scale

**Tasks**:
1. Implement database partitioning
2. Set up read replicas
3. Optimize Redis caching strategy
4. Implement Kafka for event streaming
5. Add Elasticsearch for search
6. Performance testing and optimization
7. Security audit and hardening
8. Load testing (10,000+ concurrent users)

**Deliverables**:
- System handles 10,000+ concurrent conversations
- Database queries optimized
- Search performance excellent
- Security vulnerabilities addressed

**Success Criteria**:
- 99.95% uptime
- P95 API response time <200ms
- Handle 1M+ messages/day

---

### Phase 6: Production Launch (Weeks 21-24)

**Goal**: Launch to production with monitoring

**Tasks**:
1. Final security review
2. Production deployment
3. Monitoring and alerting setup
4. Documentation completion
5. Team training
6. Gradual rollout (10% → 50% → 100%)
7. Performance monitoring
8. Bug fixes and optimization

**Deliverables**:
- System live in production
- Comprehensive documentation
- Team trained
- Monitoring and alerts configured

**Success Criteria**:
- AI automation rate ≥60%
- Customer satisfaction ≥4.5/5.0
- Zero critical bugs
- 99.95% uptime

---

## Appendix A: Environment Variables

```bash
# Application
NODE_ENV=production
PORT=3001
API_VERSION=v1

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/seller_chat
DATABASE_REPLICA_1_URL=postgresql://user:password@replica1:5432/seller_chat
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
MAX_FILE_SIZE=10485760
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

## Appendix B: Key Dependencies

```json
{
  "dependencies": {
    "@nestjs/common": "^10.0.0",
    "@nestjs/core": "^10.0.0",
    "@nestjs/platform-express": "^10.0.0",
    "@nestjs/websockets": "^10.0.0",
    "@nestjs/platform-socket.io": "^10.0.0",
    "@nestjs/event-emitter": "^2.0.0",
    "@prisma/client": "^5.0.0",
    "@anthropic-ai/sdk": "^0.32.0",
    "socket.io": "^4.7.0",
    "socket.io-client": "^4.7.0",
    "@socket.io/redis-adapter": "^8.0.0",
    "redis": "^4.6.0",
    "kafkajs": "^2.2.0",
    "next": "^14.0.0",
    "react": "^18.0.0",
    "zustand": "^4.5.0",
    "tailwindcss": "^3.4.0",
    "class-validator": "^0.14.0",
    "class-transformer": "^0.5.1",
    "zod": "^3.22.0",
    "winston": "^3.11.0",
    "prom-client": "^15.1.0"
  }
}
```

---

**End of Implementation Specification**

*This document will be updated as the implementation progresses and requirements evolve.*