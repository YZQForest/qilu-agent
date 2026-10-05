import PlatformPage from '@/components/qilu/platform-page';
export default async function Page({
  params,
}: {
  params: Promise<{ campaignId: string; platform: string }>;
}) {
  const { campaignId, platform } = await params;
  return <PlatformPage campaignId={campaignId} platform={platform} />;
}
