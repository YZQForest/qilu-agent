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
  xiaohongshu: {
    name: '小红书',
    short: '红',
    color: '#de8d98',
    format: '生活方式 · 图文笔记',
    focus: '真实场景 / 轻分享 / 收藏',
  },
  douyin: {
    name: '抖音',
    short: '抖',
    color: '#85cbd0',
    format: '15 秒 · 竖屏短视频',
    focus: '3 秒 Hook / 镜头节奏 / 互动',
  },
  wechat: {
    name: '微信公众号',
    short: '微',
    color: '#98c797',
    format: '品牌故事 · 深度长文',
    focus: '地域叙事 / 信息依据 / 信任',
  },
  commerce: {
    name: '电商平台',
    short: '商',
    color: '#d3b98a',
    format: '商品详情 · 转化表达',
    focus: '核心卖点 / 参数 / 购买指引',
  },
};
export const platformIds = Object.keys(platforms) as PlatformId[];
export const stages: Array<{ id: Stage; name: string; en: string }> = [
  { id: 'understand', name: '产品与任务理解', en: 'Understand' },
  { id: 'plan', name: '自主任务规划', en: 'Plan' },
  { id: 'adapt', name: '平台传播适配', en: 'Adapt' },
  { id: 'generate', name: '多模态内容生成', en: 'Generate' },
  { id: 'evaluate', name: 'PAI 适配度评价', en: 'Evaluate' },
  { id: 'reflect', name: 'Agent 自主反思', en: 'Reflect' },
  { id: 'optimize', name: '内容自动优化', en: 'Optimize' },
];
export const capabilities: Array<{ id: Capability; name: string; description: string }> = [
  { id: 'REASONING', name: '深度推理', description: '理解传播目标，规划执行路径' },
  { id: 'TEXT_GENERATION', name: '文本生成', description: '让每个平台拥有自己的表达' },
  { id: 'VISION_UNDERSTANDING', name: '视觉理解', description: '读取产品照片中的可见信息' },
  { id: 'IMAGE_GENERATION', name: '图片生成', description: '将视觉创意转化为传播素材' },
  { id: 'VIDEO_GENERATION', name: '视频生成', description: '将脚本转化为动态画面' },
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
      (id === 'commerce' && brief.includes('电商')),
  );
  return explicit.length
    ? explicit
    : brief.includes('礼赠')
      ? ['wechat', 'commerce']
      : ['xiaohongshu', 'douyin'];
}
