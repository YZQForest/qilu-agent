import type { Metadata } from 'next';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';
import { RouteMotion } from '@/components/qilu/route-motion';
import { Preferences } from '@/components/qilu/preferences';
export const metadata: Metadata = {
  title: '齐鲁农传 Agent · 让齐鲁好物被看见',
  description:
    '山东特色农产品跨平台多模态传播适配智能体。产品理解、平台适配、内容适配检查与自主优化。',
  icons: { icon: '/favicon.svg' },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="dark">
      <body>
        <Preferences />
        <RouteMotion />
        {children}
        <Toaster theme="dark" position="bottom-right" />
      </body>
    </html>
  );
}
