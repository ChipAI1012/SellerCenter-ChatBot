import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { UpdateConversationDto } from './dto/update-conversation.dto';
import { Conversation } from '@prisma/client';

@Injectable()
export class ConversationsService {
  private readonly logger = new Logger(ConversationsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createConversationDto: CreateConversationDto): Promise<Conversation> {
    this.logger.log('Creating conversation', {
      sellerId: createConversationDto.sellerId,
      customerId: createConversationDto.customerId,
    });

    try {
      // Verify seller exists
      const seller = await this.prisma.seller.findUnique({
        where: { id: createConversationDto.sellerId },
      });

      if (!seller) {
        throw new NotFoundException(`Seller with ID ${createConversationDto.sellerId} not found`);
      }

      // Verify customer exists
      const customer = await this.prisma.customer.findUnique({
        where: { id: createConversationDto.customerId },
      });

      if (!customer) {
        throw new NotFoundException(
          `Customer with ID ${createConversationDto.customerId} not found`
        );
      }

      const conversation = await this.prisma.conversation.create({
        data: {
          sellerId: createConversationDto.sellerId,
          customerId: createConversationDto.customerId,
          channel: createConversationDto.channel,
          status: 'pending',
          priority: createConversationDto.priority || 'normal',
          orderId: createConversationDto.orderId,
          productIds: createConversationDto.productIds || [],
          tags: createConversationDto.tags || [],
          metadata: createConversationDto.metadata,
        },
        include: {
          seller: true,
          customer: true,
          assignedAgent: true,
        },
      });

      this.logger.log('Conversation created successfully', {
        conversationId: conversation.id,
      });

      return conversation;
    } catch (error) {
      this.logger.error('Failed to create conversation', {
        error: error.message,
        stack: error.stack,
      });
      throw error;
    }
  }

  async findAll(filters?: {
    sellerId?: string;
    customerId?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }) {
    const { sellerId, customerId, status, limit = 50, offset = 0 } = filters || {};

    const where: any = {};
    if (sellerId) where.sellerId = sellerId;
    if (customerId) where.customerId = customerId;
    if (status) where.status = status;

    const [conversations, total] = await Promise.all([
      this.prisma.conversation.findMany({
        where,
        include: {
          seller: {
            select: {
              id: true,
              companyName: true,
              tier: true,
            },
          },
          customer: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          assignedAgent: {
            select: {
              id: true,
              name: true,
              email: true,
              status: true,
            },
          },
          _count: {
            select: {
              messages: true,
            },
          },
        },
        orderBy: {
          lastMessageAt: 'desc',
        },
        take: limit,
        skip: offset,
      }),
      this.prisma.conversation.count({ where }),
    ]);

    return {
      data: conversations,
      total,
      limit,
      offset,
    };
  }

  async findOne(id: string): Promise<Conversation> {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id },
      include: {
        seller: true,
        customer: true,
        assignedAgent: true,
        messages: {
          orderBy: {
            createdAt: 'asc',
          },
          take: 100, // Last 100 messages
        },
        _count: {
          select: {
            messages: true,
            aiInteractions: true,
          },
        },
      },
    });

    if (!conversation) {
      throw new NotFoundException(`Conversation with ID ${id} not found`);
    }

    return conversation;
  }

  async update(id: string, updateConversationDto: UpdateConversationDto): Promise<Conversation> {
    this.logger.log('Updating conversation', { conversationId: id });

    // Verify conversation exists
    await this.findOne(id);

    // If assignedAgentId is provided, verify agent exists
    if (updateConversationDto.assignedAgentId) {
      const agent = await this.prisma.sellerAgent.findUnique({
        where: { id: updateConversationDto.assignedAgentId },
      });

      if (!agent) {
        throw new NotFoundException(
          `Agent with ID ${updateConversationDto.assignedAgentId} not found`
        );
      }
    }

    const conversation = await this.prisma.conversation.update({
      where: { id },
      data: {
        status: updateConversationDto.status,
        priority: updateConversationDto.priority,
        assignedAgentId: updateConversationDto.assignedAgentId,
        tags: updateConversationDto.tags,
        metadata: updateConversationDto.metadata,
        ...(updateConversationDto.status === 'resolved' && {
          resolvedAt: new Date(),
        }),
      },
      include: {
        seller: true,
        customer: true,
        assignedAgent: true,
      },
    });

    this.logger.log('Conversation updated successfully', { conversationId: id });

    return conversation;
  }

  async remove(id: string): Promise<void> {
    this.logger.log('Deleting conversation', { conversationId: id });

    // Verify conversation exists
    await this.findOne(id);

    await this.prisma.conversation.delete({
      where: { id },
    });

    this.logger.log('Conversation deleted successfully', { conversationId: id });
  }

  async assignAgent(conversationId: string, agentId: string): Promise<Conversation> {
    this.logger.log('Assigning agent to conversation', { conversationId, agentId });

    return this.update(conversationId, {
      assignedAgentId: agentId,
      status: 'open',
    });
  }

  async incrementAITurnCount(conversationId: string): Promise<void> {
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: {
        aiTurnCount: {
          increment: 1,
        },
      },
    });
  }

  async getConversationStats(sellerId?: string) {
    const where = sellerId ? { sellerId } : {};

    const [
      totalConversations,
      openConversations,
      pendingConversations,
      resolvedToday,
      avgResponseTime,
    ] = await Promise.all([
      this.prisma.conversation.count({ where }),
      this.prisma.conversation.count({
        where: { ...where, status: 'open' },
      }),
      this.prisma.conversation.count({
        where: { ...where, status: 'pending' },
      }),
      this.prisma.conversation.count({
        where: {
          ...where,
          resolvedAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
      this.prisma.conversation.aggregate({
        where: {
          ...where,
          firstResponseAt: { not: null },
          firstMessageAt: { not: null },
        },
        _avg: {
          aiTurnCount: true,
        },
      }),
    ]);

    return {
      total: totalConversations,
      open: openConversations,
      pending: pendingConversations,
      resolvedToday,
      avgAITurns: avgResponseTime._avg.aiTurnCount || 0,
    };
  }
}
