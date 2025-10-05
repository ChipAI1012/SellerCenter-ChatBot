import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
// import { createAdapter } from '@socket.io/redis-adapter';
// import { createClient } from 'redis';
import cors from 'cors';
import dotenv from 'dotenv';
import { ChatGateway } from './gateway/chat.gateway';
import { logger } from './config/logger';

// Load environment variables
dotenv.config({ path: '../../.env.local' });

const app = express();
const httpServer = createServer(app);

// CORS configuration
app.use(
  cors({
    origin: process.env.CORS_ORIGINS?.split(',') || '*',
    credentials: true,
  })
);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'realtime-service',
    timestamp: new Date().toISOString(),
  });
});

// Socket.io server
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGINS?.split(',') || '*',
    credentials: true,
  },
  transports: ['websocket', 'polling'],
});

// Redis adapter for horizontal scaling (disabled for local development)
async function setupRedisAdapter() {
  try {
    logger.info('Redis adapter disabled for local development');
    // Uncomment below when Redis is available
    /*
    const pubClient = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
      password: process.env.REDIS_PASSWORD,
    });

    const subClient = pubClient.duplicate();

    await Promise.all([pubClient.connect(), subClient.connect()]);

    io.adapter(createAdapter(pubClient, subClient));

    logger.info('Redis adapter configured successfully');
    */
  } catch (error) {
    logger.error('Failed to setup Redis adapter', error);
    // Continue without Redis adapter for local development
  }
}

// Initialize chat gateway
const chatGateway = new ChatGateway(io);

// Start server
const PORT = process.env.REALTIME_SERVICE_PORT || 3003;

async function start() {
  try {
    // Setup Redis adapter
    await setupRedisAdapter();

    // Start HTTP server
    httpServer.listen(PORT, () => {
      logger.info('');
      logger.info('🚀 Real-time Service is running');
      logger.info(`📡 WebSocket: ws://localhost:${PORT}`);
      logger.info(`🏥 Health: http://localhost:${PORT}/health`);
      logger.info('');
    });
  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
}

start();

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  httpServer.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});
