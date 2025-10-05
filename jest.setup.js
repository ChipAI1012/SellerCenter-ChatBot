// Global test setup
beforeAll(() => {
  // Set test environment variables
  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/seller_chat_test';
  process.env.REDIS_URL = 'redis://localhost:6379/1';
});

afterAll(() => {
  // Cleanup
});

// Increase timeout for integration tests
jest.setTimeout(30000);
