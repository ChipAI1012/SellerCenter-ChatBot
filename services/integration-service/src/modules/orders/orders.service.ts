import { Injectable } from '@nestjs/common';

interface Order {
  id: string;
  customerId: string;
  sellerId: string;
  status: string;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  currency: string;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  trackingNumber?: string;
  createdAt: Date;
  updatedAt: Date;
  estimatedDelivery?: Date;
}

@Injectable()
export class OrdersService {
  private orders: Order[] = [
    {
      id: 'order-12345',
      customerId: 'customer-alex',
      sellerId: 'seller-techflow',
      status: 'shipped',
      items: [
        {
          productId: 'prod-headset-001',
          productName: 'POPUP Gaming Headset Pro',
          quantity: 1,
          price: 89.99,
        },
        {
          productId: 'prod-mouse-001',
          productName: 'Wireless Gaming Mouse',
          quantity: 1,
          price: 69.99,
        },
      ],
      total: 159.98,
      currency: 'USD',
      shippingAddress: {
        street: '123 Main St',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '94105',
        country: 'USA',
      },
      trackingNumber: 'TRACK123456789',
      createdAt: new Date('2025-10-01'),
      updatedAt: new Date('2025-10-03'),
      estimatedDelivery: new Date('2025-10-06'),
    },
    {
      id: 'order-67890',
      customerId: 'customer-jennifer',
      sellerId: 'seller-techflow',
      status: 'processing',
      items: [
        {
          productId: 'prod-monitor-001',
          productName: '27" 4K Gaming Monitor',
          quantity: 1,
          price: 499.99,
        },
      ],
      total: 499.99,
      currency: 'USD',
      shippingAddress: {
        street: '456 Oak Ave',
        city: 'Los Angeles',
        state: 'CA',
        zipCode: '90001',
        country: 'USA',
      },
      createdAt: new Date('2025-10-03'),
      updatedAt: new Date('2025-10-03'),
      estimatedDelivery: new Date('2025-10-10'),
    },
  ];

  findAll(customerId?: string, sellerId?: string): Order[] {
    let results = this.orders;

    if (customerId) {
      results = results.filter((o) => o.customerId === customerId);
    }

    if (sellerId) {
      results = results.filter((o) => o.sellerId === sellerId);
    }

    return results;
  }

  findOne(id: string): Order | undefined {
    return this.orders.find((o) => o.id === id);
  }

  getStatus(orderId: string): { status: string; trackingNumber?: string; estimatedDelivery?: Date } | null {
    const order = this.findOne(orderId);
    if (!order) return null;

    return {
      status: order.status,
      trackingNumber: order.trackingNumber,
      estimatedDelivery: order.estimatedDelivery,
    };
  }

  getTracking(orderId: string): {
    orderId: string;
    status: string;
    trackingNumber?: string;
    trackingEvents: Array<{ timestamp: Date; status: string; location: string }>;
  } | null {
    const order = this.findOne(orderId);
    if (!order) return null;

    return {
      orderId: order.id,
      status: order.status,
      trackingNumber: order.trackingNumber,
      trackingEvents: [
        {
          timestamp: new Date('2025-10-01T10:00:00Z'),
          status: 'Order Placed',
          location: 'Online',
        },
        {
          timestamp: new Date('2025-10-02T14:30:00Z'),
          status: 'Processing',
          location: 'Warehouse A',
        },
        {
          timestamp: new Date('2025-10-03T09:15:00Z'),
          status: 'Shipped',
          location: 'San Francisco, CA',
        },
        {
          timestamp: new Date('2025-10-04T11:20:00Z'),
          status: 'In Transit',
          location: 'Los Angeles, CA',
        },
      ],
    };
  }
}
