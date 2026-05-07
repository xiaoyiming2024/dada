import { Injectable } from '@nestjs/common';
import { AiPlannerProvider, OutfitPlanDraft, OutfitPlanRequest } from '../ai.types';
import { OutfitItem } from '../../entities/outfit.entity';

/**
 * Mock 穿搭方案规划：基于身材类型 + 场景 + 天气，生成 3 套差异化方案。
 * 真实接入时替换为调用豆包 LLM 推理服务。
 */
@Injectable()
export class MockPlannerProvider implements AiPlannerProvider {
  async planOutfits(req: OutfitPlanRequest): Promise<OutfitPlanDraft[]> {
    const sceneTemplate = SCENE_TEMPLATES[req.scene] || SCENE_TEMPLATES.commute;
    const palette = req.body.colorPalette.bestColors;
    const isWarm = req.weather.temp >= 22;
    const isCold = req.weather.temp < 12;

    return sceneTemplate.map((tpl, idx) => {
      const primary = palette[idx % palette.length] || '奶油白';
      const secondary = palette[(idx + 1) % palette.length] || '雾霾蓝';

      const top: OutfitItem = {
        category: 'top',
        description: adapt(tpl.top, { warm: isWarm, cold: isCold }),
        color: primary,
        material: tpl.topMaterial,
        keyword: tpl.topKeyword,
      };
      const bottom: OutfitItem = {
        category: 'bottom',
        description: adapt(tpl.bottom, { warm: isWarm, cold: isCold }),
        color: secondary,
        material: tpl.bottomMaterial,
        keyword: tpl.bottomKeyword,
      };
      const shoes: OutfitItem = {
        category: 'shoes',
        description: tpl.shoes,
        color: tpl.shoesColor,
        keyword: tpl.shoesKeyword,
      };
      const accessories: OutfitItem[] = tpl.accessories.map((a) => ({
        category: 'accessory',
        description: a.desc,
        color: a.color,
        keyword: a.keyword,
      }));

      return {
        name: tpl.name,
        styleTags: tpl.tags,
        items: { top, bottom, shoes, accessories },
        colorScheme: `${primary} × ${secondary}，${tpl.colorMood}`,
        reason: buildReason(req.body.bodyType, tpl.name, req.scene),
        suitabilityScore: 0.82 + Math.random() * 0.15,
      };
    });
  }
}

function adapt(text: string, opts: { warm: boolean; cold: boolean }): string {
  if (opts.cold) return text.replace('短袖', '长袖').replace('衬衫', '针织衫');
  if (opts.warm) return text.replace('针织衫', '雪纺衬衫').replace('长袖', '短袖');
  return text;
}

function buildReason(bodyType: string, name: string, scene: string): string {
  return `针对${bodyType}身材的${SCENE_LABEL[scene] || '日常'}场景，${name}通过腰线和颜色对比，扬长避短。`;
}

const SCENE_LABEL: Record<string, string> = {
  commute: '通勤',
  date: '约会',
  casual: '休闲',
  sport: '运动',
  business: '商务',
  other: '日常',
};

interface Template {
  name: string;
  tags: string[];
  top: string;
  topMaterial: string;
  topKeyword: string;
  bottom: string;
  bottomMaterial: string;
  bottomKeyword: string;
  shoes: string;
  shoesColor: string;
  shoesKeyword: string;
  accessories: { desc: string; color: string; keyword: string }[];
  colorMood: string;
}

