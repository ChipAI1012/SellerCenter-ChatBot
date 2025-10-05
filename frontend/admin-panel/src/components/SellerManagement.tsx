'use client';

import { useEffect, useState } from 'react';
import { useAdminStore } from '@/lib/store';
import { getTierColor, getStatusColor } from '@/lib/utils';
import { Building2, Search, Edit, Trash2, Plus, Settings } from 'lucide-react';

export default function SellerManagement() {
  const { sellers, selectedSeller, loadSellers, setSelectedSeller } = useAdminStore();
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadSellers();
  }, []);

  const filteredSellers = sellers.filter(
    (seller) =>
      seller.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      seller.externalSellerId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Seller Management</h2>
          <p className="text-gray-500">Manage merchant accounts and settings</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Plus size={20} />
          Add Seller
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search sellers by name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Sellers Table */}
      <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Seller</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tier</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">AI Settings</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredSellers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                  <Building2 size={48} className="mx-auto mb-2 text-gray-400" />
                  <p>No sellers found</p>
                </td>
              </tr>
            ) : (
              filteredSellers.map((seller) => (
                <tr
                  key={seller.id}
                  className={`hover:bg-gray-50 cursor-pointer ${
                    selectedSeller?.id === seller.id ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => setSelectedSeller(seller)}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-semibold">
                        {seller.companyName[0]}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{seller.companyName}</p>
                        <p className="text-sm text-gray-500">Joined {new Date(seller.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <code className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
                      {seller.externalSellerId}
                    </code>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${getTierColor(seller.tier)}`}>
                      {seller.tier}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${getStatusColor(seller.status)}`}>
                      {seller.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm">
                      {seller.chatSettings?.ai?.enabled ? (
                        <span className="text-green-600">✓ Enabled</span>
                      ) : (
                        <span className="text-gray-400">✗ Disabled</span>
                      )}
                      {seller.chatSettings?.ai?.enabled && (
                        <span className="text-gray-500 ml-2">
                          (Max: {seller.chatSettings.ai.maxAutoResponses})
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSeller(seller);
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
                        className="p-2 hover:bg-gray-100 rounded"
                        title="Settings"
                      >
                        <Settings size={16} className="text-gray-600" />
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

      {/* Selected Seller Details */}
      {selectedSeller && (
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Seller Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Company Name</label>
              <p className="text-gray-900 mt-1">{selectedSeller.companyName}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">External ID</label>
              <p className="text-gray-900 mt-1">{selectedSeller.externalSellerId}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Tier</label>
              <p className="text-gray-900 mt-1 capitalize">{selectedSeller.tier}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Status</label>
              <p className="text-gray-900 mt-1 capitalize">{selectedSeller.status}</p>
            </div>
            <div className="col-span-2">
              <label className="text-sm font-medium text-gray-700">AI Configuration</label>
              <div className="mt-2 p-4 bg-gray-50 rounded">
                <pre className="text-sm text-gray-700">
                  {JSON.stringify(selectedSeller.chatSettings, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
