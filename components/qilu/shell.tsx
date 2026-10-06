'use client';
import Link from '@/components/qilu/link';
import { usePathname } from 'next/navigation';
import {
  Sparkles,
  LayoutGrid,
  Layers3,
  ScanLine,
  Orbit,
  Settings2,
  ArrowUpRight,
  Plus,
  ShieldCheck,
  PanelLeft,
  ChevronRight,
  Command,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  useSidebar,
} from '@/components/ui/sidebar';
import { Brand } from './brand';
import { RouteMotion } from './route-motion';
import { WorkspaceProvider, useWorkspace } from '@/stores/workspace';
const nav = [
  {
    href: '/app',
    title: '智能体工作台',
    en: 'WORKSPACE',
    icon: Sparkles,
    help: '介绍产品，生成内容',
  },
  {
    href: '/studio',
    title: '创意工作室',
    en: 'STUDIO',
    icon: Layers3,
    help: '写文案、做图、准备视频',
  },
  {
    href: '/evaluation',
    title: '内容检查',
    en: 'EVALUATION',
    icon: ScanLine,
    help: '看看哪里还需要改',
  },
  {
    href: '/models',
    title: '模型 API 配置',
    en: 'MODEL HUB',
    icon: Orbit,
    help: '连接自己的 AI 服务',
  },
  {
    href: '/cases',
    title: '齐鲁案例库',
    en: 'CASE LIBRARY',
    icon: LayoutGrid,
    help: '跟着例子体验一次',
  },
];
function Navigation() {
  const path = usePathname();
  const { setOpenMobile } = useSidebar();
  const closeOnNavigation = (event: React.MouseEvent) => {
    if ((event.target as Element).closest('a')) setOpenMobile(false);
  };
  const { campaigns, connections } = useWorkspace();
  return (
    <Sidebar className="q-sidebar">
      <SidebarHeader className="q-sidebar-brand" onClick={closeOnNavigation}>
        <Brand />
      </SidebarHeader>
      <SidebarContent onClick={closeOnNavigation}>
        <Link href="/app" className="new-task">
          <Plus size={15} /> 发起新任务 <span>↗</span>
        </Link>
        <p className="nav-caption">创作空间 / WORKSPACE</p>
        <SidebarMenu>
          {nav.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton asChild isActive={path === item.href} className="q-nav-button">
                <Link href={item.href}>
                  <item.icon size={17} />
                  <span>
                    {item.title}
                    <small className="nav-help">{item.help}</small>
                  </span>
                  {path === item.href && <i />}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
        <div className="nav-projects">
          <p className="nav-caption">
            最近项目 <span>{campaigns.length.toString().padStart(2, '0')}</span>
          </p>
          <Link href="/campaign/yantai-apple">
            <span className="project-dot" /> 烟台苹果 · 跨平台传播
          </Link>
          {campaigns
            .filter((c) => c.id !== 'yantai-apple')
            .slice(0, 4)
            .map((c) => (
              <Link key={c.id} href={'/campaign/' + c.id}>
                <span className="project-dot" />
                {c.product.name}
              </Link>
            ))}
        </div>
      </SidebarContent>
      <SidebarFooter onClick={closeOnNavigation}>
        <Link href="/models" className="sidebar-capability">
          <span className="status-dot" />{' '}
          {connections.length ? '真实模型已连接' : '连接你的模型 API'}
          <small>
            {connections.length ? '模型增强 · 随时切换' : '服务地址 · 模型 · API Key'}
            <ArrowUpRight size={13} />
          </small>
        </Link>
        <div className="sidebar-bottom">
          <Link href="/settings">
            <Settings2 size={15} />
            设置
          </Link>
          <Link href="/transparency">
            <ShieldCheck size={15} />
            AI 使用说明
          </Link>
        </div>
        <div className="user-card">
          <span>齐</span>
          <div>
            齐鲁创作者<small>本地创作空间</small>
          </div>
          <Command size={14} />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
function WorkspaceFrame({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { toggleSidebar } = useSidebar();
  const title =
    nav.find((n) => n.href === path)?.title ||
    (path.startsWith('/platform')
      ? '平台内容工作区'
      : path.startsWith('/campaign')
        ? '传播项目'
        : path === '/settings'
          ? '使用设置'
          : 'AI 使用透明度');
  return (
    <>
      <RouteMotion />
      <Navigation />
      <div className="workspace-main">
        <header className="workspace-topbar">
          <div>
            <button onClick={toggleSidebar} aria-label="切换导航" className="icon-btn">
              <PanelLeft size={16} />
            </button>
            <span className="breadcrumb-root">创作空间</span>
            <ChevronRight size={12} />
            <span>{title}</span>
          </div>
          <div>
            <span className="topbar-indicator">
              <i /> 本地草稿自动保存
            </span>
            <Link href="/models" className="topbar-api">
              <Orbit size={14} /> 配置模型 API
            </Link>
            <Link href="/transparency" className="prototype-tag">
              使用说明 <ArrowUpRight size={11} />
            </Link>
          </div>
        </header>
        <main className="workspace-content" key={path}>
          {children}
        </main>
      </div>
    </>
  );
}
export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <WorkspaceProvider>
      <SidebarProvider defaultOpen style={{ '--sidebar-width': '238px' } as React.CSSProperties}>
        <WorkspaceFrame>{children}</WorkspaceFrame>
      </SidebarProvider>
    </WorkspaceProvider>
  );
}
