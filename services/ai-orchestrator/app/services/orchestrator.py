import logging
from typing import Dict, Any, List
from app.config import settings
from app.agents.product_expert import ProductExpertAgent

logger = logging.getLogger(__name__)


class AIOrchestrator:
    """
    Orchestrates AI agent selection and message processing
    """

    def __init__(self):
        self.agent_pool: Dict[str, Any] = {}
        self.confidence_threshold = settings.AI_CONFIDENCE_THRESHOLD

    async def process_message(
        self,
        conversation_id: str,
        message: str,
        seller_id: str,
        customer_id: str,
        history: List[Dict[str, Any]],
        context: Dict[str, Any],
    ) -> Dict[str, Any]:
        """
        Process a message and determine AI response
        """
        try:
            # 1. Classify intent
            intent = await self.classify_intent(message)
            logger.info(f"Intent classified: {intent['type']} (confidence: {intent['confidence']})")

            # 2. Check if AI should handle
            should_handle = await self.should_ai_handle(
                context=context,
                intent=intent,
                history_count=len(history),
            )

            if not should_handle:
                return {
                    "should_respond": False,
                    "reason": "route_to_human",
                }

            # 3. Route to appropriate agent
            agent = await self.get_agent(seller_id, intent)

            # 4. Execute agent
            result = await agent.handle_message(message, history)

            # 5. Validate response quality
            quality = self.validate_response(result, context)

            # 6. Make decision
            if quality["confidence"] >= 0.85:
                return {
                    "should_respond": True,
                    "response": result["content"],
                    "confidence": quality["confidence"],
                    "intent": intent["type"],
                    "agent_type": result.get("agent_type", "product_expert"),
                    "tools_used": result.get("tools_used", []),
                }
            elif quality["confidence"] >= 0.7:
                return {
                    "should_respond": False,
                    "reason": "low_confidence",
                    "response": result["content"],  # Draft for human review
                    "confidence": quality["confidence"],
                }
            else:
                return {
                    "should_respond": False,
                    "reason": "escalate_to_human",
                    "confidence": quality["confidence"],
                }

        except Exception as e:
            logger.error(f"Error in orchestrator: {str(e)}", exc_info=True)
            return {
                "should_respond": False,
                "reason": "error",
            }

    async def classify_intent(self, message: str) -> Dict[str, Any]:
        """
        Classify the intent of a message
        """
        message_lower = message.lower()

        # Simple rule-based classification
        if any(word in message_lower for word in ["price", "cost", "how much"]):
            return {"type": "pricing_inquiry", "confidence": 0.9}

        if any(word in message_lower for word in ["stock", "available", "availability"]):
            return {"type": "availability_check", "confidence": 0.9}

        if any(word in message_lower for word in ["order", "tracking", "shipment", "delivery"]):
            return {"type": "order_inquiry", "confidence": 0.9}

        if any(word in message_lower for word in ["refund", "return"]):
            return {"type": "refund_request", "confidence": 0.85}

        return {"type": "general_inquiry", "confidence": 0.7}

    async def should_ai_handle(
        self, context: Dict[str, Any], intent: Dict[str, Any], history_count: int
    ) -> bool:
        """
        Determine if AI should handle this message
        """
        # Check if AI is enabled for this seller
        ai_settings = context.get("seller", {}).get("chatSettings", {}).get("ai", {})
        if not ai_settings.get("enabled", False):
            return False

        # Check max AI turns
        max_turns = ai_settings.get("maxAutoResponses", settings.AI_MAX_TURNS)
        ai_turn_count = context.get("aiTurnCount", 0)
        if ai_turn_count >= max_turns:
            return False

        # Never auto-respond to sensitive intents
        sensitive_intents = ["refund_request", "complaint", "legal_inquiry"]
        if intent["type"] in sensitive_intents:
            return False

        return True

    async def get_agent(self, seller_id: str, intent: Dict[str, Any]):
        """
        Get or create appropriate agent for the intent
        """
        agent_key = f"{seller_id}-{intent['type']}"

        if agent_key not in self.agent_pool:
            # Create new agent based on intent
            if intent["type"] in ["product_inquiry", "availability_check", "pricing_inquiry"]:
                self.agent_pool[agent_key] = ProductExpertAgent(seller_id)
            else:
                # Default to product expert for now
                self.agent_pool[agent_key] = ProductExpertAgent(seller_id)

        return self.agent_pool[agent_key]

    def validate_response(self, result: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Validate response quality
        """
        confidence = result.get("confidence", 0.8)

        # Check for uncertainty phrases
        uncertainty_phrases = ["i'm not sure", "i don't know", "might be", "possibly", "unclear"]
        content = result.get("content", "").lower()

        if any(phrase in content for phrase in uncertainty_phrases):
            confidence *= 0.6

        # Boost confidence if tools were used
        if result.get("tools_used"):
            confidence = min(confidence + 0.1, 1.0)

        return {
            "confidence": confidence,
            "has_hallucination": False,
            "is_policy_compliant": True,
            "is_helpful": True,
        }