const SCENE_TEMPLATES: Record<string, Template[]> = {
  commute: [
    {
      name: '温柔通勤风',
      tags: ['法式', '通勤', '气质'],
      top: '丝质V领针织衫',
      topMaterial: '羊毛混纺',
      topKeyword: 'V领针织衫',
      bottom: '高腰直筒西装裤',
      bottomMaterial: '挺括聚酯',
      bottomKeyword: '高腰直筒西装裤',
      shoes: '尖头乐福鞋',
      shoesColor: '焦糖色',
      shoesKeyword: '尖头乐福鞋',
      accessories: [
        { desc: '小方形托特包', color: '焦糖色', keyword: '小方包托特' },
        { desc: '细金属耳环', color: '香槟金', keyword: '细金属耳环' },
      ],
      colorMood: '温柔奶油调',
    },
    {
      name: '极简干练风',
      tags: ['极简', '干练', '高级'],
      top: '宽松款衬衫',
      topMaterial: '醋酸',
      topKeyword: '宽松款衬衫',
      bottom: '中长A字半身裙',
      bottomMaterial: '羊毛混纺',
      bottomKeyword: 'A字半身裙',
      shoes: '中跟方头单鞋',
      shoesColor: '黑色',
      shoesKeyword: '方头中跟鞋',
      accessories: [
        { desc: '极简金属手镯', color: '银色', keyword: '极简手镯' },
        { desc: '柔光丝巾', color: '雾霾蓝', keyword: '丝巾' },
      ],
      colorMood: '冷调极简',
    },
    {
      name: '甜酷个性风',
      tags: ['个性', '微酷', '减龄'],
      top: '泡泡袖针织衫',
      topMaterial: '美丽诺羊毛',
      topKeyword: '泡泡袖针织衫',
      bottom: '高腰阔腿牛仔裤',
      bottomMaterial: '丹宁',
      bottomKeyword: '高腰阔腿牛仔裤',
      shoes: '复古玛丽珍鞋',
      shoesColor: '酒红色',
      shoesKeyword: '玛丽珍鞋',
      accessories: [
        { desc: '链条小包', color: '黑色', keyword: '链条小包' },
        { desc: '金属发夹', color: '香槟金', keyword: '金属发夹' },
      ],
      colorMood: '复古撞色',
    },
  ],
  date: [
    {
      name: '初遇心动风',
      tags: ['约会', '甜美', '心动'],
      top: '法式方领泡泡袖衬衫',
      topMaterial: '雪纺',
      topKeyword: '法式方领衬衫',
      bottom: '中长A字裙',
      bottomMaterial: '醋酸',
      bottomKeyword: 'A字中长裙',
      shoes: '尖头细带凉鞋',
      shoesColor: '裸粉色',
      shoesKeyword: '细带尖头凉鞋',
      accessories: [
        { desc: '珍珠耳环', color: '珍珠白', keyword: '珍珠耳环' },
        { desc: '迷你水桶包', color: '奶油白', keyword: '迷你水桶包' },
      ],
      colorMood: '柔粉奶油',
    },
    {
      name: '复古影院风',
      tags: ['约会', '复古', '电影感'],
      top: '羊毛针织背心',
      topMaterial: '羊毛',
      topKeyword: '针织背心',
      bottom: '高腰阔腿西裤',
      bottomMaterial: '羊毛混纺',
      bottomKeyword: '阔腿西裤',
      shoes: '复古乐福鞋',
      shoesColor: '酒红色',
      shoesKeyword: '复古乐福鞋',
      accessories: [
        { desc: '复古贝雷帽', color: '驼色', keyword: '贝雷帽' },
        { desc: '金属链条小包', color: '金色', keyword: '链条小包' },
      ],
      colorMood: '酒红驼色',
    },
    {
      name: '微酷个性风',
      tags: ['约会', '微酷', '辨识度'],
      top: '短款机车皮夹克',
      topMaterial: 'PU皮',
      topKeyword: '短款机车皮夹克',
      bottom: '丝绸吊带连衣裙',
      bottomMaterial: '真丝',
      bottomKeyword: '吊带连衣裙',
      shoes: '马丁短靴',
      shoesColor: '黑色',
      shoesKeyword: '马丁短靴',
      accessories: [
        { desc: '银色choker', color: '银色', keyword: 'choker项圈' },
        { desc: '迷你斜挎包', color: '黑色', keyword: '迷你斜挎包' },
      ],
      colorMood: '黑色冷调',
    },
  ],
  casual: [
    {
      name: '咖啡馆周末风',
      tags: ['休闲', '舒适', '周末'],
      top: '宽松短袖T恤',
      topMaterial: '纯棉',
      topKeyword: '宽松T恤',
      bottom: '高腰直筒牛仔裤',
      bottomMaterial: '丹宁',
      bottomKeyword: '高腰直筒牛仔裤',
      shoes: '小白鞋',
      shoesColor: '白色',
      shoesKeyword: '小白鞋',
      accessories: [
        { desc: '帆布托特包', color: '米白色', keyword: '帆布托特包' },
        { desc: '渔夫帽', color: '卡其色', keyword: '渔夫帽' },
      ],
      colorMood: '清新自然',
    },
    {
      name: '运动机能风',
      tags: ['休闲', '机能', '街头'],
      top: '宽松卫衣',
      topMaterial: '棉质',
      topKeyword: '宽松卫衣',
      bottom: '工装裤',
      bottomMaterial: '帆布',
      bottomKeyword: '工装裤',
      shoes: '老爹鞋',
      shoesColor: '银灰色',
      shoesKeyword: '老爹鞋',
      accessories: [
        { desc: '机能小包', color: '黑色', keyword: '机能腰包' },
        { desc: '棒球帽', color: '黑色', keyword: '棒球帽' },
      ],
      colorMood: '街头机能',
    },
    {
      name: '森系少女风',
      tags: ['休闲', '森系', '减龄'],
      top: '碎花泡泡袖衬衫',
      topMaterial: '雪纺',
      topKeyword: '碎花泡泡袖衬衫',
      bottom: '复古牛仔半身裙',
      bottomMaterial: '丹宁',
      bottomKeyword: '复古牛仔半身裙',
      shoes: '玛丽珍平底鞋',
      shoesColor: '米色',
      shoesKeyword: '玛丽珍平底鞋',
      accessories: [
        { desc: '藤编单肩包', color: '原色', keyword: '藤编单肩包' },
        { desc: '丝巾发带', color: '碎花', keyword: '丝巾发带' },
      ],
      colorMood: '森系自然',
    },
  ],
  sport: [
    {
      name: '城市运动风',
      tags: ['运动', '功能', '日常'],
      top: '速干运动短袖',
      topMaterial: '聚酯纤维',
      topKeyword: '速干运动短袖',
      bottom: '紧身瑜伽裤',
      bottomMaterial: '弹力混纺',
      bottomKeyword: '紧身瑜伽裤',
      shoes: '减震运动鞋',
      shoesColor: '白灰',
      shoesKeyword: '减震运动鞋',
      accessories: [
        { desc: '运动腰包', color: '黑色', keyword: '运动腰包' },
        { desc: '运动发带', color: '同色系', keyword: '运动发带' },
      ],
      colorMood: '清爽运动',
    },
    {
      name: '机能户外风',
      tags: ['运动', '户外', '机能'],
      top: '防晒外套',
      topMaterial: '尼龙',
      topKeyword: '防晒外套',
      bottom: '速干运动短裤',
      bottomMaterial: '弹力',
      bottomKeyword: '速干运动短裤',
      shoes: '越野跑鞋',
      shoesColor: '荧光绿',
      shoesKeyword: '越野跑鞋',
      accessories: [
        { desc: '运动水壶包', color: '黑色', keyword: '运动水壶包' },
        { desc: '运动太阳镜', color: '黑色', keyword: '运动太阳镜' },
      ],
      colorMood: '高饱和户外',
    },
    {
      name: '瑜伽轻盈风',
      tags: ['运动', '瑜伽', '轻盈'],
      top: '运动背心',
      topMaterial: '透气棉',
      topKeyword: '运动背心',
      bottom: '高腰瑜伽裤',
      bottomMaterial: '弹力',
      bottomKeyword: '高腰瑜伽裤',
      shoes: '袜套训练鞋',
      shoesColor: '裸粉色',
      shoesKeyword: '袜套训练鞋',
      accessories: [
        { desc: '瑜伽垫', color: '雾霾紫', keyword: '瑜伽垫' },
        { desc: '运动手环', color: '黑色', keyword: '运动手环' },
      ],
      colorMood: '柔和粉调',
    },
  ],
  business: [
    {
      name: '高定会面风',
      tags: ['商务', '高定', '气场'],
      top: '丝缎衬衫',
      topMaterial: '真丝',
      topKeyword: '丝缎衬衫',
      bottom: '修身西装裤',
      bottomMaterial: '羊毛',
      bottomKeyword: '修身西装裤',
      shoes: '尖头细跟鞋',
      shoesColor: '黑色',
      shoesKeyword: '尖头细跟鞋',
      accessories: [
        { desc: '气质单肩包', color: '黑色', keyword: '气质单肩包' },
        { desc: '珍珠胸针', color: '珍珠白', keyword: '珍珠胸针' },
      ],
      colorMood: '黑白经典',
    },
    {
      name: '智能简约风',
      tags: ['商务', '简约', '专业'],
      top: '挺括衬衫',
      topMaterial: '免烫棉',
      topKeyword: '挺括衬衫',
      bottom: '九分西裤',
      bottomMaterial: '羊毛混纺',
      bottomKeyword: '九分西裤',
      shoes: '方头中跟鞋',
      shoesColor: '裸色',
      shoesKeyword: '方头中跟鞋',
      accessories: [
        { desc: '极简手表', color: '银色', keyword: '极简手表' },
        { desc: '电脑包', color: '深咖啡', keyword: '电脑包' },
      ],
      colorMood: '裸色高级',
    },
    {
      name: '柔和女性风',
      tags: ['商务', '柔和', '亲和'],
      top: '蝴蝶结领衬衫',
      topMaterial: '雪纺',
      topKeyword: '蝴蝶结领衬衫',
      bottom: 'H型半身裙',
      bottomMaterial: '羊毛混纺',
      bottomKeyword: 'H型半身裙',
      shoes: '小猫跟单鞋',
      shoesColor: '裸粉色',
      shoesKeyword: '小猫跟单鞋',
      accessories: [
        { desc: '气质方包', color: '杏色', keyword: '气质方包' },
        { desc: '珍珠耳钉', color: '珍珠白', keyword: '珍珠耳钉' },
      ],
      colorMood: '柔粉杏色',
    },
  ],
  other: [
    {
      name: '日常通勤风',
      tags: ['通用', '舒适'],
      top: '基础衬衫',
      topMaterial: '棉混纺',
      topKeyword: '基础衬衫',
      bottom: '直筒长裤',
      bottomMaterial: '混纺',
      bottomKeyword: '直筒长裤',
      shoes: '小白鞋',
      shoesColor: '白色',
      shoesKeyword: '小白鞋',
      accessories: [
        { desc: '托特包', color: '米色', keyword: '托特包' },
        { desc: '基础腰带', color: '棕色', keyword: '基础腰带' },
      ],
      colorMood: '中性自然',
    },
    {
      name: '甜酷个性风',
      tags: ['通用', '个性'],
      top: '短款外套',
      topMaterial: '混纺',
      topKeyword: '短款外套',
      bottom: '直筒牛仔裤',
      bottomMaterial: '丹宁',
      bottomKeyword: '直筒牛仔裤',
      shoes: '马丁靴',
      shoesColor: '黑色',
      shoesKeyword: '马丁靴',
      accessories: [
        { desc: '链条小包', color: '黑色', keyword: '链条小包' },
        { desc: '银色项链', color: '银色', keyword: '银色项链' },
      ],
      colorMood: '黑色酷感',
    },
    {
      name: '清新自然风',
      tags: ['通用', '清新'],
      top: '棉麻衬衫',
      topMaterial: '棉麻',
      topKeyword: '棉麻衬衫',
      bottom: '阔腿亚麻裤',
      bottomMaterial: '亚麻',
      bottomKeyword: '阔腿亚麻裤',
      shoes: '一脚蹬帆布鞋',
      shoesColor: '米白色',
      shoesKeyword: '一脚蹬帆布鞋',
      accessories: [
        { desc: '草编包', color: '原色', keyword: '草编包' },
        { desc: '木质耳环', color: '原色', keyword: '木质耳环' },
      ],
      colorMood: '森系自然',
    },
  ],
};
