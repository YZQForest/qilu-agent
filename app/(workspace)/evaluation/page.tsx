import { Suspense } from 'react';
import EvaluationPage from '@/components/qilu/evaluation-page';
export default function Page() {
  return (
    <Suspense fallback={<p>正在读取评价…</p>}>
      <EvaluationPage />
    </Suspense>
  );
}
