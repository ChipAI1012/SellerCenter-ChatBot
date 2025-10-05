# System Architecture

Complete architecture documentation for the Seller Center Chat System.

## System Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           FRONTEND LAYER                                 │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐             │
│  │   Customer   │    │    Seller    │    │    Admin     │             │
│  │    Widget    │    │  Dashboard   │    │    Panel     │             │
│  │   (Next.js)  │    │   (Next.js)  │    │   (Next.js)  │             │
│  │  Port: 3000  │    │  Port: 3100  │    │  Port: 3200  │             │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘             │
│         │                   │                   │                       │
└─────────┼───────────────────┼───────────────────┼───────────────────────┘
          │                   │                   │
          │                   │                   │
┌─────────┼───────────────────┼───────────────────┼───────────────────────┐
│         │           API GATEWAY / LOAD BALANCER │                       │
│         ▼                   ▼                   ▼                       │
├─────────────────────────────────────────────────────────────────────────┤
│                        BACKEND SERVICES LAYER                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌─────────────────┐  ┌──────────────────┐  ┌────────────────────┐   │
│  │  Chat Service   │  │  Real-time Svc   │  │ Integration Svc    │   │
│  │   (NestJS)      │  │   (Socket.io)    │  │    (NestJS)        │   │
│  │  Port: 3001     │◄─┤   Port: 3003     │  │   Port: 3005       │   │
│  │                 │  │                  │  │                    │   │
│  │ ┌────────────┐  │  │  ┌────────────┐ │  │ ┌────────────────┐ │   │
│  │ │Conversations│  │  │  │ WebSocket  │ │  │ │ Product API    │ │   │
│  │ │Messages     │  │  │  │ Events     │ │  │ │ Order API      │ │   │
│  │ │Statistics   │  │  │  │ Presence   │ │  │ │ Seller API     │ │   │
│  │ └────────────┘  │  │  └────────────┘ │  │ └────────────────┘ │   │
│  └────────┬────────┘  └────────┬─────────┘  └──────────┬─────────┘   │
│           │                    │                       │              │
│           │                    │                       │              │
│  ┌────────▼────────────────────▼────────────┐          │              │
│  │       AI Orchestrator Service            │          │              │
│  │         (Python/FastAPI)                 │          │              │
│  │          Port: 3004                      │          │              │
│  │                                          │          │              │
│  │  ┌─────────────────────────────────┐    │          │              │
│  │  │  Product Expert Agent           │    │          │              │
│  │  │  Order Support Agent            │    │          │              │
│  │  │  Returns & Refunds Agent        │    │◄─────────┘              │
│  │  │  General Support Agent          │    │                         │
│  │  │                                 │    │                         │
│  │  │  • Intent Classification        │    │                         │
│  │  │  • Confidence Scoring           │    │                         │
│  │  │  • Claude API Integration       │    │                         │
│  │  └─────────────────────────────────┘    │                         │
│  └───────────────────────────────────────────┘                         │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                          DATA LAYER                                      │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌────────────┐  ┌────────────┐  ┌─────────────┐  ┌─────────────────┐ │
│  │ PostgreSQL │  │   Redis    │  │    Kafka    │  │ Elasticsearch   │ │
│  │  (Primary  │  │  (Cache &  │  │  (Message   │  │   (Search &     │ │
│  │  Database) │  │   Pub/Sub) │  │   Queue)    │  │   Analytics)    │ │
│  │            │  │            │  │             │  │                 │ │
│  │ Port: 5432 │  │ Port: 6379 │  │ Port: 9092  │  │  Port: 9200     │ │
│  └────────────┘  └────────────┘  └─────────────┘  └─────────────────┘ │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │           Azure Blob Storage (File Attachments)                   │  │
│  │                     Port: 10000-10002                             │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     EXTERNAL SERVICES                                    │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────┐  ┌──────────────┐ │
│  │   Claude    │  │   Seller     │  │   Product   │  │    Order     │ │
│  │  Sonnet 4   │  │  Management  │  │   Catalog   │  │  Management  │ │
│  │    (AI)     │  │     API      │  │     API     │  │     API      │ │
│  └─────────────┘  └──────────────┘  └─────────────┘  └──────────────┘ │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Component Details

### 1. Frontend Applications

