import type { Content, PlatformId, Product } from '@/types/domain';
import { platforms } from './catalog';
export const videoPlatforms: PlatformId[] = ['douyin', 'kuaishou', 'bilibili'];
export function createContent(product: Product, platform: PlatformId, optimized = true): Content {
  const { name, scene, origin } = product;
  const ratio =
    platform === 'taobao'
      ? '1:1'
      : platform === 'wechat'
        ? '2.35:1'
        : platform === 'bilibili'
          ? '16:9'
          : platform === 'weibo'
            ? '4:3'
            : '9:16';
  const c: Content = {
    platform,
    title: `${name}｜${platforms[platform].format}`,
    body: '',
    hook: `一份${name}，怎么走进你的日常？`,
    cta: `留言分享你在${scene}的搭配方法。`,
    tags: [name, '山东农产品', scene],
    shots: [],
    imagePrompt: `${ratio}构图，${name}产品摄影，${scene}，自然侧光，呈现真实材质与包装；保留字幕安全区，不添加未提供的认证、商标或地理标志。产地背景只作为创意示意。`,
    audience:
      platform === 'bilibili'
        ? '对食物来源与制作过程有兴趣的青年观众（任务假设）'
        : platform === 'taobao'
          ? '正在比较规格、配送与价格的购买者（任务假设）'
          : '关注农产品与日常搭配的消费者（任务假设）',
    angle: scene,
    style: platforms[platform].focus,
    proof:
      '产地、规格、价格与检测资料尚未核实；发布前应补充商家依据。以下为创作示例，非实际传播数据或真实用户体验。',
  };
  if (platform === 'douyin') {
    c.title = `15 秒，把${name}拍进日常`;
    c.hook = `下午三点，你会怎么安排这一份${name}？`;
    c.body = `竖屏 9:16。开场先出现产品与使用场景，随后切换细节、搭配与互动。以${scene}为情境，口播短句；不使用未核实的口感、功效或产地画面。`;
    c.shots = [
      {
        time: '00–03s',
        visual: `${name}与日常桌面同框`,
        voice: c.hook,
        camera: '固定近景，第一秒出现产品',
      },
      {
        time: '03–07s',
        visual: `手部整理${name}，展示外观细节`,
        voice: `今天的主角是${name}。`,
        camera: '微距切中景，跟随手部动作',
      },
      {
        time: '07–12s',
        visual: `${scene}的搭配过程`,
        voice: '给下午的休息留一点时间。',
        camera: '俯拍转侧拍，动作连贯',
      },
      {
        time: '12–15s',
        visual: '产品定格，保留字幕区域',
        voice: '你会怎么搭配？评论区聊聊。',
        camera: '固定全景，避免闪烁字幕',
      },
    ];
  }
  if (platform === 'kuaishou') {
    c.title = `跟着生产者，认识一份${name}`;
    c.hook = `这份${name}从哪里来，又是怎么整理的？`;
    c.body = `30 秒竖屏记录，生产者与产品同框，展示日常整理、包装与配送准备。产地与生产过程必须使用真实素材；没有素材时拍摄桌面演示，并明确标注示意。语气直接，回应用户对规格与到货的具体问题。`;
    c.shots = [
      {
        time: '00–05s',
        visual: '生产者自我介绍；缺实拍则展示产品并标注示意',
        voice: c.hook,
        camera: '稳定中景，保留现场声音',
      },
      {
        time: '05–13s',
        visual: `展示${name}实际外观与整理过程`,
        voice: '先看清产品，再了解实际规格。',
        camera: '近景跟拍，不使用滤镜改变颜色',
      },
      {
        time: '13–23s',
        visual: `展示包装与${scene}用法`,
        voice: '包装、保存和配送，需要按这一批商品的说明确认。',
        camera: '中景与手部特写交替',
      },
      {
        time: '23–30s',
        visual: '生产者回应问题，产品持续留在画面',
        voice: '你关心哪项信息？留言告诉我们。',
        camera: '固定镜头，完整口播',
      },
    ];
    c.cta = '留言告诉我们你关心的规格、保存或配送问题。';
  }
  if (platform === 'wechat') {
    c.title = `${name}：产地信息与日常餐桌之间`;
    c.body = `引言｜先了解来源，再谈选择\n一份农产品如何进入日常？这篇文章以${name}为线索，把来源、使用场景与购买前需要确认的信息整理在一起。\n\n01 · 产地与生产记录\n${origin}是案例资料中的示例产地，发布前需核实。向生产者索取种植地点、采收时间、批次与包装照片，同时注明记录日期。用可核实记录描述产品，避免以宣传形容词代替事实。\n\n02 · ${scene}里的使用方法\n读者首先想知道食物与自己的生活有什么联系。可以展示一次完整的搭配过程：需要哪些材料，如何准备，如何保存。口感、味道与体验由亲自使用者补充；示例文案不能充当真实测评。\n\n03 · 选择前需要确认的信息\n净含量、等级、价格、配送范围与售后条款，以商家当前商品信息为准。暂未提供的资料明确写“待补充”，检测或认证需附依据。读者能够对照这些信息，判断产品是否符合自己的实际需要。\n\n社群分享摘要\n整理了一份${name}的资料清单：来源、使用方法、规格与配送。欢迎分享自己的日常搭配，具体商品信息请向商家确认。`;
    c.cta = '在留言区分享日常用法，或查看商家提供的实际规格与配送说明。';
  }
  if (platform === 'weibo') {
    c.title = `今天的餐桌话题：${name}`;
    c.hook = `你会怎么把${name}安排进一餐？`;
    c.body = `#${name}# #山东农产品#\n从${scene}开始聊一份食物：展示真实外观，分享具体的准备方法，也把产地、规格和保存说明说清楚。\n\n${name === '烟台苹果' ? '可以把苹果切块，与酸奶、燕麦一起准备下午茶；口感描述留给真实体验。' : `欢迎分享你对${name}的日常用法，注明方法与适用场景。`}\n\n本条为创作示例，不借用未经核实的热点，不虚构亲测体验或互动数字。若使用产地图片，先确认来源与授权。`;
    c.cta = '带上具体做法参与话题，或留言补充你想了解的产品信息。';
  }
  if (platform === 'bilibili') {
    c.title = `一份${name}的资料，如何查清楚？`;
    c.hook = `挑选${name}时，包装上哪些信息值得先看？`;
    c.body = `3 分钟横屏知识视频，按“问题—观察—依据—总结”组织章节。面对青年观众解释产品资料的阅读方法，用实拍包装与可核实来源支撑判断。${scene}作为使用示例，不宣称健康功效。章节时间码见分镜，可在简介中附真实资料来源。`;
    c.shots = [
      {
        time: '00:00–00:20',
        visual: '包装与问题同屏，主持人引入',
        voice: c.hook,
        camera: '横屏中景，固定字幕区域',
      },
      {
        time: '00:20–01:10',
        visual: '放大实际包装信息，逐项标注来源、净含量与批次',
        voice: '先区分产品名称、产地标注和实际规格；示例资料不能替代这一批商品。',
        camera: '俯拍特写与屏幕标注',
      },
      {
        time: '01:10–02:20',
        visual: `记录${scene}完整准备过程`,
        voice: '解释方法的步骤与注意事项；实际体验由拍摄者如实补充。',
        camera: '多机位稳定拍摄，避免过快切换',
      },
      {
        time: '02:20–03:00',
        visual: '展示资料清单与待核实项',
        voice: '选择前查看规格、配送与售后。有补充资料，欢迎在评论区讨论。',
        camera: '固定全景，来源列表停留足够时间',
      },
    ];
    c.cta = '收藏这份资料清单，评论区补充可核实来源与日常方法。';
  }
  if (platform === 'taobao') {
    c.title = `${name} 山东产地 规格待确认 家庭餐桌用`;
    c.hook = `买${name}之前，哪些规格与配送信息需要确认？`;
    c.body = `商品信息\n产品名称：${name}\n产地：${origin}（示例，待核验）\n品种 / 等级 / 净含量：待商家补充\n可选 SKU：待填写具体规格、数量与包装\n价格 / 库存：以实际商品页为准\n\n详情模块\n1. 实物与包装：使用本批次实拍，保持产品比例与颜色。\n2. 使用场景：${scene}，用真实照片展示用法。\n3. 参数与证据：明确产地、保存方式、批次与资料来源。\n4. 配送与售后：补充发货地、配送范围、时效与售后条件。\n\n购买前确认\n查看具体 SKU、净含量、配送和售后条款。禁止添加未提供的认证、功效或优惠承诺；示例视觉不代表交付实物。`;
    c.tags = [name, '规格', '配送'];
    c.cta = '查看实际 SKU 与配送说明，确认规格和售后后再下单。';
  }
  if (!optimized) {
    c.title = `${name}，品质之选`;
    c.body = `${name}，来自齐鲁的农产品。欢迎了解。\n${c.proof}`;
    c.hook = '了解我们的产品。';
    c.tags = [name];
    c.cta = '立即购买';
    c.shots = videoPlatforms.includes(platform)
      ? [{ time: '00–15s', visual: `展示${name}`, voice: '欢迎了解。', camera: '固定镜头' }]
      : [];
  }
  return c;
}
export function contentText(c: Content) {
  return [
    c.title,
    c.hook,
    c.body,
    ...c.shots.map((s) => `${s.time} ${s.visual} ${s.voice} ${s.camera}`),
    c.tags.map((t) => '#' + t).join(' '),
    c.cta,
    '视觉方案：' + c.imagePrompt,
    '事实复核：' + c.proof,
  ].join('\n\n');
}
