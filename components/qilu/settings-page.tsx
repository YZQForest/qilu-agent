'use client';
import Link from '@/components/qilu/link';
import { useSyncExternalStore } from 'react';
import { subscribeMotion, readMotion, writeMotion } from '@/stores/preferences';
import { Switch } from '@/components/ui/switch';
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { PageHeading, downloadFile } from './shared';
import { useWorkspace } from '@/stores/workspace';
import { toast } from 'sonner';
import { exportLegacyDrafts } from '@/stores/drafts';
import { Download, ShieldCheck, Trash2 } from 'lucide-react';
export default function SettingsPage() {
  const { campaigns, clearDrafts, connections, setConnections } = useWorkspace();
  const reduced = useSyncExternalStore(subscribeMotion, readMotion, () => false);
  return (
    <>
      <PageHeading
        eyebrow="MADE TO FEEL RIGHT."
        title="使用设置"
        description="调整创作体验，管理当前设备上的草稿与连接。"
      />
      <section className="api-settings-callout">
        <div>
          <span className="section-label">MODEL CONNECTION</span>
          <h2>模型 API 配置</h2>
          <p>
            填写服务地址、模型 ID 与 API Key，检测连接后即可用于创作。当前已连接{' '}
            {connections.length} 个服务。
          </p>
        </div>
        <Link className="btn primary" href="/models">
          配置 API 与模型 →
        </Link>
      </section>
      <div className="settings-panel">
        <h2>体验偏好</h2>
        <div className="setting-row">
          <div>
            <strong>减少动态效果</strong>
            <p>关闭开场与流动动画；系统“减少动态效果”偏好始终优先。</p>
          </div>
          <Switch
            checked={reduced}
            aria-label="减少动态效果"
            onCheckedChange={(checked) => {
              writeMotion(checked);
            }}
          />
        </div>
        <div className="setting-row">
          <div>
            <strong>本地草稿</strong>
            <p>
              {campaigns.length} 个项目保存在当前浏览器，不会同步到其他设备。素材与模型密钥
              不随草稿导出。
            </p>
          </div>
          <button
            className="btn secondary"
            onClick={() => {
              downloadFile(
                'qilu-campaigns.json',
                JSON.stringify(campaigns, null, 2),
                'application/json',
              );
              toast.success('已导出本地项目');
            }}
          >
            <Download size={14} />
            导出项目
          </button>
        </div>
        <div className="setting-row">
          <div>
            <strong>升级前草稿备份</strong>
            <p>保留原版本的完整文字记录。已停用平台的旧文案不会覆盖新的平台模板。</p>
          </div>
          <button
            className="btn secondary"
            onClick={() => {
              const archive = exportLegacyDrafts();
              if (!archive) {
                toast.info('本设备没有升级前草稿');
                return;
              }
              downloadFile('qilu-legacy-drafts.json', archive, 'application/json');
              toast.success('已导出升级前原始草稿');
            }}
          >
            <Download size={14} />
            导出旧版备份
          </button>
        </div>
        <div className="setting-row">
          <div>
            <strong>当前页面的 AI 连接</strong>
            <p>{connections.length} 个连接。API Key 仅在页面内存中，刷新或关闭页面后清除。</p>
          </div>
          <button
            disabled={!connections.length}
            className="btn secondary"
            onClick={() => {
              setConnections([]);
              toast.success('所有 Key 已从内存中移除');
            }}
          >
            断开所有连接
          </button>
        </div>
        <div className="setting-row">
          <div>
            <strong>清除本地草稿</strong>
            <p>删除本设备保存的项目及会话素材，内置示例不受影响。建议先导出备份。</p>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button className="btn secondary">
                <Trash2 size={14} />
                清除草稿
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="q-dialog">
              <AlertDialogHeader>
                <AlertDialogTitle>清除当前设备的草稿？</AlertDialogTitle>
                <AlertDialogDescription>
                  此操作不可恢复，建议先导出项目。内置示例将保留。
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>保留草稿</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    clearDrafts();
                    toast.success('本地草稿已清除');
                  }}
                >
                  确认清除
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
      <div className="settings-note">
        <ShieldCheck size={20} />
        <p>
          隐私原则：Key
          不写入数据库或日志。连接真实模型后，任务内容会发送给你选择的模型服务商，其数据政策由该服务商决定。
        </p>
      </div>
    </>
  );
}
