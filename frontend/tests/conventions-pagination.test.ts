import { beforeEach, describe, expect, it, vi } from 'vitest';
import { recupererConventions } from '@/features/conventions/api/useConventions';
import { selectionnerConventionsPrioritaires } from '@/features/tableau-de-bord/lib/conventions-prioritaires';
import type { Convention } from '@/types/api';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/lib/api-client', () => ({ default: { get: mocks.get } }));

beforeEach(() => mocks.get.mockReset());
const convention = (id: string, statut: Convention['statut']): Convention => ({
  id, reference: id, titre: id, statut, archive: false,
  created_at: '2026-01-01', updated_at: '2026-01-01',
});
const page = (numero: number, lignes: Convention[]) => ({ data: {
  data: lignes, meta: { page: numero, limit: 100, total: 101, totalPages: 2 },
} });

describe('conventions du tableau de bord', () => {
  it('trouve une priorité au-delà de la première page de 100 conventions', async () => {
    mocks.get.mockResolvedValueOnce(page(1, Array.from({ length: 100 }, (_, i) => convention(String(i), 'ACTIVE'))));
    mocks.get.mockResolvedValueOnce(page(2, [convention('priorite-ancienne', 'EN_ATTENTE_SIGNATURE')]));
    const resultat = await recupererConventions({ page: 1, limit: 100 }, true);
    expect(resultat.data).toHaveLength(101);
    expect(selectionnerConventionsPrioritaires(resultat.data, Date.now()).map((c) => c.id)).toEqual(['priorite-ancienne']);
    expect(mocks.get).toHaveBeenLastCalledWith('/conventions', expect.objectContaining({ params: { page: 2, limit: 100 } }));
  });

  it('garde la pagination normale dans la liste et transmet le signal d’annulation', async () => {
    mocks.get.mockResolvedValueOnce(page(1, []));
    const controleur = new AbortController();
    await recupererConventions({ page: 1, limit: 20 }, false, controleur.signal);
    expect(mocks.get).toHaveBeenCalledOnce();
    expect(mocks.get).toHaveBeenCalledWith('/conventions', { params: { page: 1, limit: 20 }, signal: controleur.signal });
  });
});
