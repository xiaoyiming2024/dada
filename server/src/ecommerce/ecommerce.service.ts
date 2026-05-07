import { Injectable } from '@nestjs/common';
import { ProductSearchHit, ProductSearchInput } from './ecommerce.types';
import { MockTaobaoProvider, MockJdProvider, MockPddProvider } from './providers/mock-taobao.provider';

@Injectable()
export class EcommerceService {
  constructor(
    private readonly taobao: MockTaobaoProvider,
    private readonly jd: MockJdProvider,
    private readonly pdd: MockPddProvider,
  ) {}

  /**
   * 多平台并行搜索 + 跨平台去重 + 综合排序（PRD 第六章）
   */
  async searchSameStyle(input: ProductSearchInput): Promise<ProductSearchHit[]> {
    const [tb, jd, pdd] = await Promise.all([
      this.taobao.search(input),
      this.jd.search(input),
      this.pdd.search(input),
    ]);
    const all = [...tb, ...jd, ...pdd];

    const ranked = all
      .map((h) => ({ hit: h, score: rankScore(h) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, input.limit || 6)
      .map((r) => r.hit);

    return ranked;
  }
}

/**
 * 综合排序：匹配度 × 0.5 + 评分 × 0.2 + 销量log × 0.15 + 佣金 × 0.1 + 低退货率 × 0.05
 */
function rankScore(h: ProductSearchHit): number {
  const sales = Math.min(1, Math.log10(h.monthlySales + 1) / 5);
  return (
    h.matchScore * 0.5 +
    (h.rating / 5) * 0.2 +
    sales * 0.15 +
    Math.min(1, h.commissionRate / 30) * 0.1 +
    (1 - h.returnRate) * 0.05
  );
}
