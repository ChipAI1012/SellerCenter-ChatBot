'use client';

import { useEffect, useState } from 'react';
import { useDashboardStore } from '@/lib/store';
import { useWebSocket } from '@/hooks/useWebSocket';
import ConversationList from '@/components/ConversationList';
import ChatInterface from '@/components/ChatInterface';
import CustomerInfoPanel from '@/components/CustomerInfoPanel';
import { MessageCircle, Users, CheckCircle, Clock, Menu, X } from 'lucide-react';

// Mock seller/agent data for demo - using real IDs from database
const MOCK_AGENT = {
  id: '9c388678-3730-4c88-a9f6-a4690128d296', // John Smith agent ID
  sellerId: 'b5a008c9-68b2-48ee-8c69-603ddd7662de', // TechFlow Electronics seller ID
  name: 'Sara Wilson',
  email: 'sara@techflow.com',
  role: 'agent',
  status: 'online',
};

export default function Dashboard() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { setCurrentAgent, conversations, isConnected, selectedConversation } = useDashboardStore();
  const { joinConversation } = useWebSocket(MOCK_AGENT.id);

  useEffect(() => {
    setCurrentAgent(MOCK_AGENT);
  }, []);

  // Join conversation room when a conversation is selected
  useEffect(() => {
    if (selectedConversation) {
      console.log('Joining conversation room:', selectedConversation.id);
      joinConversation(selectedConversation.id);
    }
  }, [selectedConversation?.id]);

  const stats = {
    total: conversations.length,
    open: conversations.filter((c) => c.status === 'open').length,
    pending: conversations.filter((c) => c.status === 'pending').length,
    resolved: conversations.filter((c) => c.status === 'resolved').length,
  };

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Top Navigation */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-md"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <MessageCircle className="text-white" size={20} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Seller Dashboard</h1>
                <p className="text-sm text-gray-500">TechFlow Electronics</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full ${
                  isConnected ? 'bg-green-500' : 'bg-gray-400'
                }`}
              />
              <span className="text-sm text-gray-600">
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                {MOCK_AGENT.name[0]}
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-gray-900">{MOCK_AGENT.name}</p>
                <p className="text-xs text-gray-500">{MOCK_AGENT.role}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <MessageCircle size={16} className="text-gray-600" />
              <span className="text-xs text-gray-600">Total</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle size={16} className="text-green-600" />
              <span className="text-xs text-green-600">Open</span>
            </div>
            <p className="text-2xl font-bold text-green-700">{stats.open}</p>
          </div>
          <div className="bg-yellow-50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Clock size={16} className="text-yellow-600" />
              <span className="text-xs text-yellow-600">Pending</span>
            </div>
            <p className="text-2xl font-bold text-yellow-700">{stats.pending}</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Users size={16} className="text-blue-600" />
              <span className="text-xs text-blue-600">Resolved</span>
            </div>
            <p className="text-2xl font-bold text-blue-700">{stats.resolved}</p>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Conversation List - Left Sidebar */}
        <div className="w-80 flex-shrink-0 h-full">
          <ConversationList sellerId={MOCK_AGENT.sellerId} />
        </div>

        {/* Chat Interface - Center - Takes most of the space */}
        <div className="flex-1 h-full">
          <ChatInterface agentId={MOCK_AGENT.id} />
        </div>

        {/* Customer Info - Right Sidebar */}
        <div className="w-80 flex-shrink-0 h-full">
          <CustomerInfoPanel />
        </div>
      </div>
    </div>
  );
}
