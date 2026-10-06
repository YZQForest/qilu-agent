'use client';
import Link from '@/components/qilu/link';
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="runtime-error">
      <span className="folio">齐鲁农传 · 页面恢复</span>
      <h1>页面暂时没有完成加载。</h1>
      <p>可以重试；已保存的本地草稿仍在当前设备中。</p>
      <div>
        <button className="btn primary" onClick={reset}>
          重新加载页面
        </button>
        <Link className="btn secondary" href="/">
          返回首页
        </Link>
      </div>
    </main>
  );
}
