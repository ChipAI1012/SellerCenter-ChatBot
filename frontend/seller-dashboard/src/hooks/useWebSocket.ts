import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useDashboardStore } from '@/lib/store';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3003';

export function useWebSocket(userId: string) {
  const socketRef = useRef<Socket | null>(null);
  const pendingConversationIdRef = useRef<string | null>(null);
  const {
    addMessage,
    setConnected,
    selectedConversation,
    updateConversation,
  } = useDashboardStore();

  useEffect(() => {
    if (!userId) return;

    const socket = io(WS_URL, {
      auth: {
        userId,
        userType: 'agent',
      },
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
      console.log('Agent WebSocket connected');
      setConnected(true);

      // Join seller room to receive all seller conversations
      socket.emit('join:seller', { sellerId: userId });

      // Join selected conversation if exists
      if (selectedConversation) {
        console.log('Auto-joining selected conversation:', selectedConversation.id);
        socket.emit('join:conversation', { conversationId: selectedConversation.id });
      }

      // Join pending conversation if one was requested before connection
      if (pendingConversationIdRef.current) {
        console.log('Joining pending conversation:', pendingConversationIdRef.current);
        socket.emit('join:conversation', { conversationId: pendingConversationIdRef.current });
        pendingConversationIdRef.current = null;
      }
    });

    socket.on('disconnect', () => {
      console.log('Agent WebSocket disconnected');
      setConnected(false);
    });

    socket.on('message:new', (data: any) => {
      console.log('New message received:', data);
      if (data.message) {
        // Only add message if it's NOT from the current user (to avoid duplicates)
        // When we send a message, it's already added to the UI
        // We only want to receive messages from OTHER participants
        if (data.message.senderId !== userId) {
          addMessage(data.message);
        }

        // Always update conversation's last message time (even for own messages)
        if (data.message.conversationId) {
          updateConversation(data.message.conversationId, {
            lastMessageAt: data.message.createdAt,
          });
        }
      }
    });

    socket.on('conversation:assigned', (data: any) => {
      console.log('Conversation assigned:', data);
      if (data.conversationId) {
        updateConversation(data.conversationId, {
          assignedAgentId: data.agentId,
        });
      }
    });

    socket.on('conversation:status_changed', (data: any) => {
      console.log('Conversation status changed:', data);
      if (data.conversationId) {
        updateConversation(data.conversationId, {
          status: data.status,
        });
      }
    });

    socket.on('typing:start', (data: any) => {
      console.log('User started typing:', data);
      // Handle typing indicator
    });

    socket.on('typing:stop', (data: any) => {
      console.log('User stopped typing:', data);
      // Handle typing indicator
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, [userId, selectedConversation?.id]);

  const joinConversation = (conversationId: string) => {
    if (socketRef.current?.connected) {
      console.log('Joining conversation (connected):', conversationId);
      socketRef.current.emit('join:conversation', { conversationId });
    } else {
      // Store the conversation ID to join once connected
      console.log('Storing pending conversation to join:', conversationId);
      pendingConversationIdRef.current = conversationId;
    }
  };

  const leaveConversation = (conversationId: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('leave:conversation', { conversationId });
    }
  };

  const sendTyping = (conversationId: string, isTyping: boolean) => {
    if (socketRef.current?.connected) {
      const event = isTyping ? 'typing:start' : 'typing:stop';
      socketRef.current.emit(event, { conversationId });
    }
  };

  return {
    joinConversation,
    leaveConversation,
    sendTyping,
  };
}
