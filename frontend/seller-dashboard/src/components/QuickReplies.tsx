'use client';

import { useState } from 'react';
import { Zap, X } from 'lucide-react';

interface QuickReply {
  id: string;
  label: string;
  content: string;
  category: string;
}

const DEFAULT_REPLIES: QuickReply[] = [
  {
    id: '1',
    label: 'Thank you',
    content: 'Thank you for contacting us! How can I assist you today?',
    category: 'greeting',
  },
  {
    id: '2',
    label: 'Checking...',
    content: 'Let me check that for you. One moment please.',
    category: 'general',
  },
  {
    id: '3',
    label: 'In Stock',
    content: 'Yes, this item is currently in stock and ready to ship!',
    category: 'product',
  },
  {
    id: '4',
    label: 'Out of Stock',
    content: "I'm sorry, this item is currently out of stock. Would you like me to notify you when it's available?",
    category: 'product',
  },
  {
    id: '5',
    label: 'Shipping Info',
    content: 'Standard shipping takes 3-5 business days. Express shipping is available for 1-2 day delivery.',
    category: 'shipping',
  },
  {
    id: '6',
    label: 'Return Policy',
    content: 'We offer a 30-day return policy on all items. The product must be unused and in original packaging.',
    category: 'policy',
  },
  {
    id: '7',
    label: 'Resolved',
    content: "Great! I'm glad I could help. Is there anything else you need assistance with?",
    category: 'closing',
  },
  {
    id: '8',
    label: 'Closing',
    content: 'Thank you for shopping with us! Feel free to reach out if you have any other questions.',
    category: 'closing',
  },
];

interface QuickRepliesProps {
  onSelect: (content: string) => void;
}

export default function QuickReplies({ onSelect }: QuickRepliesProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = ['all', 'greeting', 'general', 'product', 'shipping', 'policy', 'closing'];

  const filteredReplies =
    selectedCategory === 'all'
      ? DEFAULT_REPLIES
      : DEFAULT_REPLIES.filter((reply) => reply.category === selectedCategory);

  return (
    <div className="relative">
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 bg-purple-100 text-purple-700 rounded-md hover:bg-purple-200 transition-colors text-sm font-medium"
      >
        <Zap size={16} />
        Quick Replies
      </button>

      {/* Quick Replies Panel */}
      {isOpen && (
        <div className="absolute bottom-full left-0 mb-2 w-96 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Quick Replies</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <X size={16} className="text-gray-500" />
            </button>
          </div>

          {/* Category Filter */}
          <div className="p-3 border-b border-gray-200">
            <div className="flex gap-2 overflow-x-auto">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1 text-xs rounded-md whitespace-nowrap transition-colors ${
                    selectedCategory === category
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Reply List */}
          <div className="max-h-80 overflow-y-auto">
            {filteredReplies.length === 0 ? (
              <div className="p-6 text-center text-gray-500 text-sm">
                No quick replies in this category
              </div>
            ) : (
              <div className="p-2 space-y-1">
                {filteredReplies.map((reply) => (
                  <button
                    key={reply.id}
                    onClick={() => {
                      onSelect(reply.content);
                      setIsOpen(false);
                    }}
                    className="w-full p-3 text-left hover:bg-gray-50 rounded-md transition-colors group"
                  >
                    <div className="flex items-start justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900">{reply.label}</span>
                      <span className="text-xs text-gray-500 capitalize">{reply.category}</span>
                    </div>
                    <p className="text-xs text-gray-600 line-clamp-2">{reply.content}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-gray-200 bg-gray-50">
            <button className="text-xs text-purple-600 hover:text-purple-700 font-medium">
              + Create new quick reply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
