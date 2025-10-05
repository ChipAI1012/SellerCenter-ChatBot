'use client';

import { useEffect, useState } from 'react';
import { useAdminStore } from '@/lib/store';
import { getStatusColor } from '@/lib/utils';
import { Users, Search, Edit, Trash2, Plus, UserCircle, Shield } from 'lucide-react';

export default function AgentManagement() {
  const { agents, selectedAgent, loadAgents, setSelectedAgent, sellers } = useAdminStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSellerId, setFilterSellerId] = useState<string>('all');

  useEffect(() => {
    loadAgents();
  }, []);

  const filteredAgents = agents.filter((agent) => {
    const matchesSearch =
      agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      agent.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSeller = filterSellerId === 'all' || agent.sellerId === filterSellerId;

    return matchesSearch && matchesSeller;
  });

  const getSellerName = (sellerId: string) => {
    const seller = sellers.find((s) => s.id === sellerId);
    return seller?.companyName || sellerId;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Agent Management</h2>
          <p className="text-gray-500">Manage support agents and permissions</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Plus size={20} />
          Add Agent
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 border border-gray-200 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search agents by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium text-gray-700">Filter by Seller:</label>
          <select
            value={filterSellerId}
            onChange={(e) => setFilterSellerId(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Sellers</option>
            {sellers.map((seller) => (
              <option key={seller.id} value={seller.id}>
                {seller.companyName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Agents Table */}
      <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Agent</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Seller</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Max Chats</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Auto-Assign</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredAgents.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                  <Users size={48} className="mx-auto mb-2 text-gray-400" />
                  <p>No agents found</p>
                </td>
              </tr>
            ) : (
              filteredAgents.map((agent) => (
                <tr
                  key={agent.id}
                  className={`hover:bg-gray-50 cursor-pointer ${
                    selectedAgent?.id === agent.id ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => setSelectedAgent(agent)}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {agent.name[0]}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{agent.name}</p>
                        <p className="text-sm text-gray-500">{agent.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-900">{getSellerName(agent.sellerId)}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {agent.role === 'supervisor' ? (
                        <Shield size={16} className="text-purple-600" />
                      ) : (
                        <UserCircle size={16} className="text-blue-600" />
                      )}
                      <span className="text-sm text-gray-900 capitalize">{agent.role}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${getStatusColor(agent.status)}`}>
                      {agent.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-900">{agent.maxConcurrentChats}</span>
                  </td>
                  <td className="px-6 py-4">
                    {agent.autoAssign ? (
                      <span className="text-green-600 text-sm">✓ Enabled</span>
                    ) : (
                      <span className="text-gray-400 text-sm">✗ Disabled</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAgent(agent);
                        }}
                        className="p-2 hover:bg-gray-100 rounded"
                        title="Edit"
                      >
                        <Edit size={16} className="text-gray-600" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                        className="p-2 hover:bg-red-100 rounded"
                        title="Delete"
                      >
                        <Trash2 size={16} className="text-red-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Selected Agent Details */}
      {selectedAgent && (
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Agent Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Name</label>
              <p className="text-gray-900 mt-1">{selectedAgent.name}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Email</label>
              <p className="text-gray-900 mt-1">{selectedAgent.email}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Role</label>
              <p className="text-gray-900 mt-1 capitalize">{selectedAgent.role}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Status</label>
              <p className="text-gray-900 mt-1 capitalize">{selectedAgent.status}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Seller</label>
              <p className="text-gray-900 mt-1">{getSellerName(selectedAgent.sellerId)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Max Concurrent Chats</label>
              <p className="text-gray-900 mt-1">{selectedAgent.maxConcurrentChats}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Auto-Assign</label>
              <p className="text-gray-900 mt-1">{selectedAgent.autoAssign ? 'Enabled' : 'Disabled'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
