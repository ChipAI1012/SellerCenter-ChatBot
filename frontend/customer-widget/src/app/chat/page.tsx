'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, Info, MoreVertical, Paperclip, Smile, Send, Circle } from 'lucide-react';
import { useChatStore } from '@/lib/store';
import { useWebSocket } from '@/hooks/useWebSocket';
import { formatDistanceToNow, format } from 'date-fns';

// Mock customer ID - in production, get from auth
const CUSTOMER_ID = 'b32c13d8-2e07-4249-801e-d3b72df7e753';

export default function ChatPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [message, setMessage] = useState('');
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<any[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    conversation,
    messages,
    isConnected,
    sendMessage: sendMsg,
    loadConversation,
  } = useChatStore();

  const { connect, joinConversation } = useWebSocket(CUSTOMER_ID);

  useEffect(() => {
    loadConversations();
    connect();
  }, []);

  useEffect(() => {
    if (conversations.length > 0 && !activeConversationId) {
      setActiveConversationId(conversations[0].id);
      loadConversation(conversations[0].id);
    }
  }, [conversations]);

  // Join conversation room when active conversation changes
  useEffect(() => {
    if (activeConversationId) {
      console.log('Joining conversation room:', activeConversationId);
      joinConversation(activeConversationId);
    }
  }, [activeConversationId]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversations = async () => {
    try {
      const response = await fetch(
        `http://localhost:3001/api/v1/conversations?customerId=${CUSTOMER_ID}`
      );
      const data = await response.json();
      setConversations(data.data || []);
    } catch (error) {
      console.error('Failed to load conversations:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim() || !activeConversationId) return;

    const messageText = message.trim();
    setMessage('');

    try {
      await sendMsg(activeConversationId, {
        senderId: CUSTOMER_ID,
        senderType: 'customer',
        content: messageText,
        contentType: 'text',
      });
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const filteredConversations = conversations.filter((conv) =>
    conv.seller?.companyName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeConv = conversations.find((c) => c.id === activeConversationId);
  const seller = activeConv?.seller;

  return (
    <div className="flex h-screen bg-white">
      {/* Left Sidebar - Conversation List */}
      <div className="w-[480px] border-r flex flex-col">
        {/* Header */}
        <div className="bg-blue-600 text-white p-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <Info className="text-blue-600" size={20} />
            </div>
            <h1 className="text-xl font-semibold">My Marketplace Chats</h1>
          </div>
        </div>

        {/* Search */}
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search merchants..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Conversations */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.map((conv) => (
            <div
              key={conv.id}
              onClick={() => {
                setActiveConversationId(conv.id);
                loadConversation(conv.id);
              }}
              className={`flex items-center gap-3 p-4 cursor-pointer transition-colors border-l-4 ${
                activeConversationId === conv.id
                  ? 'bg-blue-50 border-l-blue-600'
                  : 'border-l-transparent hover:bg-gray-50'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold flex-shrink-0">
                {conv.seller?.companyName?.substring(0, 2).toUpperCase() || 'UN'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-semibold text-gray-900 truncate">
                    {conv.seller?.companyName || 'Unknown Seller'}
                  </h3>
                  <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                    {conv.lastMessageAt
                      ? format(new Date(conv.lastMessageAt), 'h:mm a')
                      : ''}
                  </span>
                </div>
                <p className="text-sm text-gray-600 truncate">
                  {conv._count?.messages > 0
                    ? `${conv._count.messages} message${conv._count.messages > 1 ? 's' : ''}`
                    : 'No messages yet'}
                </p>
              </div>
              {conv.status === 'open' && (
                <div className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center flex-shrink-0">
                  {conv._count?.messages || 0}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Right Side - Chat Area */}
      <div className="flex-1 flex flex-col">
        {activeConversationId && seller ? (
          <>
            {/* Chat Header */}
            <div className="border-b p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-green-600 flex items-center justify-center text-white font-semibold">
                  {seller.companyName?.substring(0, 2).toUpperCase() || 'UN'}
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">{seller.companyName}</h2>
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Circle size={8} className="fill-green-500 text-green-500" />
                    <span>Online - Usually replies within minutes</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="p-2 hover:bg-gray-100 rounded-lg">
                  <Search size={20} className="text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg">
                  <MoreVertical size={20} className="text-gray-600" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.senderType === 'customer' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] ${
                      msg.senderType === 'customer'
                        ? 'bg-white'
                        : 'bg-blue-600 text-white'
                    } rounded-lg p-4 shadow-sm`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    <p
                      className={`text-xs mt-2 ${
                        msg.senderType === 'customer' ? 'text-gray-500' : 'text-blue-100'
                      }`}
                    >
                      {format(new Date(msg.createdAt), 'h:mm a')}
                    </p>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-gray-200 rounded-lg px-4 py-3">
                    <p className="text-sm italic text-gray-600">{seller.companyName} is typing...</p>
                  </div>
                </div>
              )}
              {/* Scroll anchor - always scrolls to this element */}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="border-t p-4 bg-white">
              <div className="flex items-center gap-3">
                <button className="p-2 hover:bg-gray-100 rounded-lg">
                  <Paperclip size={20} className="text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg">
                  <Smile size={20} className="text-gray-600" />
                </button>
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder={`Type a message to ${seller.companyName}...`}
                  className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!message.trim()}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white p-3 rounded-full transition-colors"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <p>Select a conversation to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
}
