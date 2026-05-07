import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { existsSync, readdirSync, statSync, unlinkSync } from 'fs';
import { join } from 'path';
import dayjs from 'dayjs';
import { UserEntity } from '../../entities/user.entity';
import { OutfitEntity } from '../../entities/outfit.entity';
import { AiOrchestratorService } from '../../ai/ai-orchestrator.service';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger('Seed');

  constructor(
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    @InjectRepository(OutfitEntity) private readonly outfits: Repository<OutfitEntity>,
    private readonly ai: AiOrchestratorService,
  ) {}

  async onApplicationBootstrap() {
    const count = await this.users.count();
    if (count > 0) {
      this.logger.log(`已存在 ${count} 名用户，跳过 Seed`);
      return;
    }

    const demo = await this.users.save(
      this.users.create({
        openid: 'mock_openid_demo',
        nickname: '小林（演示）',
        avatar: 'https://picsum.photos/seed/demo/120/120',
        bodyType: '沙漏形',
        height: 165,
        weight: 52,
        skinTone: '中性',
        stylePreferences: ['法式优雅', '日常通勤'],
        colorPalette: { best: ['奶油白', '雾霾蓝', '豆沙粉'], avoid: ['荧光黄'] },
        photoAuthorized: false,
      }),
    );

    // 生成两条演示穿搭
    for (const scene of ['commute', 'date'] as const) {
      const ai = await this.ai.generate({
        userId: demo.id,
        body: { declaredBodyType: '沙漏形', height: 165 },
        scene,
        weather: { temp: 22, condition: '晴', city: '上海' },
      });
      const entity = this.outfits.create({
        userId: demo.id,
        scene,
        weather: { temp: 22, condition: '晴', city: '上海' },
        bodyAnalysis: ai.bodyAnalysis as any,
        plans: ai.plans,
        costMs: ai.costMs,
        saved: true,
        savedDate: dayjs().subtract(scene === 'date' ? 1 : 0, 'day').format('YYYY-MM-DD'),
      });
      await this.outfits.save(entity);
    }
    this.logger.log('演示数据已写入');
  }

  /**
   * PRD 合规：用户照片 30 天后自动清理。
   */
  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async cleanupExpiredPhotos() {
    const dir = join(process.cwd(), 'uploads', 'photos');
    if (!existsSync(dir)) return;
    const now = Date.now();
    const ttl = 30 * 24 * 3600 * 1000;
    let removed = 0;
    for (const name of readdirSync(dir)) {
      try {
        const p = join(dir, name);
        const s = statSync(p);
        if (now - s.mtimeMs > ttl) {
          unlinkSync(p);
          removed++;
        }
      } catch (err) {
        this.logger.warn(`清理失败: ${name}`);
      }
    }
    if (removed) this.logger.log(`已清理过期用户照片 ${removed} 张`);
  }
}
