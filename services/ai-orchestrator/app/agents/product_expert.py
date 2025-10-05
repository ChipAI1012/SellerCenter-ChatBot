import logging
from typing import List, Dict, Any
from anthropic import Anthropic
from app.config import settings

logger = logging.getLogger(__name__)


class ProductExpertAgent:
    """
    Product Expert Agent - Handles product inquiries, availability, and recommendations
    """

    def __init__(self, seller_id: str):
        self.seller_id = seller_id
        self.client = Anthropic(api_key=settings.ANTHROPIC_API_KEY)
        self.model = settings.CLAUDE_MODEL
        self.max_tokens = settings.CLAUDE_MAX_TOKENS

    def build_system_prompt(self) -> str:
        """
        Build system prompt for product expert agent
        """
        return """You are a helpful product expert for an e-commerce store. Your job is to help customers with:

1. Product inquiries (features, specifications, compatibility)
2. Product availability and inventory checks
3. Product recommendations based on customer needs
4. Pricing information

Guidelines:
- Be friendly, professional, and concise
- Provide accurate information based on available data
- If you're unsure about something, admit it rather than guessing
- If a question is outside your scope (refunds, complaints, complex issues), politely indicate that a human agent can better assist
- Keep responses under 3 paragraphs unless more detail is specifically requested

Your goal is to provide helpful, accurate information while maintaining a positive customer experience."""

    async def handle_message(
        self, message: str, history: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Process a message and generate response
        """
        try:
            # Format conversation history
            messages = self.format_conversation_history(history)
            messages.append({"role": "user", "content": message})

            # Call Claude API
            response = self.client.messages.create(
                model=self.model,
                max_tokens=self.max_tokens,
                system=self.build_system_prompt(),
                messages=messages,
            )

            # Extract response content
            content = response.content[0].text if response.content else ""

            # Calculate confidence
            confidence = self.calculate_confidence(content)

            logger.info(
                f"Product expert response generated",
                extra={
                    "seller_id": self.seller_id,
                    "confidence": confidence,
                    "response_length": len(content),
                },
            )

            return {
                "content": content,
                "confidence": confidence,
                "agent_type": "product_expert",
                "tools_used": [],  # TODO: Implement tool calling
            }

        except Exception as e:
            logger.error(f"Error in product expert agent: {str(e)}", exc_info=True)
            raise

    def format_conversation_history(self, messages: List[Dict[str, Any]]) -> List[Dict[str, str]]:
        """
        Format conversation history for Claude API
        """
        formatted = []
        for msg in messages[-10:]:  # Last 10 messages
            role = "user" if msg.get("sender_type") == "customer" else "assistant"
            formatted.append({"role": role, "content": msg.get("content", "")})

        return formatted

    def calculate_confidence(self, response: str) -> float:
        """
        Calculate confidence score for the response
        """
        confidence = 0.8

        # Check for uncertainty phrases
        uncertainty_phrases = [
            "i'm not sure",
            "i don't know",
            "might be",
            "possibly",
            "unclear",
            "not certain",
        ]

        response_lower = response.lower()
        if any(phrase in response_lower for phrase in uncertainty_phrases):
            confidence *= 0.6

        # Check response length (too short might indicate uncertainty)
        if len(response) < 50:
            confidence *= 0.8

        # Check for positive indicators
        positive_indicators = ["available", "in stock", "yes", "feature", "specification"]
        if any(indicator in response_lower for indicator in positive_indicators):
            confidence = min(confidence + 0.1, 1.0)

        return round(confidence, 2)
