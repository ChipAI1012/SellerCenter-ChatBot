// Seller Center Chat - Shared Types

// ============================================
// User Types
// ============================================

export interface Seller {
  id: string;
  externalSellerId: string;
  companyName: string;
  tier: 'basic' | 'premium' | 'enterprise';
  status: 'active' | 'inactive' | 'suspended';
  chatSettings?: ChatSettings;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatSettings {
  ai?: {
    enabled: boolean;
    businessHoursOnly?: boolean;
    maxAutoResponses?: number;
  };
  businessHours?: {
    start: number;
    end: number;
    days: number[];
  };
}

export interface SellerAgent {
  id: string;
  sellerId: string;
  externalUserId: string;
  name: string;
  email: string;
  role: 'agent' | 'supervisor' | 'admin';
  status: 'online' | 'offline' | 'busy' | 'away';
  maxConcurrentChats: number;
  autoAssign: boolean;
  lastActiveAt?: Date;
}

export interface Customer {
  id: string;
  externalCustomerId: string;
  email?: string;
  name?: string;
  profileData?: Record<string, any>;
  communicationPreferences?: Record<string, any>;
}

// ============================================
// Conversation Types
// ============================================

export interface Conversation {
  id: string;
  sellerId: string;
  customerId: string;
  assignedAgentId?: string;
  status: ConversationStatus;
  channel: Channel;
  priority: Priority;
  orderId?: string;
  productIds: string[];
  tags: string[];
  metadata?: Record<string, any>;
  aiHandled: boolean;
  aiConfidenceScore?: number;
  aiTurnCount: number;
  firstMessageAt?: Date;
  lastMessageAt?: Date;
  firstResponseAt?: Date;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  // Relations
  seller?: Seller;
  customer?: Customer;
  assignedAgent?: SellerAgent;
  messages?: Message[];
}

export type ConversationStatus = 'open' | 'pending' | 'resolved' | 'closed';
export type Channel = 'web' | 'mobile' | 'email';
export type Priority = 'low' | 'normal' | 'high' | 'urgent';

export interface ConversationListItem {
  id: string;
  customer: {
    id: string;
    name?: string;
    email?: string;
  };
  lastMessage?: {
    content: string;
    createdAt: Date;
  };
  unreadCount: number;
  status: ConversationStatus;
  priority: Priority;
  assignedAgent?: {
    id: string;
    name: string;
  };
  updatedAt: Date;
}

// ============================================
// Message Types
// ============================================

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderType: SenderType;
  content: string;
  contentType: ContentType;
  attachments?: Attachment[];
  metadata?: Record<string, any>;
  isAiGenerated: boolean;
  aiModel?: string;
  aiConfidence?: number;
  aiIntent?: string;
  deliveredAt?: Date;
  readAt?: Date;
  createdAt: Date;
}

export type SenderType = 'customer' | 'agent' | 'ai' | 'system';
export type ContentType = 'text' | 'image' | 'file' | 'product_card';

export interface Attachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  url: string;
}

// ============================================
// AI Types
// ============================================

export interface AIProcessRequest {
  conversation_id: string;
  message: string;
  seller_id: string;
  customer_id: string;
  conversation_history: Message[];
  context?: Record<string, any>;
}

export interface AIProcessResponse {
  should_respond: boolean;
  response?: string;
  confidence?: number;
  intent?: string;
  agent_type?: string;
  tools_used: string[];
  reason?: string;
}

export interface AIInteraction {
  id: string;
  conversationId: string;
  messageId?: string;
  agentType: string;
  intent: string;
  inputPrompt: string;
  outputResponse: string;
  confidenceScore: number;
  toolsUsed: string[];
  executionTimeMs: number;
  escalated: boolean;
  escalationReason?: string;
  createdAt: Date;
}

// ============================================
// WebSocket Event Types
// ============================================

export interface WebSocketEvent<T = any> {
  event: string;
  data: T;
  timestamp: string;
}

export interface ConnectedEvent {
  socketId: string;
  userId: string;
  timestamp: string;
}

export interface MessageNewEvent {
  conversationId: string;
  message: Message;
  timestamp: string;
}

export interface TypingEvent {
  userId: string;
  conversationId: string;
  timestamp: string;
}

export interface PresenceEvent {
  userId: string;
  status: 'online' | 'offline' | 'away' | 'busy';
  timestamp: string;
}

export interface ParticipantEvent {
  userId: string;
  conversationId: string;
  timestamp: string;
}

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T> {
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface ConversationStats {
  total: number;
  open: number;
  pending: number;
  resolvedToday: number;
  avgAITurns: number;
}

// ============================================
// Product Types (from Integration Service)
// ============================================

export interface Product {
  id: string;
  sellerId: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  inventory: number;
  category: string;
  images: string[];
  specifications: Record<string, string>;
  inStock: boolean;
}

export interface ProductInventory {
  quantity: number;
  inStock: boolean;
  locations: string[];
}

// ============================================
// Order Types (from Integration Service)
// ============================================

export interface Order {
  id: string;
  customerId: string;
  sellerId: string;
  status: OrderStatus;
  items: OrderItem[];
  total: number;
  currency: string;
  shippingAddress: Address;
  trackingNumber?: string;
  createdAt: Date;
  updatedAt: Date;
  estimatedDelivery?: Date;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface TrackingInfo {
  orderId: string;
  status: string;
  trackingNumber?: string;
  trackingEvents: TrackingEvent[];
}

export interface TrackingEvent {
  timestamp: Date;
  status: string;
  location: string;
}

// ============================================
// Form Types
// ============================================

export interface CreateConversationDto {
  sellerId: string;
  customerId: string;
  channel: Channel;
  priority?: Priority;
  orderId?: string;
  productIds?: string[];
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface UpdateConversationDto {
  status?: ConversationStatus;
  priority?: Priority;
  assignedAgentId?: string;
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface SendMessageDto {
  senderId: string;
  senderType: SenderType;
  content: string;
  contentType?: ContentType;
  attachments?: any;
  metadata?: Record<string, any>;
}

// ============================================
// Error Types
// ============================================

export interface ApiError {
  statusCode: number;
  message: string;
  error: string;
  timestamp: string;
}
