import { EcommercePlatform } from '../entities/product.entity';

export interface ProductSearchInput {
  keyword: string;
  category?: string;
  color?: string;
  priceMin?: number;
  priceMax?: number;
  limit?: number;
}

export interface ProductSearchHit {
  platform: EcommercePlatform;
  externalId: string;
  title: string;
  imageUrl: string;
  detailUrl: string;
  price: number;
  originalPrice?: number;
  monthlySales: number;
  rating: number;
  returnRate: number;
  commissionRate: number;
  matchScore: number;
}

export interface EcommerceProvider {
  readonly platform: EcommercePlatform;
  search(input: ProductSearchInput): Promise<ProductSearchHit[]>;
}
