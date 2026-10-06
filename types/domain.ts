export type PlatformId = 'douyin' | 'kuaishou' | 'wechat' | 'weibo' | 'bilibili' | 'taobao';
export type Capability =
  | 'REASONING'
  | 'TEXT_GENERATION'
  | 'VISION_UNDERSTANDING'
  | 'IMAGE_GENERATION'
  | 'VIDEO_GENERATION';
export interface Product {
  id: string;
  name: string;
  origin: string;
  summary: string;
  scene: string;
  accent: string;
  facts: string[];
}
export interface Content {
  platform: PlatformId;
  title: string;
  body: string;
  hook: string;
  cta: string;
  tags: string[];
  shots: Shot[];
  imagePrompt: string;
  audience: string;
  angle: string;
  style: string;
  proof: string;
}
export interface Shot {
  time: string;
  visual: string;
  voice: string;
  camera: string;
}
export interface Dimension {
  key: string;
  label: string;
  score: number;
  weight: number;
  evidence: string;
  suggestion: string;
}
export interface Evaluation {
  score: number;
  dimensions: Dimension[];
  warnings: string[];
  method: 'rules-v1';
}
export interface Revision {
  before: Content;
  after: Content;
  beforeScore: number;
  afterScore: number;
  reason: string;
  at: string;
}
export type Stage =
  'understand' | 'plan' | 'adapt' | 'generate' | 'evaluate' | 'reflect' | 'optimize';
export interface FlowEvent {
  stage: Stage;
  status: 'running' | 'completed' | 'error';
  detail: string;
  at: string;
}
export interface Campaign {
  id: string;
  product: Product;
  brief: string;
  platforms: PlatformId[];
  contents: Partial<Record<PlatformId, Content>>;
  evaluations: Partial<Record<PlatformId, Evaluation>>;
  revisions: Partial<Record<PlatformId, Revision[]>>;
  events: FlowEvent[];
  mode: 'demo' | 'live' | 'mixed';
  createdAt: string;
  reviewed: boolean;
}
export interface ModelConnection {
  id: string;
  name: string;
  adapter: 'deepseek' | 'compatible';
  baseUrl: string;
  model: string;
  key: string;
  capabilities: Capability[];
  priority: number;
  timeout: number;
  verified: boolean;
}
export interface CapabilityRequest {
  capability: Capability;
  prompt: string;
  system?: string;
  image?: string;
  signal?: AbortSignal;
}
export interface CapabilityResult {
  text: string;
  image?: string;
  source: 'live' | 'fallback';
  provider: string;
  reason?: string;
}
export interface Material {
  id: string;
  name: string;
  type: 'image' | 'text';
  data: string;
}
