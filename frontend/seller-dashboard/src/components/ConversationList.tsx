'use client';

import { useEffect } from 'react';
import { useDashboardStore } from '@/lib/store';
import { formatMessageTime, getStatusColor } from '@/lib/utils';
import { MessageCircle, Bot, User } from 'lucide-react';

interface ConversationListProps {
  sellerId: string;
}

export default function ConversationList({ sellerId }: ConversationListProps) {
  const {
    conversations,
    selectedConversation,
    loadConversations,
    setSelectedConversation,
    loadConversation,
  } = useDashboardStore();

  useEffect(() => {
    loadConversations(sellerId);

    // Poll for new conversations every 10 seconds
    const interval = setInterval(() => {
      loadConversations(sellerId);
    }, 10000);

    return () => clearInterval(interval);
  }, [sellerId]);

  const handleSelectConversation = async (conversationId: string) => {
    const conversation = conversations.find((c) => c.id === conversationId);
    if (conversation) {
      setSelectedConversation(conversation);
      await loadConversation(conversationId);
    }
  };

  const sortedConversations = [...conversations].sort((a, b) => {
    return new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime();
  });

  return (
    <div className="h-full flex flex-col bg-white border-r border-gray-200">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Conversations</h2>
        <p className="text-sm text-gray-500">{conversations.length} active</p>
      </div>

      {/* Filters */}
      <div className="p-4 border-b border-gray-200 space-y-2">
        <div className="flex gap-2">
          <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md">
            All
          </button>
          <button className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
            Open
          </button>
          <button className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
            Pending
          </button>
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto">
        {sortedConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <MessageCircle size={48} className="mb-2 text-gray-400" />
            <p className="text-sm">No conversations yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {sortedConversations.map((conversation) => (
              <button
                key={conversation.id}
                onClick={() => handleSelectConversation(conversation.id)}
                className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                  selectedConversation?.id === conversation.id ? 'bg-blue-50' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                      {conversation.customer?.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">
                        {conversation.customer?.name || 'Unknown Customer'}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {conversation.customer?.email}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">
                    {formatMessageTime(conversation.lastMessageAt)}
                  </span>
                </div>

                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded ${getStatusColor(
                        conversation.status
                      )}`}
                    >
                      {conversation.status}
                    </span>
                    {conversation.aiHandled && (
                      <span className="flex items-center gap-1 text-xs text-purple-600">
                        <Bot size={12} />
                        AI
                      </span>
                    )}
                    {conversation.assignedAgent && (
                      <span className="flex items-center gap-1 text-xs text-gray-600">
                        <User size={12} />
                        {conversation.assignedAgent.name}
                      </span>
                    )}
                  </div>
                  {(conversation.unreadCount || 0) > 0 && (
                    <span className="w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center">
                      {conversation.unreadCount}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
