import type { Content, Evaluation, Dimension } from '@/types/domain';
export function evaluate(content: Content): Evaluation {
  const text = [
    content.title,
    content.body,
    content.hook,
    content.cta,
    ...content.shots.map((s) => s.voice),
  ].join(' ');
  const dangerous = /(?:全网最低|全国第一|包治|治愈|零农药|百分百安全|销量冠军|国家认证)/g;
  const warnings = Array.from(new Set(text.match(dangerous) || [])).map(
    (word) => `“${word}”需要删除或提供可核实依据，当前不能视为事实。`,
  );
  const p = content.platform;
  const language =
    p === 'weibo'
      ? /我|你|日常/.test(text)
        ? 90
        : 48
      : ['douyin', 'kuaishou', 'bilibili'].includes(p)
        ? content.hook.includes('？')
          ? 91
          : 52
        : p === 'wechat'
          ? /故事|风物|产地/.test(text)
            ? 89
            : 55
          : /规格|配送/.test(text)
            ? 91
            : 50;
  const structure = ['douyin', 'kuaishou', 'bilibili'].includes(p)
    ? content.shots.length >= 4
      ? 94
      : 44
    : p === 'wechat'
      ? content.body.length >= 420 && /01|一、/.test(content.body)
        ? 91
        : 48
      : p === 'taobao'
        ? /参数/.test(content.body) && /售后/.test(content.body)
          ? 94
          : 52
        : content.body.length >= 100 && content.tags.length >= 3
          ? 92
          : 48;
  const audience = /日常|下午|周末|厨房|餐桌|居家/.test(text) ? 89 : 55;
  const visual = content.imagePrompt.length > 45 ? 86 : 45;
  const hook =
    content.hook.length > 8 && content.hook.length < 65 && /？|怎么|什么/.test(content.hook)
      ? 91
      : 51;
  const brand = warnings.length ? 30 : content.proof.length > 15 ? 92 : 62;
  const cta = content.cta.length > 10 && /分享|收藏|留言|确认|查看/.test(content.cta) ? 92 : 46;
  const values: Array<[string, string, number, number, string, string]> = [
    [
      'language',
      '平台语言',
      language,
      0.16,
      p === 'weibo'
        ? '检查第一人称与日常表达'
        : ['douyin', 'kuaishou', 'bilibili'].includes(p)
          ? '检查口语化与提问句'
          : '检查平台信息表达',
      '减少广告化套话，使用具体的生活表达',
    ],
    [
      'structure',
      '内容结构',
      structure,
      0.2,
      ['douyin', 'kuaishou', 'bilibili'].includes(p)
        ? `检测到 ${content.shots.length} 个分镜`
        : p === 'weibo'
          ? `${content.body.length} 字正文、${content.tags.length} 个话题`
          : `${content.body.length} 字，检查章节或参数区块`,
      '补全平台必需结构与信息层次',
    ],
    [
      'audience',
      '用户匹配',
      audience,
      0.14,
      '检查场景词与用户日常关联；不代表真实受众调查',
      '补充具体使用场景',
    ],
    [
      'visual',
      '视觉适配',
      visual,
      0.12,
      '仅评价视觉 Prompt 完整性，未评价实际图片或视频',
      '补充构图、光线、场景和标识约束',
    ],
    [
      'hook',
      '传播 Hook',
      hook,
      0.14,
      `开场 ${content.hook.length} 字，检查长度与提问结构`,
      '将开场改为具体的情境问题',
    ],
    [
      'brand',
      '品牌一致性',
      brand,
      0.12,
      warnings.length
        ? '检测到缺乏依据的高风险承诺'
        : '保留事实复核说明，未检测到词表中的高风险承诺',
      '删除无依据承诺，补充事实复核',
    ],
    [
      'cta',
      '行动引导',
      cta,
      0.12,
      '检查行动表达是否具体、符合平台语境',
      '使用评论、收藏或查看规格等自然引导',
    ],
  ];
  const dimensions: Dimension[] = values.map(
    ([key, label, score, weight, evidence, suggestion]) => ({
      key,
      label,
      score,
      weight,
      evidence,
      suggestion,
    }),
  );
  return {
    score: Math.round(dimensions.reduce((sum, d) => sum + d.score * d.weight, 0)),
    dimensions,
    warnings,
    method: 'rules-v1',
  };
}
