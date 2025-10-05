# Admin Panel

The Admin Panel is a comprehensive Next.js application for system administrators to monitor, manage, and configure the entire Seller Center Chat System.

## Features

- **System Overview Dashboard**: Real-time metrics and performance monitoring
- **Seller Management**: Manage merchant accounts, tiers, and AI settings
- **Agent Management**: Manage support agents across all sellers
- **Analytics Visualization**: System-wide statistics and trends
- **Configuration Settings**: System-level configuration management
- **Health Monitoring**: Service status and system health checks

## Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **State Management**: Zustand
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **UI Icons**: Lucide React
- **Date Formatting**: date-fns

## Project Structure

```
admin-panel/
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Main admin panel
│   │   └── globals.css        # Global styles
│   ├── components/
│   │   ├── SystemOverview.tsx     # Dashboard with metrics
│   │   ├── SellerManagement.tsx   # Seller CRUD interface
│   │   └── AgentManagement.tsx    # Agent CRUD interface
│   └── lib/
│       ├── store.ts           # Zustand state management
│       └── utils.ts           # Utility functions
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
  - AI Orchestrator (port 3004)
  - Integration Service (port 3005)
- PostgreSQL with seeded data

### Installation

```bash
cd frontend/admin-panel
npm install
```

### Development

```bash
npm run dev
```

The admin panel will be available at http://localhost:3200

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
NEXT_PUBLIC_AI_API_URL=http://localhost:3004
NEXT_PUBLIC_INTEGRATION_API_URL=http://localhost:3005
```

## Features in Detail

### System Overview Dashboard

**Real-time Metrics:**
- Total conversations and active count
- AI handling rate (percentage of conversations handled by AI)
- Average response time (with target tracking)
- Total messages sent

**System Health:**
- Seller statistics (total, active, inactive)
- Agent statistics (total, online, offline)
- Service status monitoring (Chat, Real-time, AI services)

**Activity Visualization:**
- Conversation activity charts (placeholder for Recharts integration)
- Trend analysis over time

### Seller Management

**Features:**
- List all merchant accounts with pagination
- Search by company name or external ID
- View seller details (tier, status, AI settings)
- Edit seller information
- Manage AI configuration per seller
- Enable/disable sellers

**Seller Information:**
- Company name and external ID
- Account tier (Basic, Premium, Enterprise)
- Status (Active, Inactive)
- AI settings (enabled, max auto-responses)
- Join date

**Actions:**
- Edit seller details
- Configure AI settings
- Change tier/status
- Delete seller account

### Agent Management

**Features:**
- List all support agents across all sellers
- Filter by seller
- Search by name or email
- View agent details (role, status, capacity)
- Edit agent information
- Manage permissions

**Agent Information:**
- Name and email
- Associated seller
- Role (Agent, Supervisor, Admin)
- Status (Online, Offline, Busy, Away)
- Max concurrent chats
- Auto-assign enabled/disabled

**Actions:**
- Edit agent details
- Change role/permissions
- Update status
- Configure capacity
- Delete agent

### Analytics & Metrics

**Key Metrics:**
- Conversation volume trends
- AI vs Human handling rates
- Response time analysis
- Peak usage periods
- Seller performance comparison
- Agent productivity metrics

### Configuration Settings

**System Settings:**
- AI orchestrator configuration
- Rate limiting settings
- Notification preferences
- Security settings
- Feature flags

## API Integration

The admin panel connects to the following endpoints:

### Chat Service (port 3001)

- `GET /api/v1/statistics` - System-wide statistics
- `GET /api/v1/sellers` - List sellers
- `GET /api/v1/sellers/{id}` - Get seller details
- `PATCH /api/v1/sellers/{id}` - Update seller
- `GET /api/v1/agents` - List agents
- `GET /api/v1/agents/{id}` - Get agent details
- `PATCH /api/v1/agents/{id}` - Update agent

## State Management

Uses Zustand for global state:

- `stats`: System-wide statistics
- `sellers`: List of all sellers
- `selectedSeller`: Currently selected seller
- `agents`: List of all agents
- `selectedAgent`: Currently selected agent
- `currentView`: Active navigation view

## Navigation

- **Dashboard**: System overview and metrics
- **Sellers**: Merchant account management
- **Agents**: Support agent management
- **Settings**: System configuration

## Responsive Design

- **Desktop (1024px+)**: Full sidebar navigation with content area
- **Tablet/Mobile (< 1024px)**: Collapsible sidebar with hamburger menu

## Mock Data

For demo purposes, the admin panel includes fallback mock data:

**Sellers:**
- TechFlow Electronics (Premium)
- GadgetPro Store (Basic)

**Agents:**
- Sara Wilson (TechFlow, Agent, Online)
- Mike Chen (TechFlow, Supervisor, Offline)
- Emma Davis (GadgetPro, Agent, Online)

**Statistics:**
- 156 total conversations
- 23 active conversations
- 1,847 total messages
- 60% AI handling rate
- 45s average response time

## Security Considerations

- Admin panel should be behind authentication
- Role-based access control (RBAC)
- Audit logging for all changes
- IP whitelisting for production
- HTTPS only in production

## Future Enhancements

- [ ] Advanced analytics dashboards
- [ ] Export reports (PDF, CSV)
- [ ] Real-time alerts and notifications
- [ ] Audit log viewer
- [ ] Bulk operations (import/export sellers/agents)
- [ ] Advanced filtering and search
- [ ] System performance graphs
- [ ] AI model performance tracking
- [ ] Cost analysis and budgeting
- [ ] User activity monitoring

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

### Data not loading

- Ensure all backend services are running
- Check API URLs in environment variables
- Verify network connectivity
- Check browser console for errors

### Stats not updating

- Stats refresh every 30 seconds automatically
- Check Chat Service `/api/v1/statistics` endpoint
- Verify database connectivity

### Sellers/Agents not appearing

- Ensure database is seeded with test data
- Check API endpoints are accessible
- Verify CORS settings in backend services

## Development Guidelines

When adding new features:

1. Follow existing code structure
2. Use TypeScript strict mode
3. Add proper TypeScript types
4. Follow Tailwind CSS conventions
5. Test with mock data fallback
6. Update this README

## Access Control

**Recommended Roles:**
- **Super Admin**: Full access to all features
- **Admin**: Manage sellers and agents
- **Support Manager**: View-only access to statistics
- **Auditor**: Read-only access to all data

## Performance

- Lazy loading for large data sets
- Pagination for tables (50 items per page)
- Debounced search input
- Optimized re-renders with Zustand
- Cached API responses where appropriate

## License

Part of the Seller Center Chat System - Enterprise Edition
