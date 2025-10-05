# Enterprise Seller Center Chat System - Implementation Specification

**Version:** 2.0
**Date:** 2025-10-04
**Status:** Draft
**Cloud Platform:** Microsoft Azure

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [System Architecture](#2-system-architecture)
3. [Frontend Implementation](#3-frontend-implementation)
4. [Backend Services Implementation](#4-backend-services-implementation)
5. [Python Services Implementation](#5-python-services-implementation)
6. [Database Implementation](#6-database-implementation)
7. [AI Integration (Claude Agent SDK)](#7-ai-integration-claude-agent-sdk)
8. [Real-time Communication](#8-real-time-communication)
9. [Azure Integration](#9-azure-integration)
10. [API Specifications](#10-api-specifications)
11. [Security Implementation](#11-security-implementation)
12. [Testing Strategy](#12-testing-strategy)
13. [Deployment Architecture](#13-deployment-architecture)
14. [Monitoring & Observability](#14-monitoring--observability)
15. [Development Phases](#15-development-phases)

---

## 1. Executive Summary

### 1.1 Project Overview

The Enterprise Seller Center Chat System is a multi-tenant, AI-powered real-time communication platform designed for a large e-commerce marketplace. It enables seamless conversations between customers, sellers, and AI agents with the goal of automating 60%+ of customer inquiries while maintaining high quality and compliance.

**Cloud Platform:** Microsoft Azure (AKS, Azure Blob Storage, Azure Database for PostgreSQL, Azure Cache for Redis, Azure Event Hubs)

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
| **Backend (Node.js)** | NestJS, TypeScript, Prisma ORM, Node.js 20+ |
| **Backend (Python)** | FastAPI, Python 3.11+, SQLAlchemy, Pydantic |
| **AI** | Claude Agent SDK (@anthropic-ai/sdk), Anthropic Python SDK |
| **Database** | Azure Database for PostgreSQL Flexible Server 15+ |
| **Cache** | Azure Cache for Redis (Premium tier) |
| **Message Queue** | Apache Kafka on AKS / Azure Event Hubs |
| **Search** | Elasticsearch 8+ on AKS / Azure Cognitive Search |
| **Real-time** | Socket.io with Redis adapter |
| **Storage** | Azure Blob Storage (Hot tier) |
| **Container** | Docker + Azure Container Registry (ACR) |
| **Orchestration** | Azure Kubernetes Service (AKS) |
| **Monitoring** | Azure Monitor, Application Insights, Prometheus + Grafana |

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
│              Azure Application Gateway / Front Door              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                Azure Kubernetes Service (AKS)                    │
│                                                                  │
│  ┌────────────────────────────────────────────────────┐        │
│  │              Node.js Services (NestJS)              │        │
│  ├────────────────────────────────────────────────────┤        │
│  │  • Chat Service (Port 3001)                        │        │
│  │  • Message Service (Port 3002)                     │        │
│  │  • Real-time Service (Port 3003)                   │        │
│  │  • Integration Service (Port 3005)                 │        │
│  │  • Notification Service (Port 3007)                │        │
│  └────────────────────────────────────────────────────┘        │
│                                                                  │
│  ┌────────────────────────────────────────────────────┐        │
│  │              Python Services (FastAPI)              │        │
│  ├────────────────────────────────────────────────────┤        │
│  │  • AI Orchestrator Service (Port 3004)             │        │
│  │  • Analytics Service (Port 3006)                   │        │
│  │  • Moderation Service (Port 3008)                  │        │
│  └────────────────────────────────────────────────────┘        │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  PostgreSQL  │    │Azure Cache   │    │   Kafka /    │
│  Flexible    │    │  for Redis   │    │ Event Hubs   │
│   Server     │    │   (Premium)  │    │              │
└──────────────┘    └──────────────┘    └──────────────┘
        │
        ▼
┌──────────────┐    ┌──────────────┐
│ Azure Blob   │    │Elasticsearch │
│   Storage    │    │   on AKS     │
└──────────────┘    └──────────────┘
```

### 2.2 Microservices Architecture

#### Node.js Services (NestJS/TypeScript)

##### 2.2.1 Chat Service
- **Responsibility**: Conversation lifecycle management
- **Port**: 3001
- **Technology**: NestJS, Prisma, TypeScript
- **Database**: Azure PostgreSQL (conversations, participants)
- **Cache**: Azure Redis (active conversations, user sessions)

##### 2.2.2 Message Service
- **Responsibility**: Message persistence, retrieval, search
- **Port**: 3002
- **Technology**: NestJS, Prisma, Elasticsearch client
- **Database**: Azure PostgreSQL (partitioned by month)
- **Search**: Elasticsearch or Azure Cognitive Search

##### 2.2.3 Real-time Service
- **Responsibility**: WebSocket connection management
- **Port**: 3003
- **Technology**: Socket.io, Node.js, Redis adapter
- **Cache**: Azure Redis (connection pooling, presence)

##### 2.2.4 Integration Service
- **Responsibility**: External API integration (orders, products, sellers)
- **Port**: 3005
- **Technology**: NestJS, Axios, Bull queue
- **Queue**: Kafka or Azure Event Hubs

##### 2.2.5 Notification Service
- **Responsibility**: Email, SMS, push notifications
- **Port**: 3007
- **Technology**: NestJS, SendGrid, Twilio, FCM
- **Queue**: Kafka or Azure Event Hubs

---

#### Python Services (FastAPI)

##### 2.2.6 AI Orchestrator Service
- **Responsibility**: AI agent routing, decision-making, response generation
- **Port**: 3004
- **Technology**: FastAPI, Anthropic Python SDK, Langchain
- **Language**: Python 3.11+
- **Why Python**:
  - Rich AI/ML ecosystem (Anthropic SDK, Langchain, NumPy, Pandas)
  - Better for complex data processing and ML pipelines
  - Easier integration with AI tools and libraries

##### 2.2.7 Analytics Service
- **Responsibility**: Metrics calculation, reporting, data aggregation
- **Port**: 3006
- **Technology**: FastAPI, Pandas, NumPy, SQLAlchemy
- **Language**: Python 3.11+
- **Database**: Azure PostgreSQL (TimescaleDB extension)
- **Why Python**:
  - Superior data analysis libraries (Pandas, NumPy, Scikit-learn)
  - Efficient for aggregations and statistical computations
  - Easy integration with BI tools and data visualization

##### 2.2.8 Moderation Service
- **Responsibility**: Content filtering, compliance checks, sentiment analysis
- **Port**: 3008
- **Technology**: FastAPI, Claude API, spaCy, transformers
- **Language**: Python 3.11+
- **Why Python**:
  - Best NLP libraries (spaCy, NLTK, transformers)
  - Pre-trained models for sentiment analysis and content moderation
  - Easy integration with AI moderation APIs

### 2.3 Azure Services Integration

| Service | Azure Equivalent | Purpose |
|---------|------------------|---------|
| **Kubernetes** | Azure Kubernetes Service (AKS) | Container orchestration |
| **Database** | Azure Database for PostgreSQL Flexible Server | Primary database |
| **Cache** | Azure Cache for Redis (Premium) | Caching, sessions, pub/sub |
| **Storage** | Azure Blob Storage (Hot tier) | File attachments, archives |
| **Message Queue** | Azure Event Hubs or Kafka on AKS | Event streaming |
| **CDN** | Azure CDN | Static assets delivery |
| **Load Balancer** | Azure Application Gateway | Layer 7 load balancing |
| **Container Registry** | Azure Container Registry (ACR) | Docker image storage |
| **Monitoring** | Azure Monitor + Application Insights | Logs, metrics, traces |
| **Secrets** | Azure Key Vault | Secret management |
| **Identity** | Azure AD B2C | Authentication |

---

## 3. Frontend Implementation

[Same as previous version - Customer, Seller, and Admin interfaces]

---

## 4. Backend Services Implementation (Node.js/NestJS)

[Same as previous version for Chat, Message, Real-time, Integration, and Notification services]

---

## 5. Python Services Implementation

### 5.1 AI Orchestrator Service (FastAPI)

#### 5.1.1 Project Structure

```
ai-orchestrator/
├── app/
│   ├── main.py
│   ├── config.py
│   ├── agents/
│   │   ├── __init__.py
│   │   ├── base_agent.py
│   │   ├── product_expert_agent.py
│   │   ├── order_support_agent.py
│   │   └── general_support_agent.py
│   ├── classifiers/
│   │   ├── __init__.py
│   │   └── intent_classifier.py
│   ├── orchestrator/
│   │   ├── __init__.py
│   │   └── orchestrator.py
│   ├── services/
│   │   ├── __init__.py
│   │   ├── seller_context_service.py
│   │   └── conversation_service.py
│   ├── tools/
│   │   ├── __init__.py
│   │   ├── product_tools.py
│   │   └── order_tools.py
│   ├── models/
│   │   ├── __init__.py
│   │   ├── message.py
│   │   └── response.py
│   └── utils/
│       ├── __init__.py
│       └── logger.py
├── tests/
├── requirements.txt
├── Dockerfile
└── pyproject.toml
```

#### 5.1.2 Main Application

```python
# app/main.py

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import logging

from app.orchestrator.orchestrator import AIOrchestrator
from app.models.message import Message, ConversationContext
from app.models.response import AIResponse
from app.config import settings

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="AI Orchestrator Service",
    version="1.0.0",
    description="AI-powered conversation orchestration using Claude"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize orchestrator
orchestrator = AIOrchestrator()


class ProcessMessageRequest(BaseModel):
    conversation_id: str
    message: Message
    context: ConversationContext


class ProcessMessageResponse(BaseModel):
    should_respond: bool
    content: Optional[str] = None
    confidence: Optional[float] = None
    intent: Optional[str] = None
    agent_type: Optional[str] = None
    tools_used: Optional[List[str]] = None
    reason: Optional[str] = None


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "ai-orchestrator",
        "version": "1.0.0"
    }


@app.post("/api/v1/process-message", response_model=ProcessMessageResponse)
async def process_message(request: ProcessMessageRequest):
    """
    Process a customer message and determine if AI should respond
    """
    try:
        logger.info(f"Processing message for conversation {request.conversation_id}")

        result = await orchestrator.process_message(
            conversation_id=request.conversation_id,
            message=request.message.content,
            context=request.context
        )

        logger.info(f"AI decision: should_respond={result.should_respond}, confidence={result.confidence}")

        return ProcessMessageResponse(**result.dict())

    except Exception as e:
        logger.error(f"Error processing message: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/classify-intent")
async def classify_intent(message: str):
    """
    Classify the intent of a message
    """
    try:
        from app.classifiers.intent_classifier import IntentClassifier

        classifier = IntentClassifier()
        intent = await classifier.classify(message)

        return intent

    except Exception as e:
        logger.error(f"Error classifying intent: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3004)
```

#### 5.1.3 AI Orchestrator Implementation

```python
# app/orchestrator/orchestrator.py

import logging
from typing import Dict, Any, Optional
from datetime import datetime

from anthropic import Anthropic
import httpx

from app.agents.product_expert_agent import ProductExpertAgent
from app.agents.order_support_agent import OrderSupportAgent
from app.agents.general_support_agent import GeneralSupportAgent
from app.classifiers.intent_classifier import IntentClassifier
from app.services.seller_context_service import SellerContextService
from app.models.message import Message, ConversationContext
from app.models.response import AIResponse
from app.config import settings

logger = logging.getLogger(__name__)


class AIOrchestrator:
    """
    Orchestrates AI agent selection and response generation
    """

    def __init__(self):
        self.anthropic = Anthropic(api_key=settings.ANTHROPIC_API_KEY)
        self.intent_classifier = IntentClassifier()
        self.seller_context_service = SellerContextService()
        self.agent_pool: Dict[str, Any] = {}

    async def process_message(
        self,
        conversation_id: str,
        message: str,
        context: ConversationContext
    ) -> AIResponse:
        """
        Process a message and determine AI response
        """
        start_time = datetime.now()

        try:
            # 1. Classify intent
            intent = await self.intent_classifier.classify(message)
            logger.info(f"Intent classified: {intent.type} (confidence: {intent.confidence})")

            # 2. Check if AI should handle
            should_handle = await self._should_ai_handle(context, intent)

            if not should_handle:
                logger.info(f"AI should not handle conversation {conversation_id}")
                return AIResponse(
                    should_respond=False,
                    reason="policy_check_failed"
                )

            # 3. Get appropriate agent
            agent = await self._get_agent(context.seller.id, intent)

            # 4. Execute agent
            result = await agent.handle_message(message, context.history)

            # 5. Validate response quality
            quality = self._validate_response(result, context)

            # 6. Log interaction (async call to analytics service)
            await self._log_interaction(
                conversation_id=conversation_id,
                intent=intent,
                result=result,
                quality=quality,
                execution_time=(datetime.now() - start_time).total_seconds()
            )

            # 7. Make decision
            if quality["confidence"] >= 0.85:
                logger.info(f"High confidence response ({quality['confidence']}) - auto-responding")
                return AIResponse(
                    should_respond=True,
                    content=result["content"],
                    confidence=quality["confidence"],
                    intent=intent.type,
                    agent_type=agent.__class__.__name__,
                    tools_used=result.get("tools_used", [])
                )
            elif quality["confidence"] >= 0.7:
                logger.info(f"Medium confidence ({quality['confidence']}) - creating draft")
                return AIResponse(
                    should_respond=False,
                    reason="low_confidence",
                    content=result["content"],
                    confidence=quality["confidence"]
                )
            else:
                logger.info(f"Low confidence ({quality['confidence']}) - escalating to human")
                return AIResponse(
                    should_respond=False,
                    reason="escalate_to_human",
                    confidence=quality["confidence"]
                )

        except Exception as e:
            logger.error(f"Error processing message: {str(e)}", exc_info=True)
            # Fallback: escalate to human
            return AIResponse(
                should_respond=False,
                reason="error",
                error=str(e)
            )

    async def _should_ai_handle(
        self,
        context: ConversationContext,
        intent: Any
    ) -> bool:
        """
        Determine if AI should handle this conversation
        """
        settings = context.seller.chat_settings.get("ai", {})

        # Check if AI is enabled
        if not settings.get("enabled", False):
            return False

        # Check business hours
        if settings.get("business_hours_only") and not self._is_business_hours(context.seller):
            return False

        # Check max AI turns
        if context.conversation.ai_turn_count >= settings.get("max_auto_responses", 5):
            logger.info(f"Max AI turns reached: {context.conversation.ai_turn_count}")
            return False

        # Sensitive intents always go to human
        sensitive_intents = [
            "refund_request",
            "complaint",
            "legal_inquiry",
            "account_security",
            "dispute"
        ]

        if intent.type in sensitive_intents:
            logger.info(f"Sensitive intent detected: {intent.type}")
            return False

        return True

    async def _get_agent(self, seller_id: str, intent: Any):
        """
        Get or create appropriate agent based on intent
        """
        agent_key = f"{seller_id}-{intent.type}"

        if agent_key in self.agent_pool:
            return self.agent_pool[agent_key]

        # Get seller context
        seller_context = await self.seller_context_service.get_context(seller_id)

        # Create agent based on intent
        if intent.type in ["product_inquiry", "availability_check", "pricing_inquiry"]:
            agent = ProductExpertAgent(seller_id, seller_context, self.anthropic)
        elif intent.type in ["order_inquiry", "shipping_question"]:
            agent = OrderSupportAgent(seller_id, seller_context, self.anthropic)
        else:
            agent = GeneralSupportAgent(seller_id, seller_context, self.anthropic)

        # Cache agent
        self.agent_pool[agent_key] = agent

        return agent

    def _validate_response(self, result: Dict, context: Any) -> Dict[str, Any]:
        """
        Validate AI response quality
        """
        confidence = result.get("confidence", 0.8)

        # Check for uncertainty phrases
        uncertainty_phrases = [
            "i'm not sure", "i don't know", "might be", "possibly",
            "unclear", "i think", "maybe"
        ]

        content_lower = result.get("content", "").lower()
        has_uncertainty = any(phrase in content_lower for phrase in uncertainty_phrases)

        if has_uncertainty:
            confidence *= 0.6

        # Boost confidence if tools were used
        if result.get("tools_used"):
            confidence = min(confidence + 0.15, 1.0)

        # Check for escalation phrases
        escalation_phrases = ["connect you with", "transfer you to", "speak with our team"]
        has_escalation = any(phrase in content_lower for phrase in escalation_phrases)

        if has_escalation:
            confidence = 0.5

        return {
            "confidence": round(confidence, 2),
            "should_respond": confidence >= 0.85
        }

    async def _log_interaction(
        self,
        conversation_id: str,
        intent: Any,
        result: Dict,
        quality: Dict,
        execution_time: float
    ):
        """
        Log AI interaction to analytics service
        """
        try:
            async with httpx.AsyncClient() as client:
                await client.post(
                    f"{settings.ANALYTICS_SERVICE_URL}/api/v1/ai-interactions",
                    json={
                        "conversation_id": conversation_id,
                        "intent": intent.type,
                        "confidence_score": quality["confidence"],
                        "tools_used": result.get("tools_used", []),
                        "execution_time_ms": int(execution_time * 1000),
                        "escalated": not quality["should_respond"]
                    },
                    timeout=5.0
                )
        except Exception as e:
            logger.error(f"Failed to log interaction: {str(e)}")

    def _is_business_hours(self, seller: Any) -> bool:
        """
        Check if current time is within business hours
        """
        from datetime import datetime

        now = datetime.now()
        hours = now.hour
        day = now.weekday()

        business_hours = seller.chat_settings.get("business_hours", {
            "start": 9,
            "end": 18,
            "days": [0, 1, 2, 3, 4]  # Mon-Fri
        })

        return (
            day in business_hours["days"] and
            hours >= business_hours["start"] and
            hours < business_hours["end"]
        )
```

#### 5.1.4 Product Expert Agent (Python)

```python
# app/agents/product_expert_agent.py

import logging
from typing import List, Dict, Any

from anthropic import Anthropic

from app.models.message import Message
from app.tools.product_tools import ProductTools

logger = logging.getLogger(__name__)


class ProductExpertAgent:
    """
    Product expert agent using Claude API
    """

    def __init__(self, seller_id: str, seller_context: Dict, anthropic: Anthropic):
        self.seller_id = seller_id
        self.seller_context = seller_context
        self.anthropic = anthropic
        self.product_tools = ProductTools(seller_id)

    async def handle_message(
        self,
        message: str,
        conversation_history: List[Message]
    ) -> Dict[str, Any]:
        """
        Handle a message using Claude API
        """
        system_prompt = self._build_system_prompt()
        messages = self._format_conversation_history(conversation_history)
        messages.append({"role": "user", "content": message})

        logger.debug(f"Calling Claude API for seller {self.seller_id}")

        try:
            response = self.anthropic.messages.create(
                model="claude-sonnet-4-20250514",
                max_tokens=4000,
                system=system_prompt,
                messages=messages,
                tools=self._get_tools()
            )

            # Handle tool calls
            final_content = ""
            tools_used = []

            for block in response.content:
                if block.type == "text":
                    final_content += block.text
                elif block.type == "tool_use":
                    tools_used.append(block.name)
                    tool_result = await self._execute_tool(block.name, block.input)

                    # Continue conversation with tool result
                    follow_up = self.anthropic.messages.create(
                        model="claude-sonnet-4-20250514",
                        max_tokens=4000,
                        system=system_prompt,
                        messages=[
                            *messages,
                            {"role": "assistant", "content": response.content},
                            {
                                "role": "user",
                                "content": [{
                                    "type": "tool_result",
                                    "tool_use_id": block.id,
                                    "content": str(tool_result)
                                }]
                            }
                        ],
                        tools=self._get_tools()
                    )

                    final_content += follow_up.content[0].text

            confidence = self._calculate_confidence(final_content, tools_used)

            return {
                "content": final_content,
                "confidence": confidence,
                "intent": "product_inquiry",
                "tools_used": tools_used
            }

        except Exception as e:
            logger.error(f"Claude API error: {str(e)}", exc_info=True)
            raise

    def _build_system_prompt(self) -> str:
        """
        Build system prompt for Claude
        """
        company_name = self.seller_context.get("company_name", "Our Company")
        products = self.seller_context.get("products", [])
        policies = self.seller_context.get("policies", {})

        return f"""You are a product expert for {company_name}, helping customers find and understand products.

PRODUCT CATALOG OVERVIEW:
{self._format_product_catalog(products)}

YOUR CAPABILITIES:
1. Answer product questions (features, specifications, compatibility)
2. Check product availability and inventory using tools
3. Recommend products based on customer needs
4. Provide accurate pricing information
5. Compare products when asked

GUIDELINES:
- Be friendly, professional, and concise
- Use the product catalog for accurate information
- When unsure about inventory or pricing, ALWAYS use tools
- If a product is out of stock, suggest similar alternatives
- Always include product names and prices in recommendations
- If you cannot help confidently, say: "Let me connect you with our team for personalized assistance."

IMPORTANT RULES:
- NEVER make up product information
- NEVER promise inventory or pricing without checking tools
- ALWAYS escalate refund requests, complaints, or disputes
- Only respond if confident (>85%)

RESPONSE FORMAT:
- Keep responses under 200 words
- Use bullet points for product features
- End with a helpful follow-up question when appropriate

SELLER POLICIES:
{policies}"""

    def _format_product_catalog(self, products: List[Dict]) -> str:
        """
        Format product catalog for system prompt
        """
        top_products = products[:50]
        formatted = "\n".join([
            f"- {p['name']} ({p['currency']} {p['price']}): {p['description'][:100]}"
            for p in top_products
        ])

        if len(products) > 50:
            formatted += f"\n\n... and {len(products) - 50} more products (use search tool)"

        return formatted

    def _get_tools(self) -> List[Dict]:
        """
        Get tool definitions for Claude
        """
        return [
            {
                "name": "product_search",
                "description": "Search for products by keyword or category",
                "input_schema": {
                    "type": "object",
                    "properties": {
                        "query": {
                            "type": "string",
                            "description": "Search query"
                        },
                        "limit": {
                            "type": "number",
                            "description": "Max results (default: 10)",
                            "default": 10
                        }
                    },
                    "required": ["query"]
                }
            },
            {
                "name": "check_inventory",
                "description": "Check inventory for a specific product",
                "input_schema": {
                    "type": "object",
                    "properties": {
                        "product_id": {
                            "type": "string",
                            "description": "Product ID"
                        }
                    },
                    "required": ["product_id"]
                }
            },
            {
                "name": "get_product_details",
                "description": "Get detailed information about a product",
                "input_schema": {
                    "type": "object",
                    "properties": {
                        "product_id": {
                            "type": "string",
                            "description": "Product ID"
                        }
                    },
                    "required": ["product_id"]
                }
            }
        ]

    async def _execute_tool(self, tool_name: str, input_data: Dict) -> Any:
        """
        Execute a tool
        """
        logger.debug(f"Executing tool: {tool_name} with input: {input_data}")

        if tool_name == "product_search":
            return await self.product_tools.search_products(
                query=input_data["query"],
                limit=input_data.get("limit", 10)
            )
        elif tool_name == "check_inventory":
            return await self.product_tools.check_inventory(
                product_id=input_data["product_id"]
            )
        elif tool_name == "get_product_details":
            return await self.product_tools.get_product_details(
                product_id=input_data["product_id"]
            )
        else:
            raise ValueError(f"Unknown tool: {tool_name}")

    def _format_conversation_history(self, messages: List[Message]) -> List[Dict]:
        """
        Format conversation history for Claude
        """
        return [
            {
                "role": "user" if msg.sender_type == "customer" else "assistant",
                "content": msg.content
            }
            for msg in messages[-10:]  # Last 10 messages
        ]

    def _calculate_confidence(self, content: str, tools_used: List[str]) -> float:
        """
        Calculate confidence score
        """
        confidence = 0.8

        uncertainty_phrases = [
            "i'm not sure", "i don't know", "might be", "possibly",
            "unclear", "i think", "maybe"
        ]

        content_lower = content.lower()
        has_uncertainty = any(phrase in content_lower for phrase in uncertainty_phrases)

        if has_uncertainty:
            confidence *= 0.6

        if tools_used:
            confidence = min(confidence + 0.15, 1.0)

        escalation_phrases = ["connect you with", "transfer you to", "speak with our team"]
        has_escalation = any(phrase in content_lower for phrase in escalation_phrases)

        if has_escalation:
            confidence = 0.5

        return round(confidence, 2)
```

#### 5.1.5 Product Tools

```python
# app/tools/product_tools.py

import logging
import httpx
from typing import List, Dict, Any

from app.config import settings

logger = logging.getLogger(__name__)


class ProductTools:
    """
    Tools for product-related operations
    """

    def __init__(self, seller_id: str):
        self.seller_id = seller_id
        self.integration_service_url = settings.INTEGRATION_SERVICE_URL

    async def search_products(self, query: str, limit: int = 10) -> Dict[str, Any]:
        """
        Search for products
        """
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.integration_service_url}/api/products/search",
                    json={
                        "seller_id": self.seller_id,
                        "query": query,
                        "limit": limit
                    },
                    timeout=10.0
                )
                response.raise_for_status()
                products = response.json()

                return {
                    "results": [
                        {
                            "id": p["id"],
                            "name": p["name"],
                            "price": p["price"],
                            "currency": p["currency"],
                            "description": p["description"],
                            "in_stock": p["inventory"] > 0,
                            "inventory": p["inventory"]
                        }
                        for p in products
                    ],
                    "total_results": len(products)
                }
        except Exception as e:
            logger.error(f"Product search error: {str(e)}")
            return {"results": [], "total_results": 0, "error": str(e)}

    async def check_inventory(self, product_id: str) -> Dict[str, Any]:
        """
        Check product inventory
        """
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{self.integration_service_url}/api/products/{product_id}/inventory",
                    timeout=5.0
                )
                response.raise_for_status()
                inventory = response.json()

                return {
                    "product_id": product_id,
                    "quantity": inventory["quantity"],
                    "in_stock": inventory["quantity"] > 0,
                    "warehouse_locations": inventory.get("locations", [])
                }
        except Exception as e:
            logger.error(f"Inventory check error: {str(e)}")
            return {"product_id": product_id, "error": str(e)}

    async def get_product_details(self, product_id: str) -> Dict[str, Any]:
        """
        Get detailed product information
        """
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{self.integration_service_url}/api/products/{product_id}",
                    timeout=5.0
                )
                response.raise_for_status()
                return response.json()
        except Exception as e:
            logger.error(f"Product details error: {str(e)}")
            return {"product_id": product_id, "error": str(e)}
```

#### 5.1.6 Configuration

```python
# app/config.py

from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # Application
    APP_NAME: str = "AI Orchestrator Service"
    DEBUG: bool = False

    # Anthropic API
    ANTHROPIC_API_KEY: str
    CLAUDE_MODEL: str = "claude-sonnet-4-20250514"
    CLAUDE_MAX_TOKENS: int = 4000

    # Service URLs
    INTEGRATION_SERVICE_URL: str = "http://integration-service:3005"
    ANALYTICS_SERVICE_URL: str = "http://analytics-service:3006"

    # CORS
    CORS_ORIGINS: List[str] = ["*"]

    # Database
    DATABASE_URL: str

    # Redis
    REDIS_URL: str

    class Config:
        env_file = ".env"


settings = Settings()
```

#### 5.1.7 Requirements

```txt
# requirements.txt

fastapi==0.109.0
uvicorn[standard]==0.27.0
anthropic==0.18.0
pydantic==2.6.0
pydantic-settings==2.1.0
httpx==0.26.0
sqlalchemy==2.0.25
asyncpg==0.29.0
redis==5.0.1
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.6
```

#### 5.1.8 Dockerfile

```dockerfile
# Dockerfile

FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY app/ ./app/

# Expose port
EXPOSE 3004

# Run application
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "3004"]
```

---

### 5.2 Analytics Service (FastAPI + Pandas)

#### 5.2.1 Project Structure

```
analytics-service/
├── app/
│   ├── main.py
│   ├── config.py
│   ├── services/
│   │   ├── __init__.py
│   │   ├── metrics_calculator.py
│   │   └── report_generator.py
│   ├── models/
│   │   ├── __init__.py
│   │   └── metrics.py
│   └── utils/
│       └── database.py
├── requirements.txt
└── Dockerfile
```

#### 5.2.2 Main Application

```python
# app/main.py

from fastapi import FastAPI, Query
from datetime import datetime, timedelta
import pandas as pd
import logging

from app.services.metrics_calculator import MetricsCalculator
from app.services.report_generator import ReportGenerator

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Analytics Service",
    version="1.0.0",
    description="Chat analytics and metrics service"
)

metrics_calculator = MetricsCalculator()
report_generator = ReportGenerator()


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "analytics"}


@app.get("/api/v1/dashboard")
async def get_dashboard_metrics():
    """
    Get real-time dashboard metrics
    """
    try:
        metrics = await metrics_calculator.calculate_dashboard_metrics()
        return metrics
    except Exception as e:
        logger.error(f"Error calculating dashboard metrics: {str(e)}")
        raise


@app.get("/api/v1/ai-performance")
async def get_ai_performance(
    start_date: datetime = Query(None),
    end_date: datetime = Query(None),
    seller_id: str = Query(None)
):
    """
    Get AI performance metrics
    """
    try:
        if not start_date:
            start_date = datetime.now() - timedelta(days=7)
        if not end_date:
            end_date = datetime.now()

        metrics = await metrics_calculator.calculate_ai_performance(
            start_date=start_date,
            end_date=end_date,
            seller_id=seller_id
        )

        return metrics
    except Exception as e:
        logger.error(f"Error calculating AI performance: {str(e)}")
        raise


@app.post("/api/v1/ai-interactions")
async def log_ai_interaction(data: dict):
    """
    Log an AI interaction
    """
    try:
        await metrics_calculator.log_ai_interaction(data)
        return {"status": "success"}
    except Exception as e:
        logger.error(f"Error logging AI interaction: {str(e)}")
        raise


@app.get("/api/v1/seller/{seller_id}/report")
async def generate_seller_report(
    seller_id: str,
    start_date: datetime,
    end_date: datetime
):
    """
    Generate comprehensive seller report
    """
    try:
        report = await report_generator.generate_seller_report(
            seller_id=seller_id,
            start_date=start_date,
            end_date=end_date
        )

        return report
    except Exception as e:
        logger.error(f"Error generating seller report: {str(e)}")
        raise
```

#### 5.2.3 Metrics Calculator

```python
# app/services/metrics_calculator.py

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, Any, Optional
import logging

from app.utils.database import get_db_connection

logger = logging.getLogger(__name__)


class MetricsCalculator:
    """
    Calculate various metrics using Pandas
    """

    async def calculate_dashboard_metrics(self) -> Dict[str, Any]:
        """
        Calculate real-time dashboard metrics
        """
        conn = await get_db_connection()

        try:
            # Active conversations
            active_convs_query = """
                SELECT COUNT(*) as total
                FROM conversations
                WHERE status IN ('open', 'pending')
            """
            active_convs = pd.read_sql(active_convs_query, conn)

            # Online merchants
            online_merchants_query = """
                SELECT COUNT(DISTINCT seller_id) as total
                FROM seller_agents
                WHERE status = 'online'
                AND last_active_at > NOW() - INTERVAL '5 minutes'
            """
            online_merchants = pd.read_sql(online_merchants_query, conn)

            # Average response time
            response_time_query = """
                SELECT AVG(EXTRACT(EPOCH FROM (first_response_at - first_message_at))) as avg_seconds
                FROM conversations
                WHERE first_response_at IS NOT NULL
                AND first_message_at > NOW() - INTERVAL '1 hour'
            """
            response_time = pd.read_sql(response_time_query, conn)
            avg_response_seconds = response_time['avg_seconds'].iloc[0]
            avg_response_minutes = avg_response_seconds / 60 if avg_response_seconds else 0

            # Customer satisfaction (mock for now - would come from surveys)
            satisfaction_score = 4.8

            return {
                "active_conversations": int(active_convs['total'].iloc[0]),
                "online_merchants": int(online_merchants['total'].iloc[0]),
                "avg_response_time_minutes": round(avg_response_minutes, 1),
                "customer_satisfaction": satisfaction_score
            }
        finally:
            await conn.close()

    async def calculate_ai_performance(
        self,
        start_date: datetime,
        end_date: datetime,
        seller_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Calculate AI performance metrics using Pandas
        """
        conn = await get_db_connection()

        try:
            # Query AI interactions
            query = """
                SELECT
                    ai.conversation_id,
                    ai.intent,
                    ai.confidence_score,
                    ai.escalated,
                    ai.execution_time_ms,
                    ai.created_at,
                    c.ai_handled,
                    c.seller_id
                FROM ai_interactions ai
                JOIN conversations c ON ai.conversation_id = c.id
                WHERE ai.created_at BETWEEN %s AND %s
            """
            params = [start_date, end_date]

            if seller_id:
                query += " AND c.seller_id = %s"
                params.append(seller_id)

            df = pd.read_sql(query, conn, params=params)

            if df.empty:
                return {
                    "total_interactions": 0,
                    "automation_rate": 0,
                    "avg_confidence": 0,
                    "avg_response_time_ms": 0
                }

            # Calculate metrics
            total_interactions = len(df)
            automation_rate = (df['escalated'] == False).sum() / total_interactions
            avg_confidence = df['confidence_score'].mean()
            avg_response_time = df['execution_time_ms'].mean()

            # Intent breakdown
            intent_breakdown = df.groupby('intent').agg({
                'conversation_id': 'count',
                'confidence_score': 'mean',
                'escalated': lambda x: (x == False).sum() / len(x)
            }).to_dict('index')

            # Confidence distribution
            confidence_bins = [0, 0.7, 0.85, 1.0]
            confidence_labels = ['Low (<0.7)', 'Medium (0.7-0.85)', 'High (>0.85)']
            df['confidence_bucket'] = pd.cut(
                df['confidence_score'],
                bins=confidence_bins,
                labels=confidence_labels
            )
            confidence_dist = df['confidence_bucket'].value_counts().to_dict()

            return {
                "total_interactions": int(total_interactions),
                "automation_rate": float(automation_rate),
                "avg_confidence": float(avg_confidence),
                "avg_response_time_ms": float(avg_response_time),
                "intent_breakdown": intent_breakdown,
                "confidence_distribution": confidence_dist
            }
        finally:
            await conn.close()

    async def log_ai_interaction(self, data: Dict[str, Any]):
        """
        Log an AI interaction to the database
        """
        conn = await get_db_connection()

        try:
            query = """
                INSERT INTO ai_interactions (
                    conversation_id, intent, confidence_score,
                    tools_used, execution_time_ms, escalated
                )
                VALUES (%s, %s, %s, %s, %s, %s)
            """

            await conn.execute(
                query,
                data['conversation_id'],
                data['intent'],
                data['confidence_score'],
                data.get('tools_used', []),
                data['execution_time_ms'],
                data.get('escalated', False)
            )
        finally:
            await conn.close()
```

#### 5.2.4 Requirements

```txt
# requirements.txt

fastapi==0.109.0
uvicorn[standard]==0.27.0
pandas==2.2.0
numpy==1.26.3
sqlalchemy==2.0.25
asyncpg==0.29.0
pydantic==2.6.0
python-dateutil==2.8.2
```

---

### 5.3 Moderation Service (FastAPI + NLP)

#### 5.3.1 Main Application

```python
# app/main.py

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import logging

from anthropic import Anthropic
import spacy

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Moderation Service",
    version="1.0.0",
    description="Content moderation and compliance service"
)

# Initialize NLP
nlp = spacy.load("en_core_web_sm")

# Initialize Anthropic (for advanced moderation)
anthropic = Anthropic()


class ModerationRequest(BaseModel):
    content: str
    context: Optional[str] = None


class ModerationResult(BaseModel):
    is_safe: bool
    violations: List[str]
    severity: str  # low, medium, high
    confidence: float
    suggested_action: str


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "moderation"}


@app.post("/api/v1/moderate", response_model=ModerationResult)
async def moderate_content(request: ModerationRequest):
    """
    Moderate content for policy violations
    """
    try:
        # 1. Quick pattern matching
        quick_check = check_prohibited_patterns(request.content)

        if quick_check["violations"]:
            return ModerationResult(
                is_safe=False,
                violations=quick_check["violations"],
                severity="high",
                confidence=0.95,
                suggested_action="block"
            )

        # 2. NLP-based sentiment analysis
        sentiment = analyze_sentiment(request.content)

        # 3. Claude-based advanced moderation (for complex cases)
        if sentiment["toxicity_score"] > 0.6:
            advanced_check = await advanced_moderation(request.content)
            return advanced_check

        return ModerationResult(
            is_safe=True,
            violations=[],
            severity="none",
            confidence=0.9,
            suggested_action="allow"
        )

    except Exception as e:
        logger.error(f"Moderation error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


def check_prohibited_patterns(content: str) -> dict:
    """
    Check for prohibited patterns (profanity, scams, etc.)
    """
    violations = []

    # Prohibited words
    prohibited_words = [
        "scam", "fraud", "fake", "counterfeit",
        # Add more...
    ]

    content_lower = content.lower()
    for word in prohibited_words:
        if word in content_lower:
            violations.append(f"prohibited_word:{word}")

    # Pattern checks
    if "www." in content_lower or "http" in content_lower:
        violations.append("external_link")

    return {"violations": violations}


def analyze_sentiment(content: str) -> dict:
    """
    Analyze sentiment using spaCy
    """
    doc = nlp(content)

    # Simple toxicity heuristic (in production, use a proper model)
    negative_words = ["hate", "stupid", "terrible", "awful", "worst"]
    toxicity_score = sum(1 for token in doc if token.text.lower() in negative_words) / len(doc)

    return {
        "toxicity_score": toxicity_score,
        "entities": [(ent.text, ent.label_) for ent in doc.ents]
    }


async def advanced_moderation(content: str) -> ModerationResult:
    """
    Use Claude for advanced moderation
    """
    response = anthropic.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=500,
        messages=[{
            "role": "user",
            "content": f"""Analyze this message for policy violations. Check for:
- Harassment or hate speech
- Scams or fraud attempts
- Inappropriate content
- Spam

Message: "{content}"

Respond with JSON: {{"is_safe": bool, "violations": [], "severity": "low/medium/high"}}"""
        }]
    )

    # Parse response (simplified)
    return ModerationResult(
        is_safe=True,
        violations=[],
        severity="low",
        confidence=0.85,
        suggested_action="allow"
    )
```

---

## 9. Azure Integration

### 9.1 Azure Blob Storage Integration

#### 9.1.1 File Upload Service (Node.js)

```typescript
// services/shared/azure-storage.service.ts

import { Injectable, Logger } from '@nestjs/common';
import { BlobServiceClient, ContainerClient } from '@azure/storage-blob';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AzureStorageService {
  private readonly logger = new Logger(AzureStorageService.name);
  private blobServiceClient: BlobServiceClient;
  private containerClient: ContainerClient;

  constructor() {
    const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
    const containerName = process.env.AZURE_STORAGE_CONTAINER_NAME || 'chat-attachments';

    this.blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
    this.containerClient = this.blobServiceClient.getContainerClient(containerName);
  }

  async uploadFile(
    file: Express.Multer.File,
    folder: string = 'attachments'
  ): Promise<{
    url: string;
    blobName: string;
    contentType: string;
    size: number;
  }> {
    try {
      const blobName = `${folder}/${uuidv4()}-${file.originalname}`;
      const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);

      // Upload file
      await blockBlobClient.uploadData(file.buffer, {
        blobHTTPHeaders: {
          blobContentType: file.mimetype,
        },
        metadata: {
          originalName: file.originalname,
          uploadedAt: new Date().toISOString(),
        },
      });

      this.logger.log(`File uploaded successfully: ${blobName}`);

      return {
        url: blockBlobClient.url,
        blobName,
        contentType: file.mimetype,
        size: file.size,
      };
    } catch (error) {
      this.logger.error('File upload failed', {
        error: error.message,
        fileName: file.originalname,
      });
      throw error;
    }
  }

  async deleteFile(blobName: string): Promise<void> {
    try {
      const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);
      await blockBlobClient.delete();

      this.logger.log(`File deleted successfully: ${blobName}`);
    } catch (error) {
      this.logger.error('File deletion failed', {
        error: error.message,
        blobName,
      });
      throw error;
    }
  }

  async getFileUrl(blobName: string, expiresInMinutes: number = 60): Promise<string> {
    try {
      const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);

      // Generate SAS token for temporary access
      const expiresOn = new Date();
      expiresOn.setMinutes(expiresOn.getMinutes() + expiresInMinutes);

      // For production, use proper SAS token generation
      return blockBlobClient.url;
    } catch (error) {
      this.logger.error('Failed to generate file URL', {
        error: error.message,
        blobName,
      });
      throw error;
    }
  }
}
```

#### 9.1.2 File Upload Controller

```typescript
// controllers/upload.controller.ts

import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  MaxFileSizeValidator,
  FileTypeValidator,
  ParseFilePipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { AzureStorageService } from '@/services/azure-storage.service';

@Controller('api/v1/upload')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(private readonly azureStorageService: AzureStorageService) {}

  @Post('attachment')
  @UseInterceptors(FileInterceptor('file'))
  async uploadAttachment(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10MB
          new FileTypeValidator({
            fileType: /(image\/jpeg|image\/png|image\/gif|application\/pdf)/,
          }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    const result = await this.azureStorageService.uploadFile(file, 'attachments');

    return {
      success: true,
      data: result,
    };
  }
}
```

### 9.2 Azure Database for PostgreSQL

#### 9.2.1 Connection Configuration

```typescript
// config/database.config.ts

export const databaseConfig = {
  primary: {
    host: process.env.AZURE_POSTGRES_HOST,
    port: parseInt(process.env.AZURE_POSTGRES_PORT || '5432'),
    database: process.env.AZURE_POSTGRES_DATABASE,
    username: process.env.AZURE_POSTGRES_USER,
    password: process.env.AZURE_POSTGRES_PASSWORD,
    ssl: {
      rejectUnauthorized: true,
      ca: process.env.AZURE_POSTGRES_SSL_CERT,
    },
  },
  // Read replicas
  replicas: [
    {
      host: process.env.AZURE_POSTGRES_REPLICA_1_HOST,
      port: 5432,
      database: process.env.AZURE_POSTGRES_DATABASE,
      username: process.env.AZURE_POSTGRES_USER,
      password: process.env.AZURE_POSTGRES_PASSWORD,
      ssl: {
        rejectUnauthorized: true,
        ca: process.env.AZURE_POSTGRES_SSL_CERT,
      },
    },
  ],
};
```

### 9.3 Azure Cache for Redis

```typescript
// config/redis.config.ts

import { RedisOptions } from 'ioredis';

export const redisConfig: RedisOptions = {
  host: process.env.AZURE_REDIS_HOST,
  port: parseInt(process.env.AZURE_REDIS_PORT || '6380'),
  password: process.env.AZURE_REDIS_KEY,
  tls: {
    servername: process.env.AZURE_REDIS_HOST,
  },
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
  maxRetriesPerRequest: 3,
};
```

### 9.4 Azure Monitor Integration

```typescript
// config/application-insights.config.ts

import * as appInsights from 'applicationinsights';

export function setupApplicationInsights() {
  appInsights.setup(process.env.APPLICATIONINSIGHTS_CONNECTION_STRING)
    .setAutoDependencyCorrelation(true)
    .setAutoCollectRequests(true)
    .setAutoCollectPerformance(true, true)
    .setAutoCollectExceptions(true)
    .setAutoCollectDependencies(true)
    .setAutoCollectConsole(true)
    .setUseDiskRetryCaching(true)
    .setSendLiveMetrics(true)
    .start();

  return appInsights.defaultClient;
}
```

---

## 10. API Specifications

[Same as previous version]

---

## 11. Security Implementation

[Same as previous version]

---

## 12. Testing Strategy

### 12.1 Python Service Testing

```python
# tests/test_orchestrator.py

import pytest
from app.orchestrator.orchestrator import AIOrchestrator
from app.models.message import ConversationContext, Message


@pytest.mark.asyncio
async def test_product_inquiry_routing():
    """Test that product inquiries are routed to Product Expert Agent"""
    orchestrator = AIOrchestrator()

    message = "Do you have the POPUP headset in blue?"
    context = ConversationContext(
        seller={"id": "seller-123", "chat_settings": {"ai": {"enabled": True}}},
        conversation={"id": "conv-123", "ai_turn_count": 0},
        history=[]
    )

    result = await orchestrator.process_message("conv-123", message, context)

    assert result.intent == "product_inquiry"
    assert result.should_respond is True
    assert result.confidence > 0.8


@pytest.mark.asyncio
async def test_refund_request_escalation():
    """Test that refund requests are escalated to human"""
    orchestrator = AIOrchestrator()

    message = "I want a refund for my order"
    context = ConversationContext(
        seller={"id": "seller-123", "chat_settings": {"ai": {"enabled": True}}},
        conversation={"id": "conv-123", "ai_turn_count": 0},
        history=[]
    )

    result = await orchestrator.process_message("conv-123", message, context)

    assert result.should_respond is False
    assert result.reason in ["policy_check_failed", "escalate_to_human"]
```

---

## 13. Deployment Architecture (Azure)

### 13.1 Azure Kubernetes Service (AKS) Deployment

```yaml
# kubernetes/deployments/ai-orchestrator-deployment.yaml

apiVersion: apps/v1
kind: Deployment
metadata:
  name: ai-orchestrator
  namespace: seller-chat
spec:
  replicas: 3
  selector:
    matchLabels:
      app: ai-orchestrator
  template:
    metadata:
      labels:
        app: ai-orchestrator
    spec:
      containers:
      - name: ai-orchestrator
        image: sellerchatacrprod.azurecr.io/ai-orchestrator:latest
        ports:
        - containerPort: 3004
        env:
        - name: ANTHROPIC_API_KEY
          valueFrom:
            secretKeyRef:
              name: ai-secrets
              key: anthropic-api-key
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: database-secrets
              key: connection-string
        - name: REDIS_URL
          valueFrom:
            secretKeyRef:
              name: redis-secrets
              key: connection-string
        resources:
          requests:
            memory: "1Gi"
            cpu: "500m"
          limits:
            memory: "2Gi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3004
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3004
          initialDelaySeconds: 10
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: ai-orchestrator
  namespace: seller-chat
spec:
  selector:
    app: ai-orchestrator
  ports:
  - protocol: TCP
    port: 80
    targetPort: 3004
  type: ClusterIP
```

### 13.2 Azure DevOps Pipeline

```yaml
# azure-pipelines.yml

trigger:
  branches:
    include:
    - main
  paths:
    include:
    - ai-orchestrator/*

pool:
  vmImage: 'ubuntu-latest'

variables:
  - group: production-secrets
  - name: acrName
    value: 'sellerchatacrprod'
  - name: imageName
    value: 'ai-orchestrator'

stages:
- stage: Test
  jobs:
  - job: RunTests
    steps:
    - task: UsePythonVersion@0
      inputs:
        versionSpec: '3.11'

    - script: |
        cd ai-orchestrator
        pip install -r requirements.txt
        pip install pytest pytest-asyncio pytest-cov
        pytest tests/ --cov=app --cov-report=xml
      displayName: 'Run Python Tests'

    - task: PublishCodeCoverageResults@1
      inputs:
        codeCoverageTool: Cobertura
        summaryFileLocation: '$(System.DefaultWorkingDirectory)/**/coverage.xml'

- stage: Build
  dependsOn: Test
  jobs:
  - job: BuildAndPush
    steps:
    - task: Docker@2
      displayName: 'Build and Push Docker Image'
      inputs:
        containerRegistry: '$(acrName)'
        repository: '$(imageName)'
        command: 'buildAndPush'
        Dockerfile: 'ai-orchestrator/Dockerfile'
        tags: |
          $(Build.BuildId)
          latest

- stage: Deploy
  dependsOn: Build
  jobs:
  - job: DeployToAKS
    steps:
    - task: KubernetesManifest@0
      displayName: 'Deploy to AKS'
      inputs:
        action: 'deploy'
        kubernetesServiceConnection: 'aks-seller-chat-prod'
        namespace: 'seller-chat'
        manifests: |
          kubernetes/deployments/ai-orchestrator-deployment.yaml
        containers: |
          $(acrName).azurecr.io/$(imageName):$(Build.BuildId)
```

---

## 14. Monitoring & Observability

### 14.1 Azure Monitor Custom Metrics (Python)

```python
# app/utils/azure_monitor.py

from azure.monitor.opentelemetry import configure_azure_monitor
from opentelemetry import metrics
import logging

logger = logging.getLogger(__name__)


class AzureMonitorMetrics:
    """
    Azure Monitor integration for Python services
    """

    def __init__(self):
        # Configure Azure Monitor
        configure_azure_monitor(
            connection_string=os.getenv('APPLICATIONINSIGHTS_CONNECTION_STRING')
        )

        # Get meter
        self.meter = metrics.get_meter(__name__)

        # Create metrics
        self.ai_response_counter = self.meter.create_counter(
            name="ai_responses_total",
            description="Total AI responses generated"
        )

        self.ai_confidence_histogram = self.meter.create_histogram(
            name="ai_confidence_score",
            description="AI confidence scores"
        )

        self.ai_response_time_histogram = self.meter.create_histogram(
            name="ai_response_time_ms",
            description="AI response generation time in milliseconds"
        )

    def track_ai_response(self, intent: str, confidence: float, response_time_ms: int):
        """
        Track AI response metrics
        """
        self.ai_response_counter.add(1, {"intent": intent})
        self.ai_confidence_histogram.record(confidence, {"intent": intent})
        self.ai_response_time_histogram.record(response_time_ms, {"intent": intent})
```

---

## 15. Development Phases

[Updated to reflect Python services]

### Phase 1: Foundation (Weeks 1-4)

**Tasks**:
1. Set up Azure infrastructure (AKS, PostgreSQL, Redis, Blob Storage)
2. Initialize monorepo with Node.js and Python services
3. Implement Chat Service (NestJS)
4. Implement Message Service (NestJS)
5. Build basic Customer Chat Widget
6. Set up Real-time Service (Socket.io)
7. Configure Azure Blob Storage for file uploads

### Phase 2: AI Integration (Weeks 5-8)

**Tasks**:
1. Build AI Orchestrator Service (Python/FastAPI) ✓
2. Implement Intent Classifier (Python)
3. Create Product Expert Agent (Python + Anthropic SDK)
4. Create Order Support Agent (Python)
5. Implement Integration Service (NestJS)
6. Set up Kafka or Azure Event Hubs
7. Implement Analytics Service foundation (Python)

### Phase 3: Advanced Python Services (Weeks 9-12)

**Tasks**:
1. Complete Analytics Service (Python + Pandas)
2. Build Moderation Service (Python + spaCy)
3. Implement comprehensive metrics calculation
4. Create report generation system
5. Set up data pipelines for analytics
6. Integrate Application Insights

### Phase 4-6: Same as previous version

---

## Appendix: Environment Variables

```bash
# Azure Services
AZURE_SUBSCRIPTION_ID=your-subscription-id
AZURE_RESOURCE_GROUP=seller-chat-prod

# Azure Database for PostgreSQL
AZURE_POSTGRES_HOST=seller-chat-db.postgres.database.azure.com
AZURE_POSTGRES_PORT=5432
AZURE_POSTGRES_DATABASE=seller_chat
AZURE_POSTGRES_USER=dbadmin@seller-chat-db
AZURE_POSTGRES_PASSWORD=your-password
AZURE_POSTGRES_SSL_CERT=/path/to/cert.pem

# Azure Cache for Redis
AZURE_REDIS_HOST=seller-chat-redis.redis.cache.windows.net
AZURE_REDIS_PORT=6380
AZURE_REDIS_KEY=your-redis-key

# Azure Blob Storage
AZURE_STORAGE_CONNECTION_STRING=DefaultEndpointsProtocol=https;AccountName=...
AZURE_STORAGE_CONTAINER_NAME=chat-attachments

# Azure Container Registry
ACR_NAME=sellerchatacrprod
ACR_LOGIN_SERVER=sellerchatacrprod.azurecr.io

# Azure Monitor
APPLICATIONINSIGHTS_CONNECTION_STRING=InstrumentationKey=...

# Python Services
ANTHROPIC_API_KEY=your-anthropic-key
INTEGRATION_SERVICE_URL=http://integration-service:3005
ANALYTICS_SERVICE_URL=http://analytics-service:3006
```

---

**End of Implementation Specification v2.0**

*This document reflects the hybrid Node.js/Python architecture and Azure cloud platform.*
