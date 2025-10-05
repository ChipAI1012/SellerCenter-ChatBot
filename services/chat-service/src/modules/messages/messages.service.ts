import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { ConversationsService } from '../conversations/conversations.service';
import { Message } from '@prisma/client';
import { io as socketIOClient, Socket } from 'socket.io-client';

@Injectable()
export class MessagesService {
  private readonly logger = new Logger(MessagesService.name);
  private realtimeSocket: Socket | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly conversationsService: ConversationsService
  ) {
    // Connect to real-time service for broadcasting events
    this.connectToRealtimeService();
  }

  private connectToRealtimeService() {
    const REALTIME_URL = process.env.REALTIME_SERVICE_URL || 'http://localhost:3003';

    try {
      this.realtimeSocket = socketIOClient(REALTIME_URL, {
        auth: {
          userId: 'chat-service',
          userType: 'system',
        },
        transports: ['websocket', 'polling'],
      });

      this.realtimeSocket.on('connect', () => {
        this.logger.log('Connected to real-time service');
      });

      this.realtimeSocket.on('disconnect', () => {
        this.logger.warn('Disconnected from real-time service');
      });
    } catch (error) {
      this.logger.error('Failed to connect to real-time service', error);
    }
  }

  private broadcastNewMessage(message: Message) {
    if (this.realtimeSocket?.connected) {
      this.realtimeSocket.emit('broadcast:message', {
        conversationId: message.conversationId,
        message,
      });
      this.logger.log('Broadcasted new message via WebSocket', { messageId: message.id });
    } else {
      this.logger.warn('Cannot broadcast message - real-time service not connected');
    }
  }

  async create(conversationId: string, createMessageDto: CreateMessageDto): Promise<Message> {
    this.logger.log('Creating message', {
      conversationId,
      senderType: createMessageDto.senderType,
    });

    // Verify conversation exists
    await this.conversationsService.findOne(conversationId);

    const message = await this.prisma.message.create({
      data: {
        conversationId,
        senderId: createMessageDto.senderId,
        senderType: createMessageDto.senderType,
        content: createMessageDto.content,
        contentType: createMessageDto.contentType || 'text',
        attachments: createMessageDto.attachments,
        metadata: createMessageDto.metadata,
        isAiGenerated: createMessageDto.isAiGenerated || false,
        aiModel: createMessageDto.aiModel,
        aiConfidence: createMessageDto.aiConfidence,
        aiIntent: createMessageDto.aiIntent,
      },
    });

    // Update conversation timestamps
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: {
        lastMessageAt: new Date(),
        ...(createMessageDto.senderType === 'customer' && {
          firstMessageAt: {
            set: (
              await this.prisma.conversation.findUnique({
                where: { id: conversationId },
                select: { firstMessageAt: true },
              })
            )?.firstMessageAt || new Date(),
          },
        }),
        ...(createMessageDto.senderType !== 'customer' &&
          createMessageDto.senderType !== 'system' && {
            firstResponseAt: {
              set: (
                await this.prisma.conversation.findUnique({
                  where: { id: conversationId },
                  select: { firstResponseAt: true },
                })
              )?.firstResponseAt || new Date(),
            },
          }),
      },
    });

    this.logger.log('Message created successfully', { messageId: message.id });

    // Broadcast new message via WebSocket for real-time updates
    this.broadcastNewMessage(message);

    return message;
  }

  async findAll(
    conversationId: string,
    options?: {
      limit?: number;
      offset?: number;
      orderBy?: 'asc' | 'desc';
    }
  ) {
    const { limit = 100, offset = 0, orderBy = 'asc' } = options || {};

    // Verify conversation exists
    await this.conversationsService.findOne(conversationId);

    const [messages, total] = await Promise.all([
      this.prisma.message.findMany({
        where: { conversationId },
        orderBy: {
          createdAt: orderBy,
        },
        take: limit,
        skip: offset,
      }),
      this.prisma.message.count({
        where: { conversationId },
      }),
    ]);

    return {
      data: messages,
      total,
      limit,
      offset,
    };
  }

  async findOne(id: string): Promise<Message> {
    const message = await this.prisma.message.findUnique({
      where: { id },
    });

    if (!message) {
      throw new NotFoundException(`Message with ID ${id} not found`);
    }

    return message;
  }

  async markAsRead(conversationId: string, messageIds: string[]): Promise<void> {
    await this.prisma.message.updateMany({
      where: {
        id: { in: messageIds },
        conversationId,
      },
      data: {
        readAt: new Date(),
      },
    });

    this.logger.log('Messages marked as read', { count: messageIds.length });
  }

  async markAsDelivered(conversationId: string, messageIds: string[]): Promise<void> {
    await this.prisma.message.updateMany({
      where: {
        id: { in: messageIds },
        conversationId,
      },
      data: {
        deliveredAt: new Date(),
      },
    });

    this.logger.log('Messages marked as delivered', { count: messageIds.length });
  }

  async getUnreadCount(conversationId: string, userId: string): Promise<number> {
    return this.prisma.message.count({
      where: {
        conversationId,
        senderId: { not: userId },
        readAt: null,
      },
    });
  }
}
