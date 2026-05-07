import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ShareEntity } from '../../entities/share.entity';
import { OutfitEntity } from '../../entities/outfit.entity';

@Injectable()
export class ShareService {
  constructor(
    @InjectRepository(ShareEntity) private readonly shares: Repository<ShareEntity>,
    @InjectRepository(OutfitEntity) private readonly outfits: Repository<OutfitEntity>,
  ) {}

  async createVote(userId: string, outfitId: string) {
    const outfit = await this.outfits.findOne({ where: { id: outfitId, userId } });
    if (!outfit) throw new NotFoundException('穿搭方案不存在');

    const share = await this.shares.save(
      this.shares.create({
        userId,
        outfitId,
        type: 'vote',
        meta: {
          plans: outfit.plans.map((p) => ({ id: p.id, name: p.name, image: p.imageUrl })),
        },
      }),
    );

    return {
      shareId: share.id,
      shareUrl: `pages/share/vote?id=${share.id}`,
      coverImage: outfit.plans[0]?.imageUrl,
      title: '请帮我选今日穿搭',
    };
  }

  async createPoster(userId: string, outfitId: string) {
    const outfit = await this.outfits.findOne({ where: { id: outfitId, userId } });
    if (!outfit) throw new NotFoundException('穿搭方案不存在');

    const share = await this.shares.save(
      this.shares.create({
        userId,
        outfitId,
        type: 'poster',
        meta: {
          plan: outfit.plans[0],
          scene: outfit.scene,
          weather: outfit.weather,
        },
      }),
    );

    return {
      shareId: share.id,
      // 海报图：实际场景由前端 canvas 合成；这里直接返回方案主图，前端叠加日期/品牌信息
      posterImage: outfit.plans[0]?.imageUrl,
      mainText: outfit.plans[0]?.name || '今日穿搭',
      subText: `${outfit.weather.city || ''} ${outfit.weather.temp}°C ${outfit.weather.condition}`,
    };
  }

  async vote(shareId: string, planId: string) {
    const share = await this.shares.findOne({ where: { id: shareId, type: 'vote' } });
    if (!share) throw new NotFoundException('投票不存在或已过期');
    share.voteCount += 1;
    share.meta = share.meta || {};
    share.meta.votes = share.meta.votes || {};
    share.meta.votes[planId] = (share.meta.votes[planId] || 0) + 1;
    await this.shares.save(share);
    return { success: true, totalVotes: share.voteCount };
  }
}
