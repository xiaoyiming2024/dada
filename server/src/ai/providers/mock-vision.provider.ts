import { Injectable, Logger } from '@nestjs/common';
import { AiVisionProvider, BodyAnalysisInput, BodyAnalysisResult } from '../ai.types';

/**
 * Mock 实现：模拟豆包 Vision 4.0 的多模态身材理解。
 * 真实接入时替换为 src/ai/providers/doubao-vision.provider.ts。
 */
@Injectable()
export class MockVisionProvider implements AiVisionProvider {
  private readonly logger = new Logger('MockVision');

  async analyzeBody(input: BodyAnalysisInput): Promise<BodyAnalysisResult> {
    const start = Date.now();

    const declared = input.declaredBodyType as BodyAnalysisResult['bodyType'] | undefined;
    const fallback: BodyAnalysisResult = {
      bodyType: declared || '沙漏形',
      heightEstimate: input.height || 165,
      skinTone: '中性',
      shoulderWidth: '中',
      waistDefinition: '明显',
      hipShape: '中',
      legProportion: '中',
      styleSuggestion: ['法式优雅', '日常通勤', '清新甜美'],
      avoidItems: ['过度蓬松的廓形外套', '紧身且过短的下装'],
      colorPalette: {
        bestColors: ['奶油白', '雾霾蓝', '豆沙粉', '焦糖色'],
        avoidColors: ['荧光黄', '深紫红'],
      },
      confidence: input.photoUrl ? 0.86 : 0.55,
    };

    if (!input.photoUrl) {
      this.logger.log(`未上传照片，使用默认身材模型 (${fallback.bodyType})`);
    } else {
      this.logger.log(`分析照片 ${input.photoUrl}，置信度 ${fallback.confidence}`);
    }

    await sleep(120);
    this.logger.debug(`vision耗时 ${Date.now() - start}ms`);
    return fallback;
  }
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
