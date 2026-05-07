import { Injectable } from '@nestjs/common';
import { EcommerceProvider, ProductSearchHit, ProductSearchInput } from '../ecommerce.types';

@Injectable()
export class MockTaobaoProvider implements EcommerceProvider {
  readonly platform = 'taobao' as const;

  async search(input: ProductSearchInput): Promise<ProductSearchHit[]> {
    return generateHits('taobao', input, 5);
  }
}

@Injectable()
export class MockJdProvider implements EcommerceProvider {
  readonly platform = 'jd' as const;
  async search(input: ProductSearchInput): Promise<ProductSearchHit[]> {
    return generateHits('jd', input, 4);
  }
}

@Injectable()
export class MockPddProvider implements EcommerceProvider {
  readonly platform = 'pdd' as const;
  async search(input: ProductSearchInput): Promise<ProductSearchHit[]> {
    return generateHits('pdd', input, 4);
  }
}

function generateHits(
  platform: 'taobao' | 'jd' | 'pdd',
  input: ProductSearchInput,
  count: number,
): ProductSearchHit[] {
  const hits: ProductSearchHit[] = [];
  const seedBase = hashCode(`${platform}-${input.keyword}-${input.color || ''}`);
  for (let i = 0; i < count; i++) {
    const seed = seedBase + i * 31;
    const price = roundPrice(50 + (seed % 800));
    const original = roundPrice(price + 20 + (seed % 200));
    const sales = 100 + (seed % 9000);
    const rating = 4 + ((seed % 100) / 100) * 0.99;
    const returnRate = 0.1 + ((seed % 50) / 100) * 0.6;
    const matchScore = 0.6 + ((seed % 35) / 100);
    const titleColor = input.color ? `${input.color} ` : '';
    hits.push({
      platform,
      externalId: `${platform}_${seed}`,
      title: `${titleColor}${input.keyword} ${PLATFORM_TAGS[platform][i % 3]}`,
      imageUrl: `https://picsum.photos/seed/${platform}-${seed}/400/400`,
      detailUrl: `https://example.com/${platform}/item/${seed}`,
      price,
      originalPrice: original,
      monthlySales: sales,
      rating: round(rating, 1),
      returnRate: round(returnRate, 3),
      commissionRate: round(2 + (seed % 25), 2),
      matchScore: round(matchScore, 2),
    });
  }
  return hits;
}

const PLATFORM_TAGS: Record<string, string[]> = {
  taobao: ['优选店', '官方授权', '人气爆款'],
  jd: ['品质京选', '正品保障', '京东自营'],
  pdd: ['百亿补贴', '工厂直发', '限时秒杀'],
};

function hashCode(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function round(n: number, p: number) {
  const k = Math.pow(10, p);
  return Math.round(n * k) / k;
}

function roundPrice(n: number) {
  return Math.round(n * 100) / 100;
}
