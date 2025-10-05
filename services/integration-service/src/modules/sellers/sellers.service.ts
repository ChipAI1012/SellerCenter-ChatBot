import { Injectable } from '@nestjs/common';

interface Seller {
  id: string;
  companyName: string;
  tier: string;
  status: string;
  contactEmail: string;
  supportHours: {
    start: number;
    end: number;
    days: number[];
  };
  policies: {
    returnPolicy: string;
    shippingPolicy: string;
    warrantyPolicy: string;
  };
}

@Injectable()
export class SellersService {
  private sellers: Seller[] = [
    {
      id: 'seller-techflow',
      companyName: 'TechFlow Electronics',
      tier: 'premium',
      status: 'active',
      contactEmail: 'support@techflow.com',
      supportHours: {
        start: 9,
        end: 18,
        days: [1, 2, 3, 4, 5],
      },
      policies: {
        returnPolicy: '30-day return policy for unopened items',
        shippingPolicy: 'Free shipping on orders over $50. Standard shipping 3-5 business days.',
        warrantyPolicy: '1-year manufacturer warranty on all electronics',
      },
    },
    {
      id: 'seller-greenfashion',
      companyName: 'Green Fashion Store',
      tier: 'basic',
      status: 'active',
      contactEmail: 'hello@greenfashion.com',
      supportHours: {
        start: 10,
        end: 19,
        days: [1, 2, 3, 4, 5],
      },
      policies: {
        returnPolicy: '14-day return policy with tags attached',
        shippingPolicy: 'Standard shipping $5.99. Free on orders over $75.',
        warrantyPolicy: 'No warranty on fashion items',
      },
    },
  ];

  findAll(): Seller[] {
    return this.sellers;
  }

  findOne(id: string): Seller | undefined {
    return this.sellers.find((s) => s.id === id);
  }

  getInfo(sellerId: string): Seller | undefined {
    return this.findOne(sellerId);
  }
}
