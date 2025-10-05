'use client';

import { useDashboardStore } from '@/lib/store';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Package,
  MessageCircle,
  Bot,
  Clock,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function CustomerInfoPanel() {
  const { selectedConversation } = useDashboardStore();

  if (!selectedConversation) {
    return (
      <div className="w-80 bg-white border-l border-gray-200 p-6">
        <div className="text-center text-gray-500">
          <User size={48} className="mx-auto mb-2 text-gray-400" />
          <p className="text-sm">Select a conversation to view customer details</p>
        </div>
      </div>
    );
  }

  const { customer } = selectedConversation;

  return (
    <div className="w-80 bg-white border-l border-gray-200 overflow-y-auto">
      {/* Customer Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-semibold mb-3">
            {customer?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <h3 className="text-lg font-semibold text-gray-900">{customer?.name || 'Unknown'}</h3>
          <p className="text-sm text-gray-500">{customer?.email}</p>
        </div>
      </div>

      {/* Contact Information */}
      <div className="p-6 border-b border-gray-200">
        <h4 className="text-sm font-semibold text-gray-900 mb-3">Contact Information</h4>
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <Mail size={16} className="text-gray-400 mt-0.5" />
            <div>
              <p className="text-xs text-gray-500">Email</p>
              <p className="text-sm text-gray-900">{customer?.email || 'N/A'}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone size={16} className="text-gray-400 mt-0.5" />
            <div>
              <p className="text-xs text-gray-500">Phone</p>
              <p className="text-sm text-gray-900">Not available</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin size={16} className="text-gray-400 mt-0.5" />
            <div>
              <p className="text-xs text-gray-500">Location</p>
              <p className="text-sm text-gray-900">Not available</p>
            </div>
          </div>
        </div>
      </div>

      {/* Conversation Details */}
      <div className="p-6 border-b border-gray-200">
        <h4 className="text-sm font-semibold text-gray-900 mb-3">Conversation Details</h4>
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <MessageCircle size={16} className="text-gray-400 mt-0.5" />
            <div>
              <p className="text-xs text-gray-500">Channel</p>
              <p className="text-sm text-gray-900 capitalize">{selectedConversation.channel}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock size={16} className="text-gray-400 mt-0.5" />
            <div>
              <p className="text-xs text-gray-500">Started</p>
              <p className="text-sm text-gray-900">
                {formatDistanceToNow(new Date(selectedConversation.lastMessageAt), {
                  addSuffix: true,
                })}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <User size={16} className="text-gray-400 mt-0.5" />
            <div>
              <p className="text-xs text-gray-500">Priority</p>
              <p className="text-sm text-gray-900 capitalize">
                {selectedConversation.priority}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* AI Handling */}
      {selectedConversation.aiHandled && (
        <div className="p-6 border-b border-gray-200">
          <h4 className="text-sm font-semibold text-gray-900 mb-3">AI Assistance</h4>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Bot size={16} className="text-purple-600 mt-0.5" />
              <div>
                <p className="text-xs text-gray-500">AI Handled</p>
                <p className="text-sm text-gray-900">
                  Yes ({selectedConversation.aiTurnCount}{' '}
                  {selectedConversation.aiTurnCount === 1 ? 'response' : 'responses'})
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Orders */}
      <div className="p-6 border-b border-gray-200">
        <h4 className="text-sm font-semibold text-gray-900 mb-3">Recent Orders</h4>
        <div className="space-y-2">
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-gray-900">#ORD-12345</span>
              <span className="text-xs text-green-600">Delivered</span>
            </div>
            <p className="text-xs text-gray-500">Gaming Headset • $129.99</p>
            <p className="text-xs text-gray-400 mt-1">3 days ago</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-gray-900">#ORD-12344</span>
              <span className="text-xs text-blue-600">Shipped</span>
            </div>
            <p className="text-xs text-gray-500">Mechanical Keyboard • $89.99</p>
            <p className="text-xs text-gray-400 mt-1">1 week ago</p>
          </div>
        </div>
      </div>

      {/* Tags */}
      <div className="p-6">
        <h4 className="text-sm font-semibold text-gray-900 mb-3">Tags</h4>
        <div className="flex flex-wrap gap-2">
          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">VIP</span>
          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
            Repeat Customer
          </span>
          <button className="px-2 py-1 border border-dashed border-gray-300 text-gray-500 text-xs rounded hover:border-gray-400">
            + Add tag
          </button>
        </div>
      </div>
    </div>
  );
}
