# Seller Dashboard

The Seller Dashboard is a comprehensive Next.js application for managing customer conversations, providing real-time chat capabilities for seller agents.

## Features

- **Real-time Conversation Management**: View and respond to customer inquiries in real-time
- **WebSocket Integration**: Live message updates via Socket.io
- **Conversation Filtering**: Filter conversations by status (open, pending, resolved, closed)
- **Customer Information Panel**: View customer details, order history, and conversation metadata
- **Quick Replies**: Pre-configured message templates for faster responses
- **AI Handoff Visibility**: See which conversations were handled by AI and when
- **Status Management**: Update conversation status directly from the interface
- **Message Read Receipts**: Track which messages have been read
- **Responsive Design**: Mobile-friendly interface with adaptive layout

## Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **State Management**: Zustand
- **Styling**: Tailwind CSS
- **Real-time**: Socket.io Client
- **UI Icons**: Lucide React
- **Date Formatting**: date-fns

## Project Structure

```
seller-dashboard/
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Main dashboard page
│   │   └── globals.css        # Global styles
│   ├── components/
│   │   ├── ConversationList.tsx       # Conversation list sidebar
│   │   ├── ChatInterface.tsx          # Main chat interface
│   │   ├── CustomerInfoPanel.tsx      # Customer details panel
│   │   └── QuickReplies.tsx          # Quick reply templates
│   ├── lib/
│   │   ├── store.ts           # Zustand state management
│   │   └── utils.ts           # Utility functions
│   └── hooks/
│       └── useWebSocket.ts    # WebSocket connection hook
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.js
```

## Getting Started

### Prerequisites

- Node.js 20+
- Running backend services:
  - Chat Service (port 3001)
  - Real-time Service (port 3003)
- PostgreSQL with seeded data

### Installation

```bash
cd frontend/seller-dashboard
npm install
```

### Development

```bash
npm run dev
```

The dashboard will be available at http://localhost:3100

### Build

```bash
npm run build
npm start
```

## Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_CHAT_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=http://localhost:3003
```

## Features in Detail

### Conversation List

- Displays all conversations for the seller
- Real-time updates when new messages arrive
- Shows conversation status, customer info, and unread count
- Sortedby most recent activity
- Filter by status (all, open, pending)

### Chat Interface

- Send and receive messages in real-time
- View message history with timestamps
- Differentiate between customer, agent, AI, and system messages
- Change conversation status inline
- AI confidence scores displayed for AI-generated messages
- Message read receipts

### Customer Information Panel

- Customer contact information
- Conversation metadata (channel, started time, priority)
- AI handling information (if applicable)
- Recent order history
- Customer tags

### Quick Replies

- Pre-configured message templates
- Organized by category (greeting, general, product, shipping, policy, closing)
- Quick insertion into message input
- Customizable templates

## Mock Agent Data

For demo purposes, the dashboard uses a mock agent:

```typescript
{
  id: 'agent-sara-wilson',
  sellerId: 'seller-techflow',
  name: 'Sara Wilson',
  email: 'sara@techflow.com',
  role: 'agent',
  status: 'online'
}
```

This should match the seeded data in the database.

## WebSocket Events

The dashboard listens to the following WebSocket events:

- `connect` / `disconnect`: Connection status
- `message:new`: New message received
- `conversation:assigned`: Conversation assigned to agent
- `conversation:status_changed`: Conversation status updated
- `typing:start` / `typing:stop`: User typing indicators

## API Integration

The dashboard connects to the following API endpoints:

### Chat Service (port 3001)

- `GET /api/v1/conversations?sellerId={id}` - List conversations
- `GET /api/v1/conversations/{id}` - Get conversation details
- `POST /api/v1/conversations/{id}/messages` - Send message
- `PATCH /api/v1/conversations/{id}` - Update conversation

## State Management

Uses Zustand for global state:

- `currentAgent`: Current logged-in agent
- `conversations`: List of all conversations
- `selectedConversation`: Currently selected conversation
- `messages`: Messages for selected conversation
- `isConnected`: WebSocket connection status

## Responsive Design

- **Desktop (1280px+)**: Full three-column layout (list, chat, customer info)
- **Tablet (1024px - 1279px)**: Two-column layout (list, chat)
- **Mobile (< 1024px)**: Single column with toggle menu

## Future Enhancements

- [ ] File upload support
- [ ] Advanced conversation filters
- [ ] Agent performance analytics
- [ ] Conversation assignment logic
- [ ] Custom quick reply management
- [ ] Message search functionality
- [ ] Bulk conversation actions
- [ ] Export conversation history
- [ ] Voice/video call integration
- [ ] Multi-language support

## Testing

```bash
# Run tests
npm test

# Type checking
npm run type-check

# Linting
npm run lint
```

## Troubleshooting

### WebSocket not connecting

- Ensure Real-time Service is running on port 3003
- Check NEXT_PUBLIC_WS_URL environment variable
- Verify CORS settings in Real-time Service

### Conversations not loading

- Ensure Chat Service is running on port 3001
- Verify database is seeded with test data
- Check NEXT_PUBLIC_CHAT_API_URL environment variable

### Messages not updating in real-time

- Check WebSocket connection status (green dot in header)
- Verify agent ID matches seeded data
- Check browser console for WebSocket errors

## Contributing

When adding new features:

1. Follow existing code structure
2. Use TypeScript strict mode
3. Add proper TypeScript types
4. Follow Tailwind CSS conventions
5. Test real-time functionality
6. Update this README

## License

Part of the Seller Center Chat System - Enterprise Edition
