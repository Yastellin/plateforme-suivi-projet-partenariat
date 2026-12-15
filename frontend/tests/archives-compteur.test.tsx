import { beforeEach, expect, it, vi } from 'vitest';
const etat = vi.hoisted(() => ({ get: vi.fn(), options: null as null | { queryFn: () => Promise<{ data: unknown[]; meta: { total: number } }> } }));
vi.mock('@/lib/api-client', () => ({ default: { get: etat.get } }));
vi.mock('@tanstack/react-query', () => ({ useQuery: (options: typeof etat.options) => { etat.options = options; return {}; } }));
import { useArchives } from '@/features/archives/api/useArchives';

beforeEach(() => { etat.get.mockReset(); etat.options = null; });
it('additionne les vrais totaux des six API même si chaque réponse est une page partielle', async () => {
  etat.get.mockResolvedValue({ data: { data: [{ id: 'archive' }], meta: { total: 35 } } });
  useArchives('tous', { recherche: 'test' });
  const resultat = await etat.options!.queryFn();
  expect(etat.get).toHaveBeenCalledTimes(6);
  expect(resultat.data).toHaveLength(6);
  expect(resultat.meta.total).toBe(210);
  expect(etat.get).toHaveBeenCalledWith('/archives/projets', { params: { recherche: 'test' } });
});
it('conserve le total et les données serveur du type sélectionné', async () => {
  const page = { data: [], meta: { total: 54 } };
  etat.get.mockResolvedValue({ data: page });
  useArchives('documents');
  expect(await etat.options!.queryFn()).toEqual(page);
});
