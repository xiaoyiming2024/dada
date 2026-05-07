import { Injectable } from '@nestjs/common';
import { EcommerceService } from '../../ecommerce/ecommerce.service';

@Injectable()
export class ProductService {
  constructor(private readonly ecommerce: EcommerceService) {}

  async search(input: { keyword: string; color?: string; limit?: number }) {
    const hits = await this.ecommerce.searchSameStyle({
      keyword: input.keyword,
      color: input.color,
      limit: input.limit ?? 6,
    });
    const fallback = hits.length === 0;
    return {
      items: hits,
      fallback,
      tip: fallback ? '暂无精准同款，已为您推荐相似风格' : undefined,
    };
  }
}
