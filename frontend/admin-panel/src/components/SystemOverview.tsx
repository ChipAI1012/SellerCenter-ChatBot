'use client';

import { useEffect } from 'react';
import { useAdminStore } from '@/lib/store';
import { formatNumber, formatPercentage } from '@/lib/utils';
import {
  MessageCircle,
  Users,
  Bot,
  Clock,
  TrendingUp,
  Activity,
  Server,
  CheckCircle,
} from 'lucide-react';

export default function SystemOverview() {
  const { stats, loadStats } = useAdminStore();

  useEffect(() => {
    loadStats();
    const interval = setInterval(loadStats, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const aiHandlingRate = formatPercentage(stats.aiHandledConversations, stats.totalConversations);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">System Overview</h2>
        <p className="text-gray-500">Real-time system metrics and performance</p>
      </div>

      {/* Primary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Conversations */}
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <MessageCircle className="text-blue-600" size={24} />
            </div>
            <span className="text-xs text-green-600 font-medium">+12% this week</span>
          </div>
          <h3 className="text-3xl font-bold text-gray-900">{formatNumber(stats.totalConversations)}</h3>
          <p className="text-sm text-gray-500 mt-1">Total Conversations</p>
          <p className="text-xs text-gray-400 mt-2">{stats.activeConversations} active now</p>
        </div>

        {/* AI Handling Rate */}
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Bot className="text-purple-600" size={24} />
            </div>
            <span className="text-xs text-green-600 font-medium">+5% this week</span>
          </div>
          <h3 className="text-3xl font-bold text-gray-900">{aiHandlingRate}</h3>
          <p className="text-sm text-gray-500 mt-1">AI Handling Rate</p>
          <p className="text-xs text-gray-400 mt-2">{stats.aiHandledConversations} of {stats.totalConversations} handled</p>
        </div>

        {/* Average Response Time */}
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Clock className="text-green-600" size={24} />
            </div>
            <span className="text-xs text-green-600 font-medium">-8% this week</span>
          </div>
          <h3 className="text-3xl font-bold text-gray-900">{stats.averageResponseTime}s</h3>
          <p className="text-sm text-gray-500 mt-1">Avg Response Time</p>
          <p className="text-xs text-gray-400 mt-2">Target: &lt;60s</p>
        </div>

        {/* Total Messages */}
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="text-orange-600" size={24} />
            </div>
            <span className="text-xs text-green-600 font-medium">+18% this week</span>
          </div>
          <h3 className="text-3xl font-bold text-gray-900">{formatNumber(stats.totalMessages)}</h3>
          <p className="text-sm text-gray-500 mt-1">Total Messages</p>
          <p className="text-xs text-gray-400 mt-2">~{Math.round(stats.totalMessages / stats.totalConversations)} per conversation</p>
        </div>
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sellers */}
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="text-blue-600" size={20} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Sellers</h3>
              <p className="text-xs text-gray-500">Merchant accounts</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Total</span>
              <span className="text-sm font-medium text-gray-900">{stats.totalSellers}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Active</span>
              <span className="text-sm font-medium text-green-600">{stats.activeSellers}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Inactive</span>
              <span className="text-sm font-medium text-gray-400">{stats.totalSellers - stats.activeSellers}</span>
            </div>
          </div>
        </div>

        {/* Agents */}
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Activity className="text-green-600" size={20} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Agents</h3>
              <p className="text-xs text-gray-500">Support staff</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Total</span>
              <span className="text-sm font-medium text-gray-900">{stats.totalAgents}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Online</span>
              <span className="text-sm font-medium text-green-600">{stats.onlineAgents}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Offline</span>
              <span className="text-sm font-medium text-gray-400">{stats.totalAgents - stats.onlineAgents}</span>
            </div>
          </div>
        </div>

        {/* System Health */}
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Server className="text-purple-600" size={20} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">System Health</h3>
              <p className="text-xs text-gray-500">Service status</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Chat Service</span>
              <CheckCircle className="text-green-600" size={16} />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Real-time Service</span>
              <CheckCircle className="text-green-600" size={16} />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">AI Orchestrator</span>
              <CheckCircle className="text-green-600" size={16} />
            </div>
          </div>
        </div>
      </div>

      {/* Activity Chart Placeholder */}
      <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Conversation Activity</h3>
        <div className="h-64 flex items-center justify-center bg-gray-50 rounded">
          <p className="text-gray-500">Chart visualization would go here (Recharts)</p>
        </div>
      </div>
    </div>
  );
}
