import Link from '@/components/qilu/link';
import { ArrowUpRight, Sprout, ShieldCheck, Workflow, UserRound } from 'lucide-react';
import { PageHeading } from '@/components/qilu/shared';
import { stages } from '@/features/catalog';
export default function Transparency() {
  return (
    <>
      <PageHeading
        eyebrow="BUILT WITH AI. GUIDED BY PEOPLE."
        title="AI 参与创作，真实由人守护。"
        description="关于齐鲁农传 Agent 的工作方式、能力边界与人机协作。"
      />
      <div className="transparency-hero">
        <Sprout size={34} strokeWidth={1} />
        <h2>
          一份产品素材，
          <br />
          <span>智适每一个传播平台。</span>
        </h2>
        <p>
          本项目聚焦山东特色农产品的跨平台传播适配，服务合作社、中小农业企业与区域农业品牌。它是可交互的传播工具原型，不生成完整营销策划，也不自动发布内容。
        </p>
        <span className="demo-tag">创作工具原型 · 内容发布由用户确认</span>
      </div>
      <div className="transparency-grid">
        <article>
          <Workflow />
          <h3>AI 与规则引擎负责什么</h3>
          <p>
            主 Orchestrator 协调产品理解、平台规划、内容生成、规则评价与一轮反思优化。Demo
            使用本地规则与模板；连接后由模型承担文本生成与已检测的能力。
          </p>
        </article>
        <article>
          <UserRound />
          <h3>用户负责什么</h3>
          <p>
            提供准确素材、核实产地与资质、修订真实体验，并决定最终发布内容。所有导出均保留 AI /
            示例标识，不直接连接外部平台发布。
          </p>
        </article>
        <article>
          <ShieldCheck />
          <h3>哪些结论不能被保证</h3>
          <p>
            内容适配检查
            为七维加权规则原型，未经过行业或学术验证。分数不等于传播效果，不预测销量；仅检查预设文本模式，可能漏检事实或夸大表达。
          </p>
        </article>
      </div>
      <section className="transparency-flow">
        <div className="section-heading">
          <h2>可见的自主工作流</h2>
          <span>一个主智能体 · 专业工具协作</span>
        </div>
        <div>
          {stages.map((s, i) => (
            <span key={s.id}>
              <small>0{i + 1}</small>
              <strong>{s.name}</strong>
              <em>{s.en}</em>
            </span>
          ))}
        </div>
      </section>
      <section className="transparency-details">
        <h2>工具使用与来源记录</h2>
        <dl>
          <dt>开发与人机协作</dt>
          <dd>
            用户定义业务痛点与赛事方向；Codex 辅助实现代码、交互与测试。本站烟台苹果图片由 ImageGen
            生成，明确作为演示插图，不代表真实果园或商品实拍。
          </dd>
          <dt>运行时模型</dt>
          <dd>
            默认没有真实模型调用。DeepSeek
            文本接口已实现，连接须通过实际请求测试；自定义兼容服务由用户配置后检测。查看当前启用连接：
            <Link href="/models">AI 能力中心 ↗</Link>。
          </dd>
          <dt>能力边界</dt>
          <dd>
            图片与视觉能力为可选增强，未提供 Key 的情况下不声称已调用成功。视频只提供脚本和
            Prompt，尚未接入真实视频服务。自定义兼容服务需要允许浏览器跨域请求。
          </dd>
          <dt>隐私与储存</dt>
          <dd>
            API Key
            仅保留在页面内存，不写入数据库与应用日志。本地草稿保存在浏览器，可在设置中导出与清除。照片和原始文字附件只保留于本次会话；已用于生成的文字可能保留在项目需求中。
          </dd>
          <dt>地图与统计来源</dt>
          <dd>
            山东十六市地图依据 DataV GeoAtlas 的行政区划 GeoJSON
            投影，城市位置来自数据中心坐标；边界做展示简化，不用于导航或测绘。连线表示案例地域关联，不是交易或传播流向。创作统计仅计算当前设备保存的内容份数，没有接入平台流量接口。
          </dd>
          <dt>接口文档</dt>
          <dd>
            <a
              href="https://api-docs.deepseek.com/api/create-chat-completion/"
              target="_blank"
              rel="noreferrer"
            >
              DeepSeek Chat Completions 官方文档 <ArrowUpRight size={12} className="inline-icon" />
            </a>
            。2026-10-06 开发时核验；模型可在高级设置调整，不把服务商能力视为永久不变。
          </dd>
        </dl>
      </section>
    </>
  );
}
