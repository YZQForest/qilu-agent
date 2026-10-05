import { Suspense } from 'react';
import StudioPage from '@/components/qilu/studio-page';
export default function Page() {
  return (
    <Suspense fallback={<p>正在准备创意工作室…</p>}>
      <StudioPage />
    </Suspense>
  );
}