#### Customer Widget (Port 3000)
- **Purpose**: Customer-facing chat interface
- **Technology**: Next.js 14 + React + Tailwind CSS
- **Features**:
  - Real-time messaging
  - AI-powered responses
  - Floating widget design
  - Message history
  - Typing indicators

#### Seller Dashboard (Port 3100)
- **Purpose**: Agent interface for managing customer conversations
- **Technology**: Next.js 14 + React + Tailwind CSS
- **Features**:
  - Conversation list with filters
  - Real-time chat interface
  - Customer information panel
  - Quick reply templates
  - Status management

#### Admin Panel (Port 3200)
- **Purpose**: System administration and monitoring
- **Technology**: Next.js 14 + React + Tailwind CSS
- **Features**:
  - System metrics dashboard
  - Seller management
  - Agent management
  - Analytics visualization

### 2. Backend Services

#### Chat Service (Port 3001)
- **Technology**: NestJS + TypeScript
- **Database**: PostgreSQL (via Prisma ORM)
- **Responsibilities**:
  - Conversation CRUD operations
  - Message persistence
  - User management
  - Statistics aggregation
- **API Endpoints**: 11 REST endpoints
- **Documentation**: Swagger at `/api/docs`

#### Real-time Service (Port 3003)
- **Technology**: Socket.io + Node.js
- **Dependencies**: Redis (for pub/sub and scaling)
- **Responsibilities**:
  - WebSocket connection management
  - Real-time event broadcasting
  - Presence tracking
  - Typing indicators
- **Events**: 8 WebSocket events
- **Scaling**: Redis adapter for horizontal scaling

#### AI Orchestrator (Port 3004)
- **Technology**: Python + FastAPI
- **AI Model**: Claude Sonnet 4 (via Anthropic API)
- **Responsibilities**:
  - Intent classification
  - Message processing
  - Confidence scoring
  - Agent routing
  - Response generation
- **Agents**:
  - Product Expert Agent
  - Order Support Agent
  - Returns & Refunds Agent
  - General Support Agent

#### Integration Service (Port 3005)
- **Technology**: NestJS + TypeScript
- **Responsibilities**:
  - Product catalog integration
  - Order management integration
  - Seller information integration
- **Mock APIs**: 14 endpoints for development

### 3. Data Layer

#### PostgreSQL (Port 5432)
- **Version**: 15+
- **Schema**: 6 tables
  - sellers
  - seller_agents
  - customers
  - conversations
  - messages (partitioned by month)
  - ai_interactions
- **Indexes**: 12 performance indexes
- **Backup**: Daily automated backups

#### Redis (Port 6379)
- **Version**: 7+
- **Usage**:
  - Session caching
  - WebSocket pub/sub
  - Rate limiting
  - Presence tracking
- **Persistence**: AOF enabled

#### Apache Kafka (Port 9092)
- **Usage**:
  - Event streaming
  - Service-to-service messaging
  - Audit logging
- **Topics**:
  - conversation.events
  - message.events
  - ai.events

#### Elasticsearch (Port 9200)
- **Version**: 8+
- **Usage**:
  - Message search
  - Analytics aggregation
  - Log collection

#### Azure Blob Storage (Port 10000-10002)
- **Usage**:
  - File attachments
  - Message archives
  - Backup storage

---

## Data Flow Diagrams

### Customer Message Flow

```
Customer Widget
       │
       │ 1. Send Message (REST API)
       ▼
  Chat Service
       │
       ├─► 2. Save to PostgreSQL
       │
       ├─► 3. Publish to WebSocket
       │         │
       │         ▼
       │   Real-time Service
       │         │
       │         ├─► 4a. Broadcast to Customer
       │         └─► 4b. Broadcast to Agent
       │
       └─► 5. Queue for AI Processing
                 │
                 ▼
           AI Orchestrator
                 │
                 ├─► 6a. Classify Intent
                 ├─► 6b. Check Confidence
                 └─► 6c. Route to Agent
                       │
                       ├─► High Confidence (>0.85)
                       │   └─► Auto-respond
                       │
                       ├─► Medium Confidence (0.70-0.84)
                       │   └─► Draft for human review
                       │
                       └─► Low Confidence (<0.70)
                           └─► Escalate to human
```

### Real-time Event Flow

