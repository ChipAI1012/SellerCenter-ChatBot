'use client';

import { useEffect, useState, useRef } from 'react';
import { X, Send, Loader2 } from 'lucide-react';
import { useChatStore } from '@/lib/store';
import { useWebSocket } from '@/hooks/useWebSocket';
import { formatDistanceToNow } from 'date-fns';

interface ChatWidgetProps {
  customerId: string;
  sellerId: string;
  onClose: () => void;
}

export default function ChatWidget({ customerId, sellerId, onClose }: ChatWidgetProps) {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    conversation,
    messages,
    isConnected,
    sendMessage,
    loadConversation,
    createConversation,
  } = useChatStore();

  const { connect, disconnect } = useWebSocket(customerId);

  useEffect(() => {
    initializeChat();
    return () => disconnect();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const initializeChat = async () => {
    try {
      // Check if there's an existing conversation
      const response = await fetch(
        `http://localhost:3001/api/v1/conversations?customerId=${customerId}&sellerId=${sellerId}&status=open`
      );
      const data = await response.json();

      if (data.data && data.data.length > 0) {
        // Load existing conversation
        await loadConversation(data.data[0].id);
      } else {
        // Create new conversation
        await createConversation({
          sellerId,
          customerId,
          channel: 'web',
          priority: 'normal',
        });
      }

      // Connect to WebSocket
      connect();
    } catch (error) {
      console.error('Failed to initialize chat:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!message.trim() || !conversation) return;

    const messageText = message.trim();
    setMessage('');

    try {
      await sendMessage(conversation.id, {
        senderId: customerId,
        senderType: 'customer',
        content: messageText,
        contentType: 'text',
      });
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (isLoading) {
    return (
      <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-lg shadow-2xl flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-lg shadow-2xl flex flex-col">
      {/* Header */}
      <div className="bg-blue-600 text-white p-4 rounded-t-lg flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Chat Support</h3>
          <p className="text-sm text-blue-100">
            {isConnected ? '● Online' : '○ Connecting...'}
          </p>
        </div>
        <button
          onClick={onClose}
          className="hover:bg-blue-700 p-1 rounded transition-colors"
          aria-label="Close chat"
        >
          <X size={20} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            <p className="mb-2">👋 Welcome!</p>
            <p className="text-sm">Send a message to start the conversation</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.senderType === 'customer' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-3 ${
                  msg.senderType === 'customer'
                    ? 'bg-blue-600 text-white'
                    : msg.senderType === 'ai'
                    ? 'bg-purple-100 text-purple-900'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                <div
                  className={`text-xs mt-1 ${
                    msg.senderType === 'customer' ? 'text-blue-100' : 'text-gray-500'
                  }`}
                >
                  {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true })}
                  {msg.isAiGenerated && ' • AI Response'}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            className="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSend}
            disabled={!message.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white p-2 rounded-lg transition-colors"
            aria-label="Send message"
          >
            <Send size={20} />
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Powered by AI • Responses may take a few seconds
        </p>
      </div>
    </div>
  );
}
