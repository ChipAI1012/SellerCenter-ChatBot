import request from 'supertest';
import { io, Socket } from 'socket.io-client';

describe('Chat Flow Integration Test', () => {
  const CHAT_API_URL = process.env.CHAT_API_URL || 'http://localhost:3001';
  const WS_URL = process.env.WS_URL || 'http://localhost:3003';

  let socket: Socket;
  let conversationId: string;

  beforeAll((done) => {
    // Connect to WebSocket
    socket = io(WS_URL, {
      auth: {
        userId: 'customer-alice-johnson',
        userType: 'customer',
      },
    });

    socket.on('connect', () => {
      console.log('WebSocket connected');
      done();
    });
  });

  afterAll(() => {
    if (socket) {
      socket.disconnect();
    }
  });

  it('should create a conversation', async () => {
    const response = await request(CHAT_API_URL)
      .post('/api/v1/conversations')
      .send({
        sellerId: 'seller-techflow',
        customerId: 'customer-alice-johnson',
        channel: 'web',
        priority: 'normal',
      })
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.status).toBe('open');

    conversationId = response.body.id;
  });

  it('should join conversation room via WebSocket', (done) => {
    socket.emit('join:conversation', { conversationId });

    socket.once('conversation:joined', (data) => {
      expect(data.conversationId).toBe(conversationId);
      done();
    });
  });

  it('should send a message and receive it via WebSocket', async (done) => {
    const messageContent = 'Do you have gaming headsets in stock?';

    // Listen for message via WebSocket
    socket.once('message:new', (data) => {
      expect(data.message.content).toBe(messageContent);
      expect(data.message.conversationId).toBe(conversationId);
      done();
    });

    // Send message via API
    const response = await request(CHAT_API_URL)
      .post(`/api/v1/conversations/${conversationId}/messages`)
      .send({
        senderId: 'customer-alice-johnson',
        senderType: 'customer',
        content: messageContent,
        contentType: 'text',
      })
      .expect(201);

    expect(response.body.content).toBe(messageContent);
  });

  it('should retrieve conversation with messages', async () => {
    const response = await request(CHAT_API_URL)
      .get(`/api/v1/conversations/${conversationId}`)
      .expect(200);

    expect(response.body.id).toBe(conversationId);
    expect(response.body.messages).toBeDefined();
    expect(response.body.messages.length).toBeGreaterThan(0);
  });

  it('should update conversation status', async () => {
    const response = await request(CHAT_API_URL)
      .patch(`/api/v1/conversations/${conversationId}`)
      .send({ status: 'resolved' })
      .expect(200);

    expect(response.body.status).toBe('resolved');
  });

  it('should get conversation statistics', async () => {
    const response = await request(CHAT_API_URL)
      .get('/api/v1/statistics')
      .expect(200);

    expect(response.body).toHaveProperty('totalConversations');
    expect(response.body).toHaveProperty('totalMessages');
    expect(response.body.totalConversations).toBeGreaterThan(0);
  });
});
