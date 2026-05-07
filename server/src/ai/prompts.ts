/**
 * Prompt 工程模板（与 PRD 第五章一致）
 * 即使在 Mock 阶段也保留完整模板，便于后续替换为豆包 Vision / Seedream 时直接使用。
 */

export const BODY_ANALYSIS_PROMPT = `你是一位专业的形象顾问。请分析这张照片中人物的身材特征，输出以下JSON格式：

{
  "body_type": "梨形/苹果形/沙漏形/H形/倒三角",
  "height_estimate": "cm",
  "skin_tone": "冷色/暖色/中性",
  "shoulder_width": "宽/中/窄",
  "waist_definition": "明显/一般/不明显",
  "hip_shape": "宽/中/窄",
  "leg_proportion": "长/中/短",
  "style_suggestion": ["适合风格1", "适合风格2", "适合风格3"],
  "avoid_items": ["避雷单品1", "避雷单品2"],
  "color_palette": {
    "best_colors": ["颜色1", "颜色2", "颜色3"],
    "avoid_colors": ["颜色1", "颜色2"]
  },
  "confidence": 0.0-1.0
}

注意：
1. 如果照片不清晰或角度不对，confidence设为低值
2. 如果无法判断某项，设为null
3. style_suggestion需结合当前季节和流行趋势`;

export function buildOutfitPlanPrompt(params: {
  bodyAnalysisJson: string;
  scene: string;
  weather: string;
  preferences: string;
}): string {
  return `基于以下用户信息，生成3套穿搭方案：

用户画像：${params.bodyAnalysisJson}
今日场景：${params.scene}
今日天气：${params.weather}
用户偏好：${params.preferences}

请为每套方案输出：
{
  "outfits": [
    {
      "name": "方案名称（如：温柔通勤风）",
      "style_tags": ["标签1", "标签2"],
      "items": {
        "top": {"description": "详细描述", "color": "颜色", "material": "材质"},
        "bottom": {"description": "详细描述", "color": "颜色", "material": "材质"},
        "shoes": {"description": "详细描述", "color": "颜色"},
        "accessories": ["配饰1", "配饰2"]
      },
      "color_scheme": "配色方案描述",
      "reason": "推荐理由（结合用户身材特点，一句话）",
      "suitability_score": 0.0-1.0
    }
  ]
}

要求：
1. 3套方案风格差异化（如：一套正式、一套休闲、一套个性）
2. 每套方案必须考虑用户身材优缺点
3. 配色方案需基于用户肤色分析结果
4. 考虑当日天气（温度、是否下雨等）`;
}

export function buildImagePrompt(params: { outfitDescription: string; colorScheme: string }): string {
  return `Fashion illustration, flat lay style, ${params.outfitDescription},
professional fashion photography lighting, clean white background,
high quality, detailed fabric texture, ${params.colorScheme} color palette,
minimalist aesthetic, editorial fashion style`;
}
