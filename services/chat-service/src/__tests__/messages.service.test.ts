import { Test, TestingModule } from '@nestjs/testing';
import { MessagesService } from '../modules/messages/messages.service';
import { PrismaService } from '../prisma/prisma.service';

describe('MessagesService', () => {
  let service: MessagesService;
  let prisma: PrismaService;

  const mockPrismaService = {
    message: {
      create: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      count: jest.fn(),
    },
    conversation: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MessagesService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<MessagesService>(MessagesService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new message', async () => {
      const createDto = {
        conversationId: 'conv-123',
        senderId: 'customer-1',
        senderType: 'customer',
        content: 'Hello, I need help',
        contentType: 'text',
      };

      const mockMessage = {
        id: 'msg-456',
        ...createDto,
        isAiGenerated: false,
        createdAt: new Date(),
      };

      mockPrismaService.conversation.findUnique.mockResolvedValue({ id: 'conv-123' });
      mockPrismaService.message.create.mockResolvedValue(mockMessage);
      mockPrismaService.conversation.update.mockResolvedValue({});

      const result = await service.create(createDto);

      expect(result).toEqual(mockMessage);
      expect(mockPrismaService.message.create).toHaveBeenCalled();
      expect(mockPrismaService.conversation.update).toHaveBeenCalledWith({
        where: { id: 'conv-123' },
        data: { lastMessageAt: expect.any(Date) },
      });
    });

    it('should throw error if conversation does not exist', async () => {
      const createDto = {
        conversationId: 'invalid-conv',
        senderId: 'customer-1',
        senderType: 'customer',
        content: 'Hello',
        contentType: 'text',
      };

      mockPrismaService.conversation.findUnique.mockResolvedValue(null);

      await expect(service.create(createDto)).rejects.toThrow('Conversation not found');
    });
  });

  describe('findAll', () => {
    it('should return messages for a conversation', async () => {
      const mockMessages = [
        { id: 'msg-1', conversationId: 'conv-123', content: 'Hello' },
        { id: 'msg-2', conversationId: 'conv-123', content: 'Hi there' },
      ];

      mockPrismaService.message.findMany.mockResolvedValue(mockMessages);

      const result = await service.findAll('conv-123');

      expect(result).toEqual(mockMessages);
      expect(mockPrismaService.message.findMany).toHaveBeenCalledWith({
        where: { conversationId: 'conv-123' },
        orderBy: { createdAt: 'asc' },
      });
    });
  });

  describe('markAsRead', () => {
    it('should mark message as read', async () => {
      const mockUpdated = {
        id: 'msg-123',
        readAt: new Date(),
      };

      mockPrismaService.message.update.mockResolvedValue(mockUpdated);

      const result = await service.markAsRead('msg-123');

      expect(result.readAt).toBeDefined();
      expect(mockPrismaService.message.update).toHaveBeenCalledWith({
        where: { id: 'msg-123' },
        data: { readAt: expect.any(Date) },
      });
    });
  });

  describe('getUnreadCount', () => {
    it('should return unread message count', async () => {
      mockPrismaService.message.count.mockResolvedValue(5);

      const result = await service.getUnreadCount('conv-123', 'customer');

      expect(result).toBe(5);
      expect(mockPrismaService.message.count).toHaveBeenCalledWith({
        where: {
          conversationId: 'conv-123',
          senderType: { not: 'customer' },
          readAt: null,
        },
      });
    });
  });
});
