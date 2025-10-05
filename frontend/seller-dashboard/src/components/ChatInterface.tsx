'use client';

import { useState, useRef, useEffect } from 'react';
import { useDashboardStore } from '@/lib/store';
import { Send, Paperclip, Smile, MoreVertical, Bot, User, AlertCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface ChatInterfaceProps {
  agentId: string;
}

export default function ChatInterface({ agentId }: ChatInterfaceProps) {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    selectedConversation,
    messages,
    sendMessage,
    updateConversationStatus,
  } = useDashboardStore();

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async () => {
    if (!message.trim() || !selectedConversation) return;

    const messageText = message.trim();
    setMessage('');

    try {
      await sendMessage(selectedConversation.id, {
        senderId: agentId,
        senderType: 'agent',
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

  const handleStatusChange = async (status: string) => {
    if (!selectedConversation) return;

    try {
      await updateConversationStatus(selectedConversation.id, status);
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  if (!selectedConversation) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <Send className="text-gray-400" size={32} />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No conversation selected</h3>
          <p className="text-sm text-gray-500">
            Select a conversation from the list to start chatting
          </p>
        </div>
      </div>
    );
  }

  const conversationMessages = messages.filter(
    (msg) => msg.conversationId === selectedConversation.id
  );

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
            {selectedConversation.customer?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">
              {selectedConversation.customer?.name || 'Unknown Customer'}
            </h3>
            <p className="text-sm text-gray-500">{selectedConversation.customer?.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedConversation.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="px-3 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="open">Open</option>
            <option value="pending">Pending</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
          <button className="p-2 hover:bg-gray-100 rounded-md">
            <MoreVertical size={20} className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* AI Handoff Notice */}
      {selectedConversation.aiHandled && selectedConversation.aiTurnCount > 0 && (
        <div className="p-3 bg-purple-50 border-b border-purple-100 flex items-center gap-2">
          <AlertCircle size={16} className="text-purple-600" />
          <p className="text-sm text-purple-900">
            This conversation was handled by AI ({selectedConversation.aiTurnCount}{' '}
            {selectedConversation.aiTurnCount === 1 ? 'message' : 'messages'})
          </p>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {conversationMessages.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            <p className="mb-2">No messages yet</p>
            <p className="text-sm">Start the conversation with this customer</p>
          </div>
        ) : (
          conversationMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.senderType === 'agent' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[70%] rounded-lg p-3 ${
                  msg.senderType === 'agent'
                    ? 'bg-blue-600 text-white'
                    : msg.senderType === 'ai'
                    ? 'bg-purple-100 text-purple-900 border border-purple-200'
                    : msg.senderType === 'customer'
                    ? 'bg-white text-gray-900 border border-gray-200'
                    : 'bg-yellow-50 text-yellow-900 border border-yellow-200'
                }`}
              >
                {msg.senderType === 'ai' && (
                  <div className="flex items-center gap-1 mb-1">
                    <Bot size={14} className="text-purple-600" />
                    <span className="text-xs font-medium text-purple-700">AI Assistant</span>
                  </div>
                )}
                {msg.senderType === 'system' && (
                  <div className="flex items-center gap-1 mb-1">
                    <AlertCircle size={14} className="text-yellow-600" />
                    <span className="text-xs font-medium text-yellow-700">System</span>
                  </div>
                )}
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                <div
                  className={`text-xs mt-1 flex items-center gap-2 ${
                    msg.senderType === 'agent' ? 'text-blue-100' : 'text-gray-500'
                  }`}
                >
                  <span>
                    {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true })}
                  </span>
                  {msg.isAiGenerated && msg.senderType === 'ai' && (msg as any).aiConfidence && (
                    <span className="text-purple-600">
                      • Confidence: {(Number((msg as any).aiConfidence) || 0.85).toFixed(2)}
                    </span>
                  )}
                  {msg.readAt && <span>• Read</span>}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 p-4 bg-white">
        <div className="flex items-end gap-2">
          <button className="p-2 hover:bg-gray-100 rounded-md transition-colors">
            <Paperclip size={20} className="text-gray-600" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-md transition-colors">
            <Smile size={20} className="text-gray-600" />
          </button>
          <div className="flex-1 relative">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              rows={1}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              style={{ minHeight: '40px', maxHeight: '120px' }}
            />
          </div>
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
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
