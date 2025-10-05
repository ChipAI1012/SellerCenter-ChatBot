import { create } from 'zustand';

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderType: string;
  content: string;
  contentType: string;
  isAiGenerated: boolean;
  createdAt: string;
  readAt?: string;
}

interface Conversation {
  id: string;
  sellerId: string;
  customerId: string;
  assignedAgentId?: string;
  status: string;
  channel: string;
  priority: string;
  aiHandled: boolean;
  aiTurnCount: number;
  lastMessageAt: string;
  customer?: {
    id: string;
    name: string;
    email: string;
  };
  assignedAgent?: {
    id: string;
    name: string;
  };
  unreadCount?: number;
}

interface Agent {
  id: string;
  sellerId: string;
  name: string;
  email: string;
  role: string;
  status: string;
}

interface DashboardStore {
  // Current agent
  currentAgent: Agent | null;
  setCurrentAgent: (agent: Agent) => void;

  // Conversations
  conversations: Conversation[];
  selectedConversation: Conversation | null;
  setConversations: (conversations: Conversation[]) => void;
  setSelectedConversation: (conversation: Conversation | null) => void;
  updateConversation: (id: string, updates: Partial<Conversation>) => void;

  // Messages
  messages: Message[];
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  markMessagesAsRead: (conversationId: string) => void;

  // WebSocket
  isConnected: boolean;
  setConnected: (connected: boolean) => void;

  // UI State
  isSidebarOpen: boolean;
  toggleSidebar: () => void;

  // API Methods
  loadConversations: (sellerId: string) => Promise<void>;
  loadConversation: (conversationId: string) => Promise<void>;
  sendMessage: (conversationId: string, messageData: any) => Promise<void>;
  assignConversation: (conversationId: string, agentId: string) => Promise<void>;
  updateConversationStatus: (conversationId: string, status: string) => Promise<void>;
}

const API_URL = process.env.NEXT_PUBLIC_CHAT_API_URL || 'http://localhost:3001';

export const useDashboardStore = create<DashboardStore>((set, get) => ({
  // State
  currentAgent: null,
  conversations: [],
  selectedConversation: null,
  messages: [],
  isConnected: false,
  isSidebarOpen: true,

  // Setters
  setCurrentAgent: (agent) => set({ currentAgent: agent }),
  setConversations: (conversations) => set({ conversations }),
  setSelectedConversation: (conversation) => set({ selectedConversation: conversation }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setConnected: (connected) => set({ isConnected: connected }),
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

  updateConversation: (id, updates) =>
    set((state) => ({
      conversations: state.conversations.map((conv) =>
        conv.id === id ? { ...conv, ...updates } : conv
      ),
      selectedConversation:
        state.selectedConversation?.id === id
          ? { ...state.selectedConversation, ...updates }
          : state.selectedConversation,
    })),

  markMessagesAsRead: (conversationId) =>
    set((state) => ({
      messages: state.messages.map((msg) =>
        msg.conversationId === conversationId && !msg.readAt
          ? { ...msg, readAt: new Date().toISOString() }
          : msg
      ),
      conversations: state.conversations.map((conv) =>
        conv.id === conversationId ? { ...conv, unreadCount: 0 } : conv
      ),
    })),

  // API Methods
  loadConversations: async (sellerId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/v1/conversations?sellerId=${sellerId}`);
      if (!response.ok) throw new Error('Failed to load conversations');

      const data = await response.json();
      set({ conversations: data.data || [] });
    } catch (error) {
      console.error('Error loading conversations:', error);
      throw error;
    }
  },

  loadConversation: async (conversationId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/v1/conversations/${conversationId}`);
      if (!response.ok) throw new Error('Failed to load conversation');

      const result = await response.json();
      const conversation = result.data || result;

      // Load messages separately
      const messagesResponse = await fetch(`${API_URL}/api/v1/conversations/${conversationId}/messages`);
      const messagesData = await messagesResponse.json();
      const messages = messagesData.data || messagesData || [];

      set({
        selectedConversation: conversation,
        messages,
      });

      // Mark messages as read
      get().markMessagesAsRead(conversationId);
    } catch (error) {
      console.error('Error loading conversation:', error);
      throw error;
    }
  },

  sendMessage: async (conversationId: string, messageData: any) => {
    try {
      const response = await fetch(
        `${API_URL}/api/v1/conversations/${conversationId}/messages`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(messageData),
        }
      );

      if (!response.ok) throw new Error('Failed to send message');

      const result = await response.json();
      const message = result.data || result;
      get().addMessage(message);
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  },

  assignConversation: async (conversationId: string, agentId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/v1/conversations/${conversationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignedAgentId: agentId }),
      });

      if (!response.ok) throw new Error('Failed to assign conversation');

      const result = await response.json();
      const updated = result.data || result;
      get().updateConversation(conversationId, updated);
    } catch (error) {
      console.error('Error assigning conversation:', error);
      throw error;
    }
  },

  updateConversationStatus: async (conversationId: string, status: string) => {
    try {
      const response = await fetch(`${API_URL}/api/v1/conversations/${conversationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) throw new Error('Failed to update status');

      const result = await response.json();
      const updated = result.data || result;
      get().updateConversation(conversationId, updated);
    } catch (error) {
      console.error('Error updating status:', error);
      throw error;
    }
  },
}));
