import { create } from 'zustand';

interface SystemStats {
  totalConversations: number;
  activeConversations: number;
  totalMessages: number;
  aiHandledConversations: number;
  averageResponseTime: number;
  totalSellers: number;
  activeSellers: number;
  totalAgents: number;
  onlineAgents: number;
}

interface Seller {
  id: string;
  externalSellerId: string;
  companyName: string;
  tier: string;
  status: string;
  chatSettings: any;
  createdAt: string;
}

interface Agent {
  id: string;
  sellerId: string;
  name: string;
  email: string;
  role: string;
  status: string;
  maxConcurrentChats: number;
  autoAssign: boolean;
}

interface AdminStore {
  // System stats
  stats: SystemStats | null;
  loadStats: () => Promise<void>;

  // Sellers
  sellers: Seller[];
  selectedSeller: Seller | null;
  loadSellers: () => Promise<void>;
  setSelectedSeller: (seller: Seller | null) => void;
  updateSeller: (id: string, updates: Partial<Seller>) => Promise<void>;

  // Agents
  agents: Agent[];
  selectedAgent: Agent | null;
  loadAgents: (sellerId?: string) => Promise<void>;
  setSelectedAgent: (agent: Agent | null) => void;
  updateAgent: (id: string, updates: Partial<Agent>) => Promise<void>;

  // Navigation
  currentView: string;
  setCurrentView: (view: string) => void;
}

const API_URL = process.env.NEXT_PUBLIC_CHAT_API_URL || 'http://localhost:3001';

export const useAdminStore = create<AdminStore>((set, get) => ({
  // State
  stats: null,
  sellers: [],
  selectedSeller: null,
  agents: [],
  selectedAgent: null,
  currentView: 'dashboard',

  // Navigation
  setCurrentView: (view) => set({ currentView: view }),

  // Sellers
  setSelectedSeller: (seller) => set({ selectedSeller: seller }),

  loadSellers: async () => {
    try {
      const response = await fetch(`${API_URL}/api/v1/sellers`);
      if (!response.ok) throw new Error('Failed to load sellers');

      const data = await response.json();
      set({ sellers: data.data || data || [] });
    } catch (error) {
      console.error('Error loading sellers:', error);
      // Use mock data for demo
      set({
        sellers: [
          {
            id: 'seller-techflow',
            externalSellerId: 'seller-techflow',
            companyName: 'TechFlow Electronics',
            tier: 'premium',
            status: 'active',
            chatSettings: { ai: { enabled: true, maxAutoResponses: 5 } },
            createdAt: new Date().toISOString(),
          },
          {
            id: 'seller-gadgetpro',
            externalSellerId: 'seller-gadgetpro',
            companyName: 'GadgetPro Store',
            tier: 'basic',
            status: 'active',
            chatSettings: { ai: { enabled: true, maxAutoResponses: 3 } },
            createdAt: new Date().toISOString(),
          },
        ],
      });
    }
  },

  updateSeller: async (id: string, updates: Partial<Seller>) => {
    try {
      const response = await fetch(`${API_URL}/api/v1/sellers/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });

      if (!response.ok) throw new Error('Failed to update seller');

      const updated = await response.json();
      set((state) => ({
        sellers: state.sellers.map((s) => (s.id === id ? { ...s, ...updated } : s)),
        selectedSeller: state.selectedSeller?.id === id ? { ...state.selectedSeller, ...updated } : state.selectedSeller,
      }));
    } catch (error) {
      console.error('Error updating seller:', error);
      throw error;
    }
  },

  // Agents
  setSelectedAgent: (agent) => set({ selectedAgent: agent }),

  loadAgents: async (sellerId?: string) => {
    try {
      const url = sellerId
        ? `${API_URL}/api/v1/agents?sellerId=${sellerId}`
        : `${API_URL}/api/v1/agents`;

      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to load agents');

      const data = await response.json();
      set({ agents: data.data || data || [] });
    } catch (error) {
      console.error('Error loading agents:', error);
      // Use mock data for demo
      set({
        agents: [
          {
            id: 'agent-sara-wilson',
            sellerId: 'seller-techflow',
            name: 'Sara Wilson',
            email: 'sara@techflow.com',
            role: 'agent',
            status: 'online',
            maxConcurrentChats: 5,
            autoAssign: true,
          },
          {
            id: 'agent-mike-chen',
            sellerId: 'seller-techflow',
            name: 'Mike Chen',
            email: 'mike@techflow.com',
            role: 'supervisor',
            status: 'offline',
            maxConcurrentChats: 8,
            autoAssign: true,
          },
          {
            id: 'agent-emma-davis',
            sellerId: 'seller-gadgetpro',
            name: 'Emma Davis',
            email: 'emma@gadgetpro.com',
            role: 'agent',
            status: 'online',
            maxConcurrentChats: 3,
            autoAssign: true,
          },
        ],
      });
    }
  },

  updateAgent: async (id: string, updates: Partial<Agent>) => {
    try {
      const response = await fetch(`${API_URL}/api/v1/agents/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });

      if (!response.ok) throw new Error('Failed to update agent');

      const updated = await response.json();
      set((state) => ({
        agents: state.agents.map((a) => (a.id === id ? { ...a, ...updated } : a)),
        selectedAgent: state.selectedAgent?.id === id ? { ...state.selectedAgent, ...updated } : state.selectedAgent,
      }));
    } catch (error) {
      console.error('Error updating agent:', error);
      throw error;
    }
  },

  // System Stats
  loadStats: async () => {
    try {
      const response = await fetch(`${API_URL}/api/v1/statistics`);
      if (!response.ok) throw new Error('Failed to load stats');

      const data = await response.json();
      set({ stats: data });
    } catch (error) {
      console.error('Error loading stats:', error);
      // Use mock data for demo
      set({
        stats: {
          totalConversations: 156,
          activeConversations: 23,
          totalMessages: 1847,
          aiHandledConversations: 94,
          averageResponseTime: 45,
          totalSellers: 2,
          activeSellers: 2,
          totalAgents: 3,
          onlineAgents: 2,
        },
      });
    }
  },
}));
