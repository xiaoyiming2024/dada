import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../../entities/user.entity';
import { AiOrchestratorService } from '../../ai/ai-orchestrator.service';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    private readonly ai: AiOrchestratorService,
  ) {}

  async findById(id: string): Promise<UserEntity> {
    const user = await this.users.findOne({ where: { id } });
    if (!user) throw new NotFoundException('用户不存在');
    return user;
  }

  async updateProfile(id: string, patch: Partial<UserEntity>) {
    await this.users.update(id, patch);
    return this.findById(id);
  }

  async analyzeBody(
    id: string,
    photoUrl: string | undefined,
    declared?: { height?: number; weight?: number; bodyType?: string },
  ) {
    const analysis = await this.ai.analyzeBodyOnly({
      photoUrl,
      height: declared?.height,
      weight: declared?.weight,
      declaredBodyType: declared?.bodyType,
    });

    await this.users.update(id, {
      bodyType: analysis.bodyType as any,
      height: analysis.heightEstimate,
      skinTone: analysis.skinTone as any,
      stylePreferences: analysis.styleSuggestion,
      colorPalette: { best: analysis.colorPalette?.bestColors, avoid: analysis.colorPalette?.avoidColors },
      photoAuthorized: !!photoUrl,
    });

    return analysis;
  }
}
