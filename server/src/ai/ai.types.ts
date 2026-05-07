import { OutfitItem, OutfitPlan, OutfitScene } from '../entities/outfit.entity';

export interface BodyAnalysisInput {
  photoUrl?: string;
  height?: number;
  weight?: number;
  declaredBodyType?: string;
}

export interface BodyAnalysisResult {
  bodyType: string;
  heightEstimate?: number;
  skinTone: '冷色' | '暖色' | '中性';
  shoulderWidth: '宽' | '中' | '窄';
  waistDefinition: '明显' | '一般' | '不明显';
  hipShape: '宽' | '中' | '窄';
  legProportion: '长' | '中' | '短';
  styleSuggestion: string[];
  avoidItems: string[];
  colorPalette: { bestColors: string[]; avoidColors: string[] };
  confidence: number;
}

export interface OutfitPlanRequest {
  body: BodyAnalysisResult;
  scene: OutfitScene;
  weather: { temp: number; condition: string; city?: string };
  preferences?: { stylePreferences?: string[]; budget?: 'low' | 'mid' | 'high' };
}

export interface OutfitPlanDraft {
  name: string;
  styleTags: string[];
  items: {
    top: OutfitItem;
    bottom: OutfitItem;
    shoes: OutfitItem;
    accessories: OutfitItem[];
  };
  colorScheme: string;
  reason: string;
  suitabilityScore: number;
}

export interface ImageGenRequest {
  draft: OutfitPlanDraft;
  body: BodyAnalysisResult;
}

export interface ImageGenResult {
  imageUrl: string;
  qualityScore: number;
  blocked: boolean;
  reason?: string;
}

export interface AiVisionProvider {
  analyzeBody(input: BodyAnalysisInput): Promise<BodyAnalysisResult>;
}

export interface AiPlannerProvider {
  planOutfits(request: OutfitPlanRequest): Promise<OutfitPlanDraft[]>;
}

export interface AiImageProvider {
  generate(request: ImageGenRequest): Promise<ImageGenResult>;
}

export interface AiOutfitOrchestrator {
  generate(input: {
    userId: string;
    body: BodyAnalysisInput;
    scene: OutfitScene;
    weather: { temp: number; condition: string; city?: string };
    preferences?: OutfitPlanRequest['preferences'];
  }): Promise<{
    bodyAnalysis: BodyAnalysisResult;
    plans: OutfitPlan[];
    costMs: number;
  }>;
}
