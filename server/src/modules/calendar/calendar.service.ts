import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import dayjs from 'dayjs';
import { OutfitEntity } from '../../entities/outfit.entity';

export interface MonthEntry {
  date: string;
  outfitId: string;
  scene: string;
  cover: string;
  styleTags: string[];
}

@Injectable()
export class CalendarService {
  constructor(@InjectRepository(OutfitEntity) private readonly outfits: Repository<OutfitEntity>) {}

  async getMonth(userId: string, month: string): Promise<MonthEntry[]> {
    const m = dayjs(month + '-01');
    if (!m.isValid()) return [];
    const list = await this.outfits.find({
      where: {
        userId,
        saved: true,
        savedDate: Between(m.format('YYYY-MM-DD'), m.endOf('month').format('YYYY-MM-DD')),
      },
      order: { savedDate: 'ASC' },
    });
    return list.map((o) => ({
      date: o.savedDate as string,
      outfitId: o.id,
      scene: o.scene,
      cover: o.plans[0]?.imageUrl || '',
      styleTags: o.plans[0]?.styleTags || [],
    }));
  }

  /**
   * 月度统计（PRD：穿搭频率、风格分布、色彩偏好、单品复用率、多样性评分）
   */
  async getStats(userId: string, month: string) {
    const m = dayjs(month + '-01');
    if (!m.isValid()) return emptyStats(month);
    const days = m.daysInMonth();
    const list = await this.outfits.find({
      where: {
        userId,
        saved: true,
        savedDate: Between(m.format('YYYY-MM-DD'), m.endOf('month').format('YYYY-MM-DD')),
      },
    });

    const usedDays = new Set(list.map((o) => o.savedDate)).size;
    const styleCount: Record<string, number> = {};
    const colorCount: Record<string, number> = {};
    const itemCount: Record<string, number> = {};

    for (const o of list) {
      const plan = o.plans[0];
      if (!plan) continue;
      for (const t of plan.styleTags) styleCount[t] = (styleCount[t] || 0) + 1;
      const colors = plan.colorScheme.split(/[×x×、,，\s]/).filter(Boolean);
      for (const c of colors) colorCount[c] = (colorCount[c] || 0) + 1;
      const items = [
        plan.items.top.keyword,
        plan.items.bottom.keyword,
        plan.items.shoes.keyword,
        ...plan.items.accessories.map((a) => a.keyword),
      ];
      for (const it of items) itemCount[it] = (itemCount[it] || 0) + 1;
    }

    const reuseCount = Object.values(itemCount).filter((c) => c >= 2).length;
    const reuseRate = Object.keys(itemCount).length
      ? reuseCount / Object.keys(itemCount).length
      : 0;
    const styleVariety = Object.keys(styleCount).length;
    const diversityScore = Math.min(5, Math.round((styleVariety / Math.max(1, list.length)) * 10) / 2);

    return {
      month,
      totalSaved: list.length,
      frequency: round(usedDays / days, 2),
      styleDistribution: topN(styleCount, 5),
      colorPreference: topN(colorCount, 5),
      itemReuseRate: round(reuseRate, 2),
      diversityScore,
    };
  }
}

function topN(obj: Record<string, number>, n: number) {
  return Object.entries(obj)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([key, count]) => ({ key, count }));
}

function round(n: number, p: number) {
  const k = Math.pow(10, p);
  return Math.round(n * k) / k;
}

function emptyStats(month: string) {
  return {
    month,
    totalSaved: 0,
    frequency: 0,
    styleDistribution: [],
    colorPreference: [],
    itemReuseRate: 0,
    diversityScore: 0,
  };
}
