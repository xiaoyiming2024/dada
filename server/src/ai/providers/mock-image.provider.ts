import { Injectable } from '@nestjs/common';
import { AiImageProvider, ImageGenRequest, ImageGenResult } from '../ai.types';
import { autoQualityCheck } from '../quality';

/**
 * Mock 图像生成：返回带"AI 生成"水印参数的可访问占位图。
 * 真实接入时替换为 Seedream API。
 */
@Injectable()
export class MockImageProvider implements AiImageProvider {
  async generate(request: ImageGenRequest): Promise<ImageGenResult> {
    const { draft, body } = request;
    const seed = hash(`${draft.name}-${body.bodyType}-${draft.colorScheme}`);

    // 模拟生成耗时
    await sleep(400);

    const quality = autoQualityCheck(seed);

    // 占位图：使用 picsum.photos 返回与 seed 关联的稳定图，叠加文本作为水印示意
    const text = encodeURIComponent(`${draft.name} · AI生成`);
    const imageUrl = `https://picsum.photos/seed/${seed}/640/960?ai=${text}`;

    return {
      imageUrl,
      qualityScore: quality.score,
      blocked: false,
    };
  }
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
