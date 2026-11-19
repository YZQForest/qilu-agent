'use client';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import type { Campaign, ModelConnection, Material } from '@/types/domain';
import { getProduct, products } from '@/features/catalog';
import { readDrafts, readServerDrafts, subscribeDrafts, writeDraft, removeDrafts } from './drafts';
import { toast } from 'sonner';
import { createDemoCampaign } from '@/agent/orchestrator';
interface WorkspaceState {
  campaigns: Campaign[];
  connections: ModelConnection[];
  materials: Material[];
  setMaterials: (m: Material[]) => void;
  saveCampaign: (c: Campaign) => void;
  getCampaign: (id: string) => Campaign | undefined;
  clearDrafts: () => void;
  ready: boolean;
}
const managedConnections: ModelConnection[] = [
  {
    id: 'managed-deepseek',
    name: 'DeepSeek',
    adapter: 'managed',
    baseUrl: '',
    model: '',
    key: '',
    capabilities: ['REASONING', 'TEXT_GENERATION', 'VISION_UNDERSTANDING'],
    priority: 0,
    timeout: 43_000,
    verified: true,
  },
];
const WorkspaceContext = createContext<WorkspaceState | null>(null);
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const campaigns = useSyncExternalStore(subscribeDrafts, readDrafts, readServerDrafts);
  const [materials, setMaterials] = useState<Material[]>([]);
  const ready = useSyncExternalStore(
    subscribeDrafts,
    () => true,
    () => false,
  );
  const saveCampaign = useCallback((campaign: Campaign) => {
    if (!writeDraft(campaign)) toast.warning('浏览器存储不可用，草稿仅保留在内存，请导出备份');
  }, []);
  const getCampaign = useCallback(
    (id: string) =>
      campaigns.find((c) => c.id === id) ||
      (getProduct(id) ? createDemoCampaign(getProduct(id)!) : undefined),
    [campaigns],
  );
  const clearDrafts = () => {
    removeDrafts();
    setMaterials([]);
  };
  useEffect(() => {
    const context = (
      document as Document & {
        modelContext?: { registerTool: (tool: unknown, options: { signal: AbortSignal }) => void };
      }
    ).modelContext;
    if (!context) return;
    const lifecycle = new AbortController();
    try {
      context.registerTool(
        {
          name: 'create_qilu_demo_campaign',
          description:
            'Create and save a clearly labelled local demo campaign for a supported Qilu product.',
          inputSchema: {
            type: 'object',
            properties: { productId: { type: 'string', enum: products.map((p) => p.id) } },
            required: ['productId'],
            additionalProperties: false,
          },
          annotations: { readOnlyHint: false, untrustedContentHint: false },
          execute: (input: unknown) => {
            const id = (input as { productId?: unknown })?.productId;
            const product = typeof id === 'string' ? getProduct(id) : undefined;
            if (!product) throw new Error('Unknown productId');
            const c = createDemoCampaign(product);
            saveCampaign(c);
            return { id: c.id, mode: c.mode, url: '/campaign/' + c.id };
          },
        },
        { signal: lifecycle.signal },
      );
    } catch {
      /* WebMCP is optional and browser dependent. */
    }
    return () => lifecycle.abort();
  }, [saveCampaign]);
  return (
    <WorkspaceContext.Provider
      value={{
        campaigns,
        connections: managedConnections,
        materials,
        setMaterials,
        saveCampaign,
        getCampaign,
        clearDrafts,
        ready,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}
export function useWorkspace() {
  const value = useContext(WorkspaceContext);
  if (!value) throw new Error('WorkspaceProvider missing');
  return value;
}
