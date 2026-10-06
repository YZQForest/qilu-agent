# 齐鲁农传 Agent

山东特色农产品跨平台多模态传播适配智能体。一个主 Orchestrator，以能力路由驱动平台适配、生成、评价与一轮自主优化。

> 比赛通知 PDF 尚未提供。当前实现依据用户提供的赛道三说明，未声称核验官方通知。

## 快速开始

需要 Node.js 22.13+（建议当前 LTS）和 npm。

```bash
npm ci
npm run dev
```

打开终端打印的本地地址，默认 http://127.0.0.1:5173 。无需任何 Key 即可体验。

```bash
npm run typecheck
npm run lint
npm test
npm run format:check
npm run build
npm start
```

生产构建输出 Cloudflare Worker 及静态资源，入口为 `dist/server/index.js`，部署配置为 `dist/server/wrangler.json`。`npm start` 通过 Wrangler 本地预览生产构建。本站使用 Sites 私有发布；仓库身份位于 `.openai/hosting.json`。若自行迁移 Cloudflare，需另外配置域名、访问控制与部署权限，不能把整个服务当成纯静态文件直接上传。

## 演示路径

1. 首页 → 看烟台苹果案例。
2. 传播画布 → 运行 Agent 演示：观察七阶段状态变化。
3. 进入微博 → 编辑话题正文、查看内容适配检查和优化记录。
4. 切换抖音 → 查看 Hook、时间轴、分镜、旁白与镜头运动。
5. 内容适配检查 → 先查看主要优势、风险与建议，按需展开七项依据。
6. 创意工作室 → 图片创作方案、视频完整 Prompt、产品素材。
7. 模型 API 配置 → 填写服务商提供的密钥并连接自己的 AI，或继续使用 Demo。

首页、工作台、项目、六个平台工作区、创意工作室、评价、模型中心、案例库、设置、透明度均使用真实路由。五个预设案例均可打开、编辑、优化和导出。

## 结构

```text
app/                       App Router 页面入口、全局入口样式
  (workspace)/             工作台共享布局与独立功能路由
  api/model/route.ts       固定 DeepSeek 上游代理
styles/                    按功能拆分的样式与统一 Design Tokens
components/qilu/           页面与产品组件；UI 不直接实现模型协议
components/ui/             随 starter 提供的无障碍 UI primitives
agent/orchestrator.ts      七阶段调度、输出校验与优化记录
ai/router.ts               能力匹配、优先级、备用与降级
ai/providers/adapters.ts   统一适配器；文本、视觉、图片请求
features/                  产品目录、平台内容模板、内容适配检查 评价
stores/                    会话状态、本地草稿、用户偏好
types/domain.ts           领域类型
tests/core.test.ts        核心逻辑与代理验证
docs/                     验收、接口与限制说明
```

技术栈：React 19、TypeScript、Next App Router 兼容的 Vinext/Vite、Tailwind 4、Radix/shadcn、Lucide、Zod。无需重型 3D 引擎；地图使用 DataV GeoAtlas 山东十六市 GeoJSON 与同源 SVG 投影；城市位置使用数据中的中心坐标。边界简化用于展示，不作为导航或测绘依据。动效使用 CSS 与 Web Animations：首页每次进入与刷新重播 3.9 秒开场，可跳过；大项切换约 2.2 秒，有栏目玻璃卡片与三色光带，内容和控件同步可用；支持减少动态效果。统计仅来自本设备草稿，没有平台流量数据。

## Agent 与能力路由

Understand → Plan → Adapt → Generate → Evaluate → Reflect → Optimize。

- 本地规则从需求中提取预置产品并建议平台；自定义产品不会强行改成烟台苹果。
- 明确选择的平台优先；普通用户可一键采用规则建议。
- 连接真实文本模型后逐平台生成独立 JSON；Zod 校验结构与平台。
- 每个平台用相同 内容适配检查 规则评价；低于 85 分时执行一轮优化并重新评价，保留前后版本。不保证分数一定提高，不无限循环。
- Router 只选择用户已连接并检测的能力，按 priority 排序；失败尝试备用连接，然后返回明确标记的示例或 Prompt。
- Demo 中短暂的阶段展示用于演示可见执行过程，不代表大模型推理或实时市场研究。

## 模型连接

默认简易模式只要求选择服务并输入自己的 Key。DeepSeek 预设已按照开发时官方文档实现 `/chat/completions`；模型 ID 可在 Advanced 调整。

- DeepSeek：同源 `/api/model` 代理，固定上游，拒绝跨来源请求；请求超时与错误映射，不记录 Key。
- 兼容服务：高级模式填写 HTTPS Base URL、Model ID、Key、优先级与超时。浏览器直接向该服务发请求，须允许 CORS，Key 会发送到填写的地址，仅使用可信服务。
- 文本、推理、视觉通过 chat 协议适配；图片通过兼容 `/images/generations`。连接检查会进行实际请求，媒体检查可能收费。
- 没有用户 Key，本轮没有做真实供应商成功调用验证。接口实现不等于所有服务商都已适配；连接中心如实显示未连接。
- 视频生成服务尚未接入，仅提供完整创意、Hook、分镜、旁白、镜头运动与 Video Prompt。
- API Key 仅存于 React 会话内存，刷新或关闭后丢失，不存 localStorage、数据库、源码或应用日志。

## 数据与真实性

- 产品事实与市场背景均明确为示例/待核实，不编造检测、认证、糖度、销量或转化率。
- 内容适配检查 是规则原型：七维加权分数，无统计验证，不是行业标准或传播效果预测。视觉只评 Prompt 完整性，受众只评场景词；不等于图像质量或真实受众研究。
- 草稿最多 25 项保存在本设备 localStorage。可编辑、导出、清除；不跨设备同步。存储被禁止或额度耗尽会提示内存降级。
- 图片 / TXT / Markdown 附件（每个 3MB，最多 6 个）存于会话内存。原始 PDF、Word 解析未实现，可粘贴其正文。图像只有连接视觉能力时才解析；未配置则明确提示。
- 生成用到的文本材料可能保存在项目 brief，用户可在设置清除。
- 示例苹果图为 ImageGen 制作的演示插图，不代表真实商品；其他案例使用代码生成的字形视觉。
- 导出内容供人工审核，没有自动向社交平台发布。

## 当前真实限制

未核验赛事 PDF；真实 Key 调用、端到端图片生成尚待用户配置验证；无视频服务、账号体系、云端数据库、跨设备同步、真实平台发布、市场检索或完整事实检测。兼容服务受 CORS 和协议差异限制。性能未做真实低端设备与 60 FPS 基准测试。详细测试结果见 `docs/ACCEPTANCE.md`。

## 用户服务器部署

当前主访问入口为 https://sereinyyzz.online ，由现有 Cloudflare Tunnel 连接服务器。SSH 使用用户已配置的 `ssh serein`。源码为 `/opt/qilu-agent/source`，与桌面仓库通过 Git 提交同步；不改动其他 Docker 服务和隧道配置。

Node VPS 构建使用 `node scripts/package-vps.mjs`，输出 `.vps-release` 与压缩包。镜像内包含 Node SSR 服务，不能作为纯静态网站部署。Compose 文件在服务器 `/opt/qilu-agent/compose.yaml`，发布前备份并保留上一镜像。验收与部署记录见 `docs/ACCEPTANCE.md`。

升级迁移原草稿保留在 v1 存储，当前六平台草稿写入 v2；设置中的“导出旧版备份”可取回完整旧版文字。新平台使用新结构，不把旧平台内容冒充为已经适配。
