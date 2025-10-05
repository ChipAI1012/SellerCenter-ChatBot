import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useChatStore } from '@/lib/store';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3003';

export function useWebSocket(userId: string) {
  const socketRef = useRef<Socket | null>(null);
  const pendingConversationIdRef = useRef<string | null>(null);
  const { addMessage, setConnected, conversation } = useChatStore();

  const connect = () => {
    if (socketRef.current?.connected) return;

    const socket = io(WS_URL, {
      auth: {
        userId,
        userType: 'customer',
      },
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
      console.log('WebSocket connected');
      setConnected(true);

      // Join conversation room if we have one from store
      if (conversation) {
        console.log('Auto-joining conversation from store:', conversation.id);
        socket.emit('join:conversation', { conversationId: conversation.id });
      }

      // Join pending conversation if one was requested before connection
      if (pendingConversationIdRef.current) {
        console.log('Joining pending conversation:', pendingConversationIdRef.current);
        socket.emit('join:conversation', { conversationId: pendingConversationIdRef.current });
        pendingConversationIdRef.current = null;
      }
    });

    socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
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
  };

  const disconnect = () => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
  };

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

  const sendTyping = (conversationId: string, isTyping: boolean) => {
    if (socketRef.current?.connected) {
      const event = isTyping ? 'typing:start' : 'typing:stop';
      socketRef.current.emit(event, { conversationId });
    }
  };

  return {
    connect,
    disconnect,
    joinConversation,
    sendTyping,
  };
}
