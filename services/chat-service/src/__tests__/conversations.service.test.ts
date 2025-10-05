import { Test, TestingModule } from '@nestjs/testing';
import { ConversationsService } from '../modules/conversations/conversations.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ConversationsService', () => {
  let service: ConversationsService;
  let prisma: PrismaService;

  const mockPrismaService = {
    conversation: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    seller: {
      findUnique: jest.fn(),
    },
    customer: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConversationsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<ConversationsService>(ConversationsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new conversation', async () => {
      const createDto = {
        sellerId: 'seller-1',
        customerId: 'customer-1',
        channel: 'web',
        priority: 'normal',
      };

      const mockConversation = {
        id: 'conv-123',
        ...createDto,
        status: 'open',
        aiHandled: false,
        aiTurnCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.seller.findUnique.mockResolvedValue({ id: 'seller-1' });
      mockPrismaService.customer.findUnique.mockResolvedValue({ id: 'customer-1' });
      mockPrismaService.conversation.create.mockResolvedValue(mockConversation);

      const result = await service.create(createDto);

      expect(result).toEqual(mockConversation);
      expect(mockPrismaService.conversation.create).toHaveBeenCalledWith({
        data: expect.objectContaining(createDto),
      });
    });

    it('should throw error if seller does not exist', async () => {
      const createDto = {
        sellerId: 'invalid-seller',
        customerId: 'customer-1',
        channel: 'web',
        priority: 'normal',
      };

      mockPrismaService.seller.findUnique.mockResolvedValue(null);

      await expect(service.create(createDto)).rejects.toThrow('Seller not found');
    });

    it('should throw error if customer does not exist', async () => {
      const createDto = {
        sellerId: 'seller-1',
        customerId: 'invalid-customer',
        channel: 'web',
        priority: 'normal',
      };

      mockPrismaService.seller.findUnique.mockResolvedValue({ id: 'seller-1' });
      mockPrismaService.customer.findUnique.mockResolvedValue(null);

      await expect(service.create(createDto)).rejects.toThrow('Customer not found');
    });
  });

  describe('findAll', () => {
    it('should return paginated conversations', async () => {
      const mockConversations = [
        { id: 'conv-1', sellerId: 'seller-1', status: 'open' },
        { id: 'conv-2', sellerId: 'seller-1', status: 'pending' },
      ];

      mockPrismaService.conversation.findMany.mockResolvedValue(mockConversations);
      mockPrismaService.conversation.count.mockResolvedValue(2);

      const result = await service.findAll({ sellerId: 'seller-1' });

      expect(result.data).toEqual(mockConversations);
      expect(result.total).toBe(2);
      expect(mockPrismaService.conversation.findMany).toHaveBeenCalled();
    });

    it('should filter by status', async () => {
      const mockConversations = [
        { id: 'conv-1', sellerId: 'seller-1', status: 'open' },
      ];

      mockPrismaService.conversation.findMany.mockResolvedValue(mockConversations);
      mockPrismaService.conversation.count.mockResolvedValue(1);

      await service.findAll({ sellerId: 'seller-1', status: 'open' });

      expect(mockPrismaService.conversation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: 'open',
          }),
        })
      );
    });
  });

  describe('findOne', () => {
    it('should return a conversation by id', async () => {
      const mockConversation = {
        id: 'conv-123',
        sellerId: 'seller-1',
        customerId: 'customer-1',
        status: 'open',
      };

      mockPrismaService.conversation.findUnique.mockResolvedValue(mockConversation);

      const result = await service.findOne('conv-123');

      expect(result).toEqual(mockConversation);
      expect(mockPrismaService.conversation.findUnique).toHaveBeenCalledWith({
        where: { id: 'conv-123' },
        include: expect.any(Object),
      });
    });

    it('should return null if conversation not found', async () => {
      mockPrismaService.conversation.findUnique.mockResolvedValue(null);

      const result = await service.findOne('invalid-id');

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update a conversation', async () => {
      const updateDto = { status: 'resolved' };
      const mockUpdated = {
        id: 'conv-123',
        status: 'resolved',
        updatedAt: new Date(),
      };

      mockPrismaService.conversation.update.mockResolvedValue(mockUpdated);

      const result = await service.update('conv-123', updateDto);

      expect(result).toEqual(mockUpdated);
      expect(mockPrismaService.conversation.update).toHaveBeenCalledWith({
        where: { id: 'conv-123' },
        data: updateDto,
      });
    });
  });

  describe('assignAgent', () => {
    it('should assign agent to conversation', async () => {
      const mockUpdated = {
        id: 'conv-123',
        assignedAgentId: 'agent-1',
      };

      mockPrismaService.conversation.update.mockResolvedValue(mockUpdated);

      const result = await service.assignAgent('conv-123', 'agent-1');

      expect(result.assignedAgentId).toBe('agent-1');
      expect(mockPrismaService.conversation.update).toHaveBeenCalledWith({
        where: { id: 'conv-123' },
        data: { assignedAgentId: 'agent-1' },
      });
    });
  });
});
