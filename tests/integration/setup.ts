import { execSync } from 'child_process';

// Setup test database
beforeAll(async () => {
  console.log('Setting up test database...');

  // Reset test database
  process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/seller_chat_test';

  try {
    execSync('cd services/chat-service && npx prisma migrate reset --force', {
      env: process.env,
      stdio: 'inherit',
    });

    execSync('cd services/chat-service && npx prisma db seed', {
      env: process.env,
      stdio: 'inherit',
    });
  } catch (error) {
    console.error('Failed to setup test database:', error);
    throw error;
  }
});

afterAll(async () => {
  console.log('Cleaning up test database...');
  // Cleanup if needed
});
