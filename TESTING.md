# Testing Guide

Comprehensive testing guide for the Seller Center Chat System.

## Table of Contents

1. [Testing Strategy](#testing-strategy)
2. [Unit Tests](#unit-tests)
3. [Integration Tests](#integration-tests)
4. [E2E Tests](#e2e-tests)
5. [Performance Tests](#performance-tests)
6. [Security Tests](#security-tests)
7. [Running Tests](#running-tests)
8. [Coverage Requirements](#coverage-requirements)

---

## Testing Strategy

### Test Pyramid

```
        /\
       /  \
      / E2E \    (10%) - Full user journeys
     /------\
    /  Inte- \   (20%) - Service interactions
   /  gration \
  /------------\
 /  Unit Tests  \ (70%) - Individual functions/methods
/________________\
```

### Coverage Goals

- **Overall**: 80% minimum
- **Critical paths**: 95% minimum
- **Backend services**: 85% minimum
- **Frontend components**: 70% minimum

---

## Unit Tests

### Setup

Unit tests use Jest and are located in `__tests__` directories within each service.

### Example: Testing ConversationsService

```typescript
// services/chat-service/src/__tests__/conversations.service.test.ts

describe('ConversationsService', () => {
  let service: ConversationsService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [ConversationsService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();

    service = module.get(ConversationsService);
  });

  it('should create a new conversation', async () => {
    // Test implementation
  });
});
```

### Running Unit Tests

```bash
# Run all unit tests
npm test

# Run tests for specific service
cd services/chat-service && npm test

# Run tests in watch mode
npm test -- --watch

# Run with coverage
npm test -- --coverage
```

### Writing Good Unit Tests

**DO:**
- Test one thing per test
- Use descriptive test names
- Mock external dependencies
- Test edge cases and error conditions
- Keep tests fast (< 100ms each)

**DON'T:**
- Test implementation details
- Share state between tests
- Make network calls
- Access real databases
- Test framework code

---

## Integration Tests

### Setup

Integration tests verify interactions between services and external dependencies.

### Example: Chat Flow Integration Test

```typescript
// tests/integration/chat-flow.integration.test.ts

describe('Chat Flow Integration', () => {
  beforeAll(async () => {
    // Setup test database
    await setupTestDatabase();
  });

  it('should handle complete conversation flow', async () => {
    // Create conversation
    const conversation = await createConversation();

    // Send message
    const message = await sendMessage(conversation.id);

    // Verify message stored
    const retrieved = await getMessages(conversation.id);
    expect(retrieved).toContainEqual(message);
  });
});
```

### Running Integration Tests

```bash
# Ensure services are running
docker-compose up -d postgres redis

# Run integration tests
npm run test:integration

# Run specific integration test
npm run test:integration -- chat-flow
```

---

## E2E Tests

### Setup

E2E tests simulate real user journeys through the entire system.

### Example: Customer Journey

```typescript
// tests/e2e/customer-journey.e2e.test.ts

describe('Customer Journey', () => {
  it('should complete purchase inquiry flow', async () => {
    // 1. Customer opens widget
    await page.goto('http://localhost:3000');
    await page.click('[data-testid="chat-button"]');

    // 2. Customer sends message
    await page.fill('[data-testid="message-input"]', 'Do you have headsets?');
    await page.click('[data-testid="send-button"]');

    // 3. Verify AI response
    await page.waitForSelector('[data-testid="ai-message"]');
    const response = await page.textContent('[data-testid="ai-message"]');
    expect(response).toContain('headset');

    // 4. Agent takes over
    // ... continue test
  });
});
```

### Running E2E Tests

```bash
# Start all services first
./scripts/dev.sh

# Run E2E tests
npm run test:e2e

# Run with UI (Playwright)
npm run test:e2e -- --ui
```

---

## Performance Tests

### Load Testing with k6

```javascript
// tests/performance/load-test.js

import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  stages: [
    { duration: '30s', target: 20 },
    { duration: '1m', target: 50 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests < 500ms
    http_req_failed: ['rate<0.01'], // Error rate < 1%
  },
};

export default function () {
  const res = http.post('http://localhost:3001/api/v1/conversations', {
    sellerId: 'seller-123',
    customerId: 'customer-456',
    channel: 'web',
  });

  check(res, {
    'status is 201': (r) => r.status === 201,
    'response time < 500ms': (r) => r.timings.duration < 500,
  });

  sleep(1);
}
```

### Running Performance Tests

```bash
# Install k6
brew install k6  # macOS
# or download from https://k6.io

# Run load test
k6 run tests/performance/load-test.js

# Run with custom VUs (virtual users)
k6 run --vus 100 --duration 5m tests/performance/load-test.js
```

---

## Security Tests

### Vulnerability Scanning

```bash
# NPM audit
npm audit --production

# Fix vulnerabilities
npm audit fix

# Snyk scanning
npx snyk test

# OWASP ZAP scanning (requires ZAP installed)
zap-cli quick-scan http://localhost:3001
```

### SQL Injection Testing

```bash
# Using sqlmap
sqlmap -u "http://localhost:3001/api/v1/conversations?sellerId=test" \
  --batch --level=5
```

### Authentication Tests

```typescript
describe('Authentication Security', () => {
  it('should reject requests without JWT', async () => {
    const res = await request(app)
      .get('/api/v1/conversations')
      .expect(401);
  });

  it('should reject expired JWT', async () => {
    const expiredToken = generateExpiredToken();
    const res = await request(app)
      .get('/api/v1/conversations')
      .set('Authorization', `Bearer ${expiredToken}`)
      .expect(401);
  });

  it('should reject tampered JWT', async () => {
    const tamperedToken = validToken + 'tampered';
    const res = await request(app)
      .get('/api/v1/conversations')
      .set('Authorization', `Bearer ${tamperedToken}`)
      .expect(401);
  });
});
```

---

## Running Tests

### All Tests

```bash
# Run all tests (unit + integration)
npm test

# Run with coverage
npm test -- --coverage

# Run in CI mode
npm test -- --ci --coverage
```

### Specific Test Suites

```bash
# Unit tests only
npm run test:unit

# Integration tests only
npm run test:integration

# E2E tests only
npm run test:e2e

# Performance tests
npm run test:performance
```

### Watch Mode

```bash
# Watch all tests
npm test -- --watch

# Watch specific file
npm test -- --watch conversations.test.ts
```

### Debugging Tests

```bash
# Run tests in debug mode
node --inspect-brk node_modules/.bin/jest --runInBand

# Then open chrome://inspect in Chrome
```

---

## Coverage Requirements

### Minimum Coverage Thresholds

```javascript
// jest.config.js
coverageThreshold: {
  global: {
    branches: 70,
    functions: 70,
    lines: 70,
    statements: 70,
  },
  './services/chat-service/src/**/*.ts': {
    branches: 85,
    functions: 85,
    lines: 85,
    statements: 85,
  },
}
```

### Viewing Coverage Reports

```bash
# Generate coverage report
npm test -- --coverage

# Open HTML report
open coverage/lcov-report/index.html
```

### Coverage Exemptions

Some files are excluded from coverage requirements:

- `**/*.d.ts` - Type definitions
- `**/main.ts` - Application entry points
- `**/index.ts` - Re-export files
- `**/*.config.js` - Configuration files

---

## Test Data Management

### Seed Data for Testing

```bash
# Seed test database
cd services/chat-service
NODE_ENV=test npx prisma db seed
```

### Factories for Test Data

```typescript
// tests/factories/conversation.factory.ts

export const conversationFactory = {
  build: (overrides = {}) => ({
    id: uuid(),
    sellerId: 'seller-1',
    customerId: 'customer-1',
    status: 'open',
    channel: 'web',
    ...overrides,
  }),

  create: async (overrides = {}) => {
    const data = conversationFactory.build(overrides);
    return await prisma.conversation.create({ data });
  },
};
```

---

## Continuous Testing

### Pre-commit Hooks

```bash
# Install husky
npm install --save-dev husky

# Setup pre-commit hook
npx husky install
npx husky add .husky/pre-commit "npm test"
```

### CI/CD Integration

Tests run automatically on:
- Every pull request
- Every push to main/develop
- Nightly builds

See `.github/workflows/ci.yml` for configuration.

---

## Troubleshooting Tests

### Common Issues

**Tests timeout:**
```bash
# Increase timeout
jest.setTimeout(30000);
```

**Database connection errors:**
```bash
# Ensure test database is running
docker-compose up -d postgres

# Check DATABASE_URL environment variable
echo $DATABASE_URL
```

**WebSocket connection failures:**
```bash
# Start real-time service first
cd services/realtime-service && npm run start:dev
```

**Flaky tests:**
- Add proper wait conditions
- Use `waitFor` utilities
- Avoid hardcoded sleeps
- Mock time-dependent code

---

## Best Practices

1. **Arrange-Act-Assert Pattern**
   ```typescript
   it('should do something', () => {
     // Arrange
     const input = createTestData();

     // Act
     const result = functionUnderTest(input);

     // Assert
     expect(result).toEqual(expected);
   });
   ```

2. **Descriptive Test Names**
   ```typescript
   // Good
   it('should return 404 when conversation does not exist', () => {});

   // Bad
   it('should work', () => {});
   ```

3. **One Assertion Per Test** (when practical)

4. **Clean Up After Tests**
   ```typescript
   afterEach(async () => {
     await cleanupDatabase();
   });
   ```

5. **Use Test Fixtures**
   ```typescript
   const testFixtures = {
     validConversation: require('./fixtures/conversation.json'),
     invalidConversation: require('./fixtures/invalid-conversation.json'),
   };
   ```

---

## Resources

- [Jest Documentation](https://jestjs.io/)
- [Supertest Documentation](https://github.com/visionmedia/supertest)
- [k6 Documentation](https://k6.io/docs/)
- [Testing Best Practices](https://testingjavascript.com/)

---

**Last Updated**: 2025-10-04
**Version**: 1.0.0
