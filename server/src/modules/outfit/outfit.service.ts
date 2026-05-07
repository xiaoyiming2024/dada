import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import dayjs from 'dayjs';
import { OutfitEntity, OutfitScene } from '../../entities/outfit.entity';
import { UserEntity } from '../../entities/user.entity';
import { FavoriteEntity } from '../../entities/favorite.entity';
import { AiOrchestratorService } from '../../ai/ai-orchestrator.service';

interface GenerateInput {
  userId: string;
  scene: OutfitScene;
  photoUrl?: string;
  weather?: { temp: number; condition: string; city?: string };
  preferences?: { stylePreferences?: string[]; budget?: 'low' | 'mid' | 'high' };
}

@Injectable()
export class OutfitService {
  constructor(
    @InjectRepository(OutfitEntity) private readonly outfits: Repository<OutfitEntity>,
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    @InjectRepository(FavoriteEntity) private readonly favorites: Repository<FavoriteEntity>,
    private readonly ai: AiOrchestratorService,
  ) {}

  async generate(input: GenerateInput): Promise<OutfitEntity> {
    const user = await this.users.findOne({ where: { id: input.userId } });
    const weather = input.weather || mockWeather();

    const aiInput = {
      userId: input.userId,
      body: {
        photoUrl: input.photoUrl,
        height: user?.height,
        weight: user?.weight,
        declaredBodyType: user?.bodyType,
      },
      scene: input.scene,
      weather,
      preferences: {
        stylePreferences: input.preferences?.stylePreferences || user?.stylePreferences,
        budget: input.preferences?.budget,
      },
    };

    const { bodyAnalysis, plans, costMs } = await this.ai.generate(aiInput);

    const entity = this.outfits.create({
      userId: input.userId,
      scene: input.scene,
      weather,
      bodyAnalysis: bodyAnalysis as any,
      plans,
      costMs,
    });
    return this.outfits.save(entity);
  }

  async findById(id: string, userId: string): Promise<OutfitEntity> {
    const outfit = await this.outfits.findOne({ where: { id, userId } });
    if (!outfit) throw new NotFoundException('穿搭方案不存在');
    return outfit;
  }

  async saveToCalendar(id: string, userId: string, date?: string): Promise<OutfitEntity> {
    const outfit = await this.findById(id, userId);
    outfit.saved = true;
    outfit.savedDate = date || dayjs().format('YYYY-MM-DD');
    return this.outfits.save(outfit);
  }

  async listRecent(userId: string, limit = 6): Promise<OutfitEntity[]> {
    return this.outfits.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async listByMonth(userId: string, month: string): Promise<OutfitEntity[]> {
    const start = dayjs(month + '-01');
    if (!start.isValid()) return [];
    const end = start.endOf('month');
    return this.outfits.find({
      where: {
        userId,
        saved: true,
        savedDate: Between(start.format('YYYY-MM-DD'), end.format('YYYY-MM-DD')),
      },
      order: { savedDate: 'ASC' },
    });
  }

  async toggleFavorite(userId: string, outfitId: string): Promise<{ favorited: boolean }> {
    const exists = await this.favorites.findOne({ where: { userId, outfitId } });
    if (exists) {
      await this.favorites.remove(exists);
      return { favorited: false };
    }
    await this.favorites.save(this.favorites.create({ userId, outfitId }));
    return { favorited: true };
  }

  async listFavorites(userId: string): Promise<OutfitEntity[]> {
    const favs = await this.favorites.find({ where: { userId }, order: { createdAt: 'DESC' } });
    if (!favs.length) return [];
    const ids = favs.map((f) => f.outfitId);
    return this.outfits.find({ where: ids.map((id) => ({ id, userId })) });
  }

  async deleteSaved(userId: string, id: string): Promise<void> {
    await this.outfits.update({ id, userId }, { saved: false, savedDate: () => 'NULL' });
  }
}

function mockWeather() {
  // 简易"今日天气"Mock；真实环境接入和风天气/心知天气
  const month = new Date().getMonth() + 1;
  if (month >= 6 && month <= 8) return { temp: 30, condition: '晴', city: '上海' };
  if (month >= 12 || month <= 2) return { temp: 6, condition: '多云', city: '上海' };
  return { temp: 20, condition: '晴', city: '上海' };
}