```
Agent sends message
       │
       ▼
Chat Service saves to DB
       │
       └─► Publish "message:new" event
              │
              ▼
         Redis Pub/Sub
              │
              ├─► Real-time Service Instance 1
              │         │
              │         └─► Broadcast to connected clients
              │
              ├─► Real-time Service Instance 2
              │         │
              │         └─► Broadcast to connected clients
              │
              └─► Real-time Service Instance N
                        │
                        └─► Broadcast to connected clients
```

---

## Security Architecture

### Authentication & Authorization

```
Frontend
   │
   │ JWT Token in Header
   │
   ▼
API Gateway
   │
   │ Validate JWT
   │
   ▼
Backend Service
   │
   │ Check Permissions
   │
   ▼
Database
```

### Data Encryption

- **In Transit**: TLS 1.3 for all connections
- **At Rest**: Database encryption enabled
- **Secrets**: Azure Key Vault or Kubernetes Secrets
- **JWT**: RS256 algorithm

### Network Security

- **Firewall**: Azure NSG rules
- **DDoS Protection**: Azure DDoS Protection
- **Rate Limiting**: Redis-based rate limiter
- **CORS**: Strict origin validation

---

## Scalability Strategy

### Horizontal Scaling

| Service | Min Replicas | Max Replicas | Scale Trigger |
|---------|--------------|--------------|---------------|
| Chat Service | 3 | 10 | CPU > 70% |
| Real-time Service | 3 | 15 | WebSocket connections > 5000 |
| AI Orchestrator | 2 | 8 | Queue depth > 100 |
| Integration Service | 2 | 6 | CPU > 70% |

### Database Scaling

- **Read Replicas**: 2 replicas for read-heavy queries
- **Connection Pooling**: PgBouncer (max 100 connections)
- **Partitioning**: Messages table partitioned by month
- **Caching**: Redis for frequently accessed data

### WebSocket Scaling

- **Redis Adapter**: Enables multi-instance Socket.io
- **Sticky Sessions**: Load balancer configuration
- **Connection Limits**: 10,000 per instance

---

## Monitoring & Observability

### Metrics

- **Application Metrics**: Prometheus + Grafana
- **Infrastructure Metrics**: Azure Monitor
- **Custom Metrics**:
  - Message processing time
  - AI response time
  - WebSocket connection count
  - Database query performance

### Logging

- **Centralized Logging**: Elasticsearch + Kibana
- **Log Levels**: DEBUG, INFO, WARN, ERROR
- **Structured Logs**: JSON format

### Tracing

- **Distributed Tracing**: OpenTelemetry
- **APM**: Azure Application Insights

### Alerts

- **Critical Alerts**:
  - Service down
  - Error rate > 1%
  - Response time > 2s
  - Database connection pool exhausted

---

## Disaster Recovery

### Backup Strategy

- **Database**: Daily full backup, hourly incremental
- **Redis**: Persistence enabled (AOF)
- **Configuration**: Git-based configuration management

### Recovery Procedures

- **RTO**: 1 hour
- **RPO**: 15 minutes
- **Failover**: Automated to secondary region

---

## Technology Stack Summary

| Layer | Technology | Version |
|-------|------------|---------|
| Frontend Framework | Next.js | 14.2+ |
| Backend Framework | NestJS | 10+ |
| AI Framework | FastAPI | 0.104+ |
| Database | PostgreSQL | 15+ |
| Cache | Redis | 7+ |
| Message Queue | Kafka | 3.5+ |
| Search | Elasticsearch | 8+ |
| ORM | Prisma | 5+ |
| WebSocket | Socket.io | 4.7+ |
| AI Model | Claude Sonnet 4 | Latest |
| Container | Docker | 24+ |
| Orchestration | Kubernetes | 1.28+ |
| Cloud Platform | Azure | Latest |

---

## Design Principles

1. **Microservices**: Independent, loosely coupled services
2. **Event-Driven**: Asynchronous communication via events
3. **API-First**: Well-defined REST and WebSocket APIs
4. **Database per Service**: Each service owns its data
5. **Stateless Services**: Horizontal scaling enabled
6. **Idempotency**: Safe retry of operations
7. **Circuit Breakers**: Fault tolerance
8. **Rate Limiting**: Protection against abuse
9. **Caching**: Performance optimization
10. **Monitoring**: Comprehensive observability

---

**Last Updated**: 2025-10-04
**Version**: 1.0.0
**Architecture Review**: Quarterly
