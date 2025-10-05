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
}

interface Conversation {
  id: string;
  sellerId: string;
  customerId: string;
  status: string;
  channel: string;
}

interface ChatStore {
  conversation: Conversation | null;
  messages: Message[];
  isConnected: boolean;
  setConversation: (conversation: Conversation) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setConnected: (connected: boolean) => void;
  sendMessage: (conversationId: string, messageData: any) => Promise<void>;
  loadConversation: (conversationId: string) => Promise<void>;
  createConversation: (data: any) => Promise<void>;
}

const API_URL = process.env.NEXT_PUBLIC_CHAT_API_URL || 'http://localhost:3001';

export const useChatStore = create<ChatStore>((set, get) => ({
  conversation: null,
  messages: [],
  isConnected: false,

  setConversation: (conversation) => set({ conversation }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setConnected: (connected) => set({ isConnected: connected }),

  createConversation: async (data) => {
    try {
      const response = await fetch(`${API_URL}/api/v1/conversations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to create conversation');

      const result = await response.json();
      const conversation = result.data || result; // Handle both response formats
      set({ conversation, messages: [] });
    } catch (error) {
      console.error('Error creating conversation:', error);
      throw error;
    }
  },

  loadConversation: async (conversationId) => {
    try {
      const response = await fetch(`${API_URL}/api/v1/conversations/${conversationId}`);

      if (!response.ok) throw new Error('Failed to load conversation');

      const result = await response.json();
      const conversation = result.data || result;

      // Load messages for this conversation
      const messagesResponse = await fetch(`${API_URL}/api/v1/conversations/${conversationId}/messages`);
      const messagesData = await messagesResponse.json();
      const messages = messagesData.data || messagesData || [];

      set({
        conversation,
        messages,
      });
    } catch (error) {
      console.error('Error loading conversation:', error);
      throw error;
    }
  },

  sendMessage: async (conversationId, messageData) => {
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
}));
