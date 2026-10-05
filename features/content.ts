import type { Content, PlatformId, Product } from '@/types/domain';
import { platforms } from './catalog';
export function createContent(product: Product, platform: PlatformId, optimized = true): Content {
  const { name, scene, origin } = product;
  const ratio =
    platform === 'douyin'
      ? '9:16'
      : platform === 'commerce'
        ? '1:1'
        : platform === 'wechat'
          ? '2.35:1'
          : '3:4';
  const base: Content = {
    platform,
    title: `${name}，来自齐鲁的日常好物`,
    body: `了解${name}，给日常多一种选择。`,
    hook: `一份${name}，怎么走进你的日常？`,
    cta: '欢迎留言分享你的吃法，规格与价格请以商品页为准。',
    tags: [name, '山东好物', '日常分享'],
    shots: [],
    imagePrompt: `${ratio}构图，${name}产品摄影，${scene}，自然侧光，真实材质，留白排版，不添加文字、认证、地理标志或商标。产地背景仅为创意示意。`,
    audience: '20—30 岁关注食物品质与生活方式的消费者（任务假设）',
    angle: scene,
    style: platforms[platform].focus,
    proof: '产地、规格、检测与资质尚未核实；发布前由用户补充真实依据。',
  };
  if (platform === 'xiaohongshu') {
    base.title = `把${name}装进我的日常｜今天也好好吃饭`;
    base.body = `如果一天很忙，也别把好好吃饭这件事忘了。

今天想分享一个${scene}的小灵感：让${name}成为餐桌上的主角。把食物整理好、摆进喜欢的盘子里，留一盏自然光，也给自己留一点慢下来的时间。

${name === '烟台苹果' ? '一颗苹果可以切成小块，和酸奶、燕麦放在一起；也可以洗净带到办公室，给下午的休息时间一点仪式感。' : name === '日照绿茶' ? '取出喜欢的茶杯，按产品包装的冲泡说明准备一杯茶。读几页书，或者只是看看窗外。今天先不赶时间。' : name === '章丘大葱' ? '把一份家常食材放回家常菜里。不必追求复杂的摆盘，和家人一起准备一餐，就是很好的生活记录。' : name === '肥城桃' ? '准备一个野餐盒，洗净水果、切成适合分享的大小。把一份当季灵感，带给一起出门的人。' : '从一餐家常饭开始，记录食材与餐桌的联系。具体做法和真实口感，留给亲自尝试的你来分享。'}

不用夸张的形容词，让一份齐鲁好物自然地出现在生活里。你平时会怎么搭配${name}？欢迎在评论区聊聊。

（Demo 创作示例，非真实用户体验；产品资料发布前需核实。）`;
    base.tags = [name, '山东好物', '我的日常', '好好吃饭', '生活记录'];
    base.cta = '先收藏这份日常灵感，下次试试你的搭配。';
  }
  if (platform === 'douyin') {
    base.title = `15 秒，把${name}拍进生活里`;
    base.hook = `下午三点，你会用什么给自己充个电？`;
    base.body = `竖屏 9:16，自然生活记录。先给场景，再给产品细节，最后邀请观众分享。避免虚构口感、功效与产地实拍。`;
    base.shots = [
      {
        time: '00–03s',
        visual: `桌面切入：一份${name}进入画面`,
        voice: base.hook,
        camera: '固定近景，轻推镜，第一秒出现主体',
      },
      {
        time: '03–07s',
        visual: `手部整理${name}，自然光呈现纹理`,
        voice: `给忙碌的日常，留一点好好吃饭的时间。`,
        camera: '微距切换中景，跟随手部动作',
      },
      {
        time: '07–12s',
        visual: `${scene}，产品与生活小物同框`,
        voice: `今天的主角，是${name}。你的日常又是什么样？`,
        camera: '俯拍转侧拍，节奏放缓',
      },
      {
        time: '12–15s',
        visual: '产品定格，留出字幕安全区',
        voice: '评论区分享你的搭配灵感。',
        camera: '固定全景，字幕淡入',
      },
    ];
    base.cta = '评论区分享你的日常搭配。';
  }
  if (platform === 'wechat') {
    base.title = `一份${name}，连接齐鲁风物与日常餐桌`;
    base.body = `引言｜风物的价值，始于被认真了解\n一份农产品从产地走向餐桌，不只是一次运输，也是一场关于生活方式的交流。今天，我们以${name}为线索，重新理解齐鲁好物怎样进入日常。\n\n01 · 从哪里来：先把产地讲清楚\n${origin}是本案例的示例产地信息。真正动人的地域叙事，需要生产者提供果园或种植基地的真实记录。我们建议补充种植地点、采收时间与生产过程，而不是用“独一无二”替代事实。\n\n02 · 如何走进日常：${scene}\n比起只重复产品名称，读者更想知道它与自己的生活有什么关系。一张餐桌照片、一种搭配方法、一次真实的食用记录，都可以成为故事的入口。口感与使用感受，应在亲自体验后补充。\n\n03 · 用什么建立信任：把依据放到明处\n包装规格、价格、配送方式、售后规则与检测资料，应由生产者核验后填写。有证据的内容才发布，暂未提供的信息明确标注“待补充”。\n\n结语｜让一份好物，被恰当地理解\n传播不必夸张。把产品与人的生活联系起来，也把选择所需的信息说清楚。`;
    base.cta = '在留言区告诉我们你的日常搭配，或联系商家了解实际规格与配送。';
  }
  if (platform === 'commerce') {
    base.title = `${name}｜日常餐桌的齐鲁好物`;
    base.body = `核心卖点\n• 围绕${scene}呈现使用场景\n• 展示产品真实外观与包装信息\n• 以实拍与可核验证据建立信任\n\n产品参数\n产品名称：${name}\n产地：${origin}（示例，待核验）\n净含量 / 规格：待商家补充\n品种 / 等级：待商家补充\n价格 / 运费：以实际商品页为准\n保存方式 / 配送与售后：待商家补充\n\n购买前请确认\n实际规格、批次、配送范围及售后条款。示例图不代表实物，不使用未提供的认证或功效承诺。`;
    base.cta = '查看实际规格与配送说明，确认后选择适合你的商品。';
  }
  if (!optimized) {
    base.title = `${name}，品质之选`;
    base.body = `${name}，来自齐鲁的农产品。欢迎了解我们的产品。\n\n${base.proof}`;
    base.hook = '了解我们的产品。';
    base.tags = [name];
    base.cta = '立即购买';
    base.shots =
      platform === 'douyin'
        ? [
            {
              time: '00–15s',
              visual: `展示${name}`,
              voice: '欢迎购买我们的产品。',
              camera: '固定镜头',
            },
          ]
        : [];
  }
  return base;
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
