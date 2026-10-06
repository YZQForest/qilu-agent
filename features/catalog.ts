import type { Product, PlatformId, Stage, Capability } from '@/types/domain';
export const products: Product[] = [
  {
    id: 'yantai-apple',
    name: '烟台苹果',
    origin: '山东 · 烟台',
    summary: '把一份果园的清新，带进年轻人的日常。',
    scene: '办公室下午茶',
    accent: '#bc8870',
    facts: ['产品名称：烟台苹果', '产地信息：山东烟台（示例，须核实）', '规格、糖度与认证：待补充'],
  },
  {
    id: 'rizhao-tea',
    name: '日照绿茶',
    origin: '山东 · 日照',
    summary: '在忙碌的日常，留一杯慢下来的时间。',
    scene: '周末居家茶席',
    accent: '#8fa979',
    facts: [
      '产品名称：日照绿茶',
      '产地信息：山东日照（示例，须核实）',
      '等级、采摘时间与检测：待补充',
    ],
  },
  {
    id: 'zhangqiu-scallion',
    name: '章丘大葱',
    origin: '山东 · 济南',
    summary: '一份齐鲁烟火气，从一餐家常味开始。',
    scene: '周末家庭厨房',
    accent: '#b7c6a4',
    facts: ['产品名称：章丘大葱', '产地信息：山东济南（示例，须核实）', '品种、规格与配送：待补充'],
  },
  {
    id: 'feicheng-peach',
    name: '肥城桃',
    origin: '山东 · 泰安',
    summary: '把一抹桃色，装进季节的礼物。',
    scene: '周末野餐',
    accent: '#cc9a91',
    facts: ['产品名称：肥城桃', '产地信息：山东泰安（示例，须核实）', '成熟期、重量与品种：待补充'],
  },
  {
    id: 'jinxiang-garlic',
    name: '金乡大蒜',
    origin: '山东 · 济宁',
    summary: '让一餐家常菜，有自己的风味主角。',
    scene: '晚餐厨房',
    accent: '#b3a7c3',
    facts: ['产品名称：金乡大蒜', '产地信息：山东济宁（示例，须核实）', '规格、等级与包装：待补充'],
  },
];
export const platforms: Record<
  PlatformId,
  { name: string; short: string; color: string; format: string; focus: string }
> = {
  douyin: {
    name: '抖音',
    short: '抖',
    color: '#78cbd0',
    format: '15 秒竖屏短视频',
    focus: '前三秒情境 / 快节奏镜头 / 评论互动',
  },
  kuaishou: {
    name: '快手',
    short: '快',
    color: '#ef8c53',
    format: '30 秒产地记录',
    focus: '生产者出镜 / 实拍过程 / 信任关系',
  },
  wechat: {
    name: '微信',
    short: '微',
    color: '#91b994',
    format: '公众号故事 + 私域分享',
    focus: '产地依据 / 读者信任 / 社群沟通',
  },
  weibo: {
    name: '微博',
    short: '博',
    color: '#d97161',
    format: '话题短文与讨论',
    focus: '明确话题 / 信息核实 / 公开讨论',
  },
  bilibili: {
    name: 'Bilibili',
    short: 'B',
    color: '#83b9cc',
    format: '3 分钟知识视频',
    focus: '问题拆解 / 过程解释 / 章节组织',
  },
  taobao: {
    name: '淘宝',
    short: '淘',
    color: '#e58a48',
    format: '商品标题与详情',
    focus: '搜索需求 / 规格证据 / 下单决策',
  },
};
export const platformIds = Object.keys(platforms) as PlatformId[];
export const stages: Array<{ id: Stage; name: string; en: string }> = [
  { id: 'understand', name: '了解你的产品', en: 'Understand' },
  { id: 'plan', name: '安排创作步骤', en: 'Plan' },
  { id: 'adapt', name: '按平台调整内容', en: 'Adapt' },
  { id: 'generate', name: '准备文案与素材', en: 'Generate' },
  { id: 'evaluate', name: '检查内容是否完整', en: 'Evaluate' },
  { id: 'reflect', name: '找到需要改进的地方', en: 'Reflect' },
  { id: 'optimize', name: '完善这份内容', en: 'Optimize' },
];
export const capabilities: Array<{ id: Capability; name: string; description: string }> = [
  { id: 'REASONING', name: '理解和规划', description: '读懂产品资料，安排创作步骤' },
  { id: 'TEXT_GENERATION', name: '写文案', description: '生成适合不同平台的产品介绍' },
  { id: 'VISION_UNDERSTANDING', name: '看懂照片', description: '识别图片里能看到的产品信息' },
  { id: 'IMAGE_GENERATION', name: '做图片', description: '根据你的制作说明生成配图' },
  { id: 'VIDEO_GENERATION', name: '做视频', description: '当前可准备台词、镜头与制作说明' },
];
export function getProduct(id: string) {
  return products.find((p) => p.id === id);
}
export function understandBrief(brief: string): Product {
  const found = products.find((p) => brief.includes(p.name) || brief.includes(p.name.slice(2)));
  if (found) return found;
  const name =
    brief
      .replace(/^(我要|请|帮我|宣传|推广)+/g, '')
      .split(/[，。！？,\n]/)[0]
      .trim()
      .slice(0, 18) || '我的农产品';
  return {
    id: 'custom-product',
    name,
    origin: '山东 · 产地待确认',
    summary: brief.slice(0, 100),
    scene: '日常生活',
    accent: '#b7c6a4',
    facts: ['用户输入：' + brief.slice(0, 150), '产地、规格、资质均待用户核实'],
  };
}
export function recommendPlatforms(brief: string): PlatformId[] {
  const explicit = platformIds.filter(
    (id) =>
      brief.includes(platforms[id].name) ||
      (id === 'wechat' && brief.includes('公众号')) ||
      (id === 'taobao' && brief.includes('电商')),
  );
  return explicit.length
    ? explicit
    : brief.includes('礼赠')
      ? ['wechat', 'taobao']
      : ['douyin', 'wechat'];
}
