import request from 'supertest';
import { io, Socket } from 'socket.io-client';

describe('Customer Journey E2E Test', () => {
  const CHAT_API_URL = 'http://localhost:3001';
  const WS_URL = 'http://localhost:3003';
  const AI_API_URL = 'http://localhost:3004';

  let customerSocket: Socket;
  let agentSocket: Socket;
  let conversationId: string;
  let messageId: string;

  const CUSTOMER_ID = 'customer-alice-johnson';
  const SELLER_ID = 'seller-techflow';
  const AGENT_ID = 'agent-sara-wilson';

  beforeAll((done) => {
    // Connect customer WebSocket
    customerSocket = io(WS_URL, {
      auth: { userId: CUSTOMER_ID, userType: 'customer' },
    });

    customerSocket.on('connect', () => {
      console.log('Customer WebSocket connected');
      done();
    });
  });

  afterAll(() => {
    if (customerSocket) customerSocket.disconnect();
    if (agentSocket) agentSocket.disconnect();
  });

  describe('Step 1: Customer initiates chat', () => {
    it('should create a new conversation', async () => {
      const response = await request(CHAT_API_URL)
        .post('/api/v1/conversations')
        .send({
          sellerId: SELLER_ID,
          customerId: CUSTOMER_ID,
          channel: 'web',
          priority: 'normal',
        })
        .expect(201);

      expect(response.body).toMatchObject({
        sellerId: SELLER_ID,
        customerId: CUSTOMER_ID,
        status: 'open',
        channel: 'web',
      });

      conversationId = response.body.id;
    });

    it('should join conversation room', (done) => {
      customerSocket.emit('join:conversation', { conversationId });

      customerSocket.once('conversation:joined', (data) => {
        expect(data.conversationId).toBe(conversationId);
        done();
      });
    });
  });

  describe('Step 2: Customer sends inquiry', () => {
    it('should send product inquiry message', async () => {
      const messageContent = 'Do you have the POPUP gaming headset in blue color?';

      const response = await request(CHAT_API_URL)
        .post(`/api/v1/conversations/${conversationId}/messages`)
        .send({
          senderId: CUSTOMER_ID,
          senderType: 'customer',
          content: messageContent,
          contentType: 'text',
        })
        .expect(201);

      expect(response.body).toMatchObject({
        conversationId,
        content: messageContent,
        senderType: 'customer',
      });

      messageId = response.body.id;
    });
  });

  describe('Step 3: AI processes message', () => {
    it('should process message through AI orchestrator', async () => {
      const response = await request(AI_API_URL)
        .post('/api/v1/ai/process-message')
        .send({
          conversationId,
          message: 'Do you have the POPUP gaming headset in blue color?',
          context: {
            sellerId: SELLER_ID,
            customerId: CUSTOMER_ID,
            history: [],
          },
        })
        .expect(200);

      expect(response.body).toHaveProperty('should_respond');
      expect(response.body).toHaveProperty('intent');
      expect(response.body).toHaveProperty('confidence');

      if (response.body.should_respond) {
        expect(response.body.response).toBeDefined();
        expect(response.body.confidence).toBeGreaterThanOrEqual(0.85);
      }
    });
  });

  describe('Step 4: Agent connects and responds', () => {
    it('should connect agent to seller room', (done) => {
      agentSocket = io(WS_URL, {
        auth: { userId: AGENT_ID, userType: 'agent' },
      });

      agentSocket.on('connect', () => {
        console.log('Agent WebSocket connected');
        agentSocket.emit('join:seller', { sellerId: SELLER_ID });
        done();
      });
    });

    it('should assign conversation to agent', async () => {
      const response = await request(CHAT_API_URL)
        .patch(`/api/v1/conversations/${conversationId}`)
        .send({ assignedAgentId: AGENT_ID })
        .expect(200);

      expect(response.body.assignedAgentId).toBe(AGENT_ID);
    });

    it('should send agent response', async (done) => {
      const agentMessage = 'Yes! The POPUP gaming headset is available in blue.';

      // Agent listens for their own message
      agentSocket.once('message:new', (data) => {
        expect(data.message.content).toBe(agentMessage);
        done();
      });

      // Agent sends message
      await request(CHAT_API_URL)
        .post(`/api/v1/conversations/${conversationId}/messages`)
        .send({
          senderId: AGENT_ID,
          senderType: 'agent',
          content: agentMessage,
          contentType: 'text',
        })
        .expect(201);
    });
  });

  describe('Step 5: Customer receives response', () => {
    it('should receive agent message via WebSocket', (done) => {
      const testMessage = 'Price is $129.99';

      customerSocket.once('message:new', (data) => {
        expect(data.message.content).toBe(testMessage);
        done();
      });

      // Send message from agent
      request(CHAT_API_URL)
        .post(`/api/v1/conversations/${conversationId}/messages`)
        .send({
          senderId: AGENT_ID,
          senderType: 'agent',
          content: testMessage,
          contentType: 'text',
        })
        .then(() => {});
    });
  });

  describe('Step 6: Mark messages as read', () => {
    it('should mark message as read', async () => {
      const response = await request(CHAT_API_URL)
        .patch(`/api/v1/messages/${messageId}/read`)
        .expect(200);

      expect(response.body.readAt).toBeDefined();
    });

    it('should get unread count', async () => {
      const response = await request(CHAT_API_URL)
        .get(`/api/v1/conversations/${conversationId}/unread?userType=customer`)
        .expect(200);

      expect(response.body).toHaveProperty('count');
    });
  });

  describe('Step 7: Close conversation', () => {
    it('should update status to resolved', async () => {
      const response = await request(CHAT_API_URL)
        .patch(`/api/v1/conversations/${conversationId}`)
        .send({ status: 'resolved' })
        .expect(200);

      expect(response.body.status).toBe('resolved');
      expect(response.body.resolvedAt).toBeDefined();
    });
  });

  describe('Step 8: Verify analytics', () => {
    it('should include conversation in statistics', async () => {
      const response = await request(CHAT_API_URL)
        .get('/api/v1/statistics')
        .expect(200);

      expect(response.body.totalConversations).toBeGreaterThan(0);
      expect(response.body.totalMessages).toBeGreaterThan(0);
    });
  });
});
