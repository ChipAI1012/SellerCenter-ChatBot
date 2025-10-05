import { Injectable } from '@nestjs/common';

interface Product {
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

@Injectable()
export class ProductsService {
  private products: Product[] = [
    {
      id: 'prod-headset-001',
      sellerId: 'seller-techflow',
      name: 'POPUP Gaming Headset Pro',
      description:
        'Premium gaming headset with 7.1 surround sound, noise-canceling microphone, and RGB lighting',
      price: 89.99,
      currency: 'USD',
      inventory: 150,
      category: 'Gaming Accessories',
      images: [
        'https://example.com/headset-1.jpg',
        'https://example.com/headset-2.jpg',
      ],
      specifications: {
        'Sound': '7.1 Surround Sound',
        'Microphone': 'Noise-Canceling',
        'Connection': 'USB + 3.5mm',
        'Compatibility': 'PC, PS5, Xbox, Switch',
        'RGB Lighting': 'Customizable',
        'Cable Length': '2m',
      },
      inStock: true,
    },
    {
      id: 'prod-keyboard-001',
      sellerId: 'seller-techflow',
      name: 'Mechanical Gaming Keyboard RGB',
      description: 'Full-size mechanical keyboard with Cherry MX switches and customizable RGB',
      price: 129.99,
      currency: 'USD',
      inventory: 85,
      category: 'Gaming Accessories',
      images: ['https://example.com/keyboard-1.jpg'],
      specifications: {
        'Switches': 'Cherry MX Red',
        'Layout': '104-key Full Size',
        'Backlighting': 'RGB Per-key',
        'Connection': 'USB Type-C',
        'Keycaps': 'PBT Double-shot',
      },
      inStock: true,
    },
    {
      id: 'prod-mouse-001',
      sellerId: 'seller-techflow',
      name: 'Wireless Gaming Mouse',
      description: 'High-precision wireless gaming mouse with 16000 DPI sensor',
      price: 69.99,
      currency: 'USD',
      inventory: 200,
      category: 'Gaming Accessories',
      images: ['https://example.com/mouse-1.jpg'],
      specifications: {
        'DPI': 'Up to 16000',
        'Connection': 'Wireless 2.4GHz + Bluetooth',
        'Battery Life': 'Up to 70 hours',
        'Buttons': '8 Programmable',
        'Weight': '85g',
      },
      inStock: true,
    },
    {
      id: 'prod-monitor-001',
      sellerId: 'seller-techflow',
      name: '27" 4K Gaming Monitor',
      description: '4K UHD gaming monitor with 144Hz refresh rate and HDR support',
      price: 499.99,
      currency: 'USD',
      inventory: 25,
      category: 'Monitors',
      images: ['https://example.com/monitor-1.jpg'],
      specifications: {
        'Size': '27 inches',
        'Resolution': '3840 x 2160 (4K UHD)',
        'Refresh Rate': '144Hz',
        'Panel Type': 'IPS',
        'Response Time': '1ms',
        'HDR': 'HDR10',
      },
      inStock: true,
    },
    {
      id: 'prod-chair-001',
      sellerId: 'seller-techflow',
      name: 'Ergonomic Gaming Chair',
      description: 'Premium ergonomic gaming chair with lumbar support and adjustable armrests',
      price: 299.99,
      currency: 'USD',
      inventory: 0,
      category: 'Furniture',
      images: ['https://example.com/chair-1.jpg'],
      specifications: {
        'Material': 'PU Leather',
        'Max Weight': '150kg',
        'Adjustable Height': 'Yes',
        'Lumbar Support': 'Built-in',
        'Armrests': '4D Adjustable',
      },
      inStock: false,
    },
  ];

  findAll(sellerId?: string): Product[] {
    if (sellerId) {
      return this.products.filter((p) => p.sellerId === sellerId);
    }
    return this.products;
  }

  findOne(id: string): Product | undefined {
    return this.products.find((p) => p.id === id);
  }

  search(query: string, sellerId?: string, limit = 10): Product[] {
    let results = this.products;

    if (sellerId) {
      results = results.filter((p) => p.sellerId === sellerId);
    }

    const queryLower = query.toLowerCase();
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(queryLower) ||
        p.description.toLowerCase().includes(queryLower) ||
        p.category.toLowerCase().includes(queryLower)
    );

    return results.slice(0, limit);
  }

  checkInventory(productId: string): { quantity: number; inStock: boolean; locations: string[] } {
    const product = this.findOne(productId);

    if (!product) {
      return { quantity: 0, inStock: false, locations: [] };
    }

    return {
      quantity: product.inventory,
      inStock: product.inStock,
      locations: product.inStock ? ['Warehouse A', 'Store 1'] : [],
    };
  }

  getSimilarProducts(productId: string, limit = 5): Product[] {
    const product = this.findOne(productId);
    if (!product) return [];

    return this.products
      .filter((p) => p.id !== productId && p.category === product.category && p.sellerId === product.sellerId)
      .slice(0, limit);
  }
}
