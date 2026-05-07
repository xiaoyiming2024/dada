import { Inject, Injectable, Logger } from '@nestjs/common';
import { v4 as uuid } from 'uuid';
import {
  AiImageProvider,
  AiOutfitOrchestrator,
  AiPlannerProvider,
  AiVisionProvider,
  ImageGenResult,
  OutfitPlanDraft,
} from './ai.types';
import { OutfitPlan } from '../entities/outfit.entity';
import { autoQualityCheck } from './quality';

export const AI_VISION = 'AI_VISION_PROVIDER';
export const AI_PLANNER = 'AI_PLANNER_PROVIDER';
export const AI_IMAGE = 'AI_IMAGE_PROVIDER';

@Injectable()
export class AiOrchestratorService implements AiOutfitOrchestrator {
  private readonly logger = new Logger('AiOrchestrator');

  constructor(
    @Inject(AI_VISION) private readonly vision: AiVisionProvider,
    @Inject(AI_PLANNER) private readonly planner: AiPlannerProvider,
    @Inject(AI_IMAGE) private readonly image: AiImageProvider,
  ) {}

  async analyzeBodyOnly(input: {
    photoUrl?: string;
    height?: number;
    weight?: number;
    declaredBodyType?: string;
  }) {
    return this.vision.analyzeBody(input);
  }

  async generate(input: {
    userId: string;
    body: { photoUrl?: string; height?: number; weight?: number; declaredBodyType?: string };
    scene: any;
    weather: { temp: number; condition: string; city?: string };
    preferences?: any;
  }) {
    const t0 = Date.now();

    // Step 1: 多模态身材理解
    const bodyAnalysis = await this.vision.analyzeBody(input.body);

    // Step 2: 穿搭方案规划
    const drafts = await this.planner.planOutfits({
      body: bodyAnalysis,
      scene: input.scene,
      weather: input.weather,
      preferences: input.preferences,
    });

    // Step 3+4: 图像生成 + 三级质检（最多重试2次）
    const plans: OutfitPlan[] = [];
    for (const draft of drafts) {
      const plan = await this.generateWithRetry(draft, bodyAnalysis);
      plans.push(plan);
    }

    const costMs = Date.now() - t0;
    this.logger.log(`生成穿搭完成 user=${input.userId} 耗时=${costMs}ms 方案数=${plans.length}`);
    return { bodyAnalysis, plans, costMs };
  }

  private async generateWithRetry(
    draft: OutfitPlanDraft,
    body: any,
    maxAttempt = 3,
  ): Promise<OutfitPlan> {
    let lastResult: ImageGenResult | null = null;
    for (let i = 0; i < maxAttempt; i++) {
      const result = await this.image.generate({ draft, body });
      lastResult = result;
      const qc = autoQualityCheck(Math.floor(result.qualityScore * 1000) + i);
      if (qc.pass && result.qualityScore >= 0.65) {
        return this.toPlan(draft, result);
      }
      this.logger.warn(`质检未通过(第${i + 1}次)：${qc.issues.join('，')}`);
    }
    // 兜底：返回当前最后一次结果（前端可降级展示文字方案）
    return this.toPlan(draft, lastResult || { imageUrl: '', qualityScore: 0.5, blocked: false });
  }

  private toPlan(draft: OutfitPlanDraft, image: ImageGenResult): OutfitPlan {
    return {
      id: uuid(),
      name: draft.name,
      styleTags: draft.styleTags,
      items: draft.items,
      colorScheme: draft.colorScheme,
      reason: draft.reason,
      suitabilityScore: draft.suitabilityScore,
      imageUrl: image.imageUrl,
      qualityScore: image.qualityScore,
    };
  }
}
