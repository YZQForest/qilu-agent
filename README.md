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

默认生产构建输出 Cloudflare Worker 及静态资源，入口为 `dist/server/index.js`，部署配置为 `dist/server/wrangler.json`。`npm start` 通过 Wrangler 在本地预览此构建。Node VPS 的构建方式见下文。

## 演示路径

1. 首页 → 看烟台苹果案例。
2. 传播画布 → 运行 Agent 演示：观察七阶段状态变化。
3. 进入微博 → 编辑话题正文、查看内容适配检查和优化记录。
4. 切换抖音 → 查看 Hook、时间轴、分镜、旁白与镜头运动。
5. 内容适配检查 → 先查看主要优势、风险与建议，按需展开七项依据。
6. 创意工作室 → 图片创作方案、视频完整 Prompt、产品素材。
7. 智能体工作台 → 载入评审示例，体验五类初稿、风险检查与人工定稿。

首页、工作台、项目、六个平台工作区、创意工作室、评价、案例库、设置、透明度均使用真实路由。五个预设案例均可打开、编辑、优化和导出。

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
- 网站默认调用内置 DeepSeek，模型不可用时返回明确标记的模板。
- Demo 中短暂的阶段展示用于演示可见执行过程，不代表大模型推理或实时市场研究。

## 模型连接

网站默认通过同源服务调用 DeepSeek Flash，以最低思考档运行。评审无需配置，服务暂不可用时使用本地模板。模型负责文本创作、照片理解和制作方案；成品图片、成品视频和平台发布不在此服务范围内。规则检查与人工复核保留。

## 当前真实限制

未核验赛事 PDF；无成品图片或视频生成、账号体系、跨设备同步、真实平台发布、市场检索或完整事实检测。性能未做真实低端设备与 60 FPS 基准测试。详细测试结果见 `docs/ACCEPTANCE.md`。

## 用户服务器部署

原 Tokyo VPS 已停用。可按上方步骤从本仓库运行最新源码。原部署结构与模型接入方式见 [Tokyo 部署记录](docs/TOKYO-DEPLOYMENT.md)。

Node VPS 构建使用 `node scripts/package-vps.mjs`，输出 `.vps-release` 与压缩包。运行包包含 Node SSR 服务；发布前备份上一版本。

升级迁移原草稿保留在 v1 存储，当前六平台草稿写入 v2；设置中的“导出旧版备份”可取回完整旧版文字。新平台使用新结构，不把旧平台内容冒充为已经适配。
