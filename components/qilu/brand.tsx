import Link from '@/components/qilu/link';
export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="齐鲁农传首页">
      <span className="brand-symbol seal-mark">齐</span>
      <span>
        齐鲁农传 <b>Agent</b>
        <small>QILU · FIELD TO FEED</small>
      </span>
    </Link>
  );
}
