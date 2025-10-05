import { Server, Socket } from 'socket.io';
import { logger } from '../config/logger';

interface ConnectionPool {
  [userId: string]: Set<string>; // userId -> Set of socket IDs
}

export class ChatGateway {
  private io: Server;
  private connectionPool: ConnectionPool = {};

  constructor(io: Server) {
    this.io = io;
    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.io.on('connection', (socket: Socket) => {
      this.handleConnection(socket);

      socket.on('disconnect', () => this.handleDisconnect(socket));
      socket.on('join:conversation', (data) => this.handleJoinConversation(socket, data));
      socket.on('leave:conversation', (data) => this.handleLeaveConversation(socket, data));
      socket.on('message:send', (data) => this.handleMessageSend(socket, data));
      socket.on('typing:start', (data) => this.handleTypingStart(socket, data));
      socket.on('typing:stop', (data) => this.handleTypingStop(socket, data));
      socket.on('presence:update', (data) => this.handlePresenceUpdate(socket, data));
      socket.on('broadcast:message', (data) => this.handleBroadcastMessage(socket, data));
    });
  }

  private handleConnection(socket: Socket) {
    const userId = socket.handshake.auth.userId;
    const userType = socket.handshake.auth.userType; // customer, agent, admin

    if (!userId) {
      logger.warn('Connection rejected: No userId provided');
      socket.disconnect();
      return;
    }

    // Add to connection pool
    if (!this.connectionPool[userId]) {
      this.connectionPool[userId] = new Set();
    }
    this.connectionPool[userId].add(socket.id);

    // Join user-specific room
    socket.join(`user:${userId}`);

    logger.info('Client connected', {
      socketId: socket.id,
      userId,
      userType,
      totalConnections: this.connectionPool[userId].size,
    });

    // Emit connection success
    socket.emit('connected', {
      socketId: socket.id,
      userId,
      timestamp: new Date().toISOString(),
    });

    // Update user online status
    this.broadcastUserStatus(userId, 'online');
  }

  private handleDisconnect(socket: Socket) {
    const userId = socket.handshake.auth.userId;

    if (userId && this.connectionPool[userId]) {
      this.connectionPool[userId].delete(socket.id);

      if (this.connectionPool[userId].size === 0) {
        delete this.connectionPool[userId];
        // User fully disconnected
        this.broadcastUserStatus(userId, 'offline');
      }
    }

    logger.info('Client disconnected', {
      socketId: socket.id,
      userId,
      remainingConnections: this.connectionPool[userId]?.size || 0,
    });
  }

  private handleJoinConversation(socket: Socket, data: { conversationId: string }) {
    const { conversationId } = data;
    const userId = socket.handshake.auth.userId;

    socket.join(`conversation:${conversationId}`);

    logger.info('User joined conversation', {
      userId,
      conversationId,
      socketId: socket.id,
    });

    // Notify other participants
    socket.to(`conversation:${conversationId}`).emit('participant:joined', {
      userId,
      conversationId,
      timestamp: new Date().toISOString(),
    });

    // Confirm join to sender
    socket.emit('conversation:joined', {
      conversationId,
      timestamp: new Date().toISOString(),
    });
  }

  private handleLeaveConversation(socket: Socket, data: { conversationId: string }) {
    const { conversationId } = data;
    const userId = socket.handshake.auth.userId;

    socket.leave(`conversation:${conversationId}`);

    logger.info('User left conversation', {
      userId,
      conversationId,
      socketId: socket.id,
    });

    // Notify other participants
    socket.to(`conversation:${conversationId}`).emit('participant:left', {
      userId,
      conversationId,
      timestamp: new Date().toISOString(),
    });
  }

  private handleMessageSend(socket: Socket, data: any) {
    const { conversationId, message } = data;
    const userId = socket.handshake.auth.userId;

    logger.info('Message sent via WebSocket', {
      userId,
      conversationId,
      messageId: message.id,
    });

    // Broadcast to all conversation participants
    this.io.to(`conversation:${conversationId}`).emit('message:new', {
      conversationId,
      message,
      timestamp: new Date().toISOString(),
    });
  }

  private handleTypingStart(socket: Socket, data: { conversationId: string }) {
    const { conversationId } = data;
    const userId = socket.handshake.auth.userId;

    // Broadcast to other participants (not to sender)
    socket.to(`conversation:${conversationId}`).emit('typing:start', {
      userId,
      conversationId,
      timestamp: new Date().toISOString(),
    });
  }

  private handleTypingStop(socket: Socket, data: { conversationId: string }) {
    const { conversationId } = data;
    const userId = socket.handshake.auth.userId;

    socket.to(`conversation:${conversationId}`).emit('typing:stop', {
      userId,
      conversationId,
      timestamp: new Date().toISOString(),
    });
  }

  private handlePresenceUpdate(socket: Socket, data: { status: string }) {
    const { status } = data;
    const userId = socket.handshake.auth.userId;

    this.broadcastUserStatus(userId, status);
  }

  private handleBroadcastMessage(socket: Socket, data: { conversationId: string; message: any }) {
    const { conversationId, message } = data;

    logger.info('Broadcasting new message to conversation', {
      conversationId,
      messageId: message.id,
      senderType: message.senderType,
    });

    // Broadcast to all participants in the conversation room
    this.io.to(`conversation:${conversationId}`).emit('message:new', {
      message,
      timestamp: new Date().toISOString(),
    });
  }

  private broadcastUserStatus(userId: string, status: string) {
    this.io.to(`user:${userId}`).emit('presence:updated', {
      userId,
      status,
      timestamp: new Date().toISOString(),
    });
  }

  // Public methods for external use (e.g., from HTTP endpoints)

  public broadcastToConversation(conversationId: string, event: string, data: any) {
    this.io.to(`conversation:${conversationId}`).emit(event, data);
    logger.info('Broadcast to conversation', {
      conversationId,
      event,
    });
  }

  public broadcastToUser(userId: string, event: string, data: any) {
    this.io.to(`user:${userId}`).emit(event, data);
    logger.info('Broadcast to user', {
      userId,
      event,
    });
  }

  public getConnectionCount(): number {
    return Object.keys(this.connectionPool).length;
  }

  public getUserConnectionCount(userId: string): number {
    return this.connectionPool[userId]?.size || 0;
  }

  public isUserOnline(userId: string): boolean {
    return !!this.connectionPool[userId] && this.connectionPool[userId].size > 0;
  }
}
