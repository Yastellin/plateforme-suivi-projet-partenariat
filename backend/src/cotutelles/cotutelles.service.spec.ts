import { NotFoundException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { CotutellesService } from './cotutelles.service';
import type { CotutelleThese } from './entities/cotutelle-these.entity';
import type { Etablissement } from '../etablissements/entities/etablissement.entity';
import type { Partenaire } from '../partenaires/entities/partenaire.entity';
import type { HistoriqueService } from '../historique/historique.service';

describe('CotutellesService — rattachements du détail', () => {
  const findOne = jest.fn();
  const service = new CotutellesService(
    { findOne } as unknown as Repository<CotutelleThese>,
    {} as Repository<Etablissement>,
    {} as Repository<Partenaire>,
    {} as HistoriqueService,
  );
  beforeEach(() => findOne.mockReset());

  it('charge les relations en conservant le filtre établissement et projette uniquement les libellés', async () => {
    findOne.mockResolvedValue({
      id: 'cotutelle',
      etablissement_id: 'e1',
      partenaire_id: 'p1',
      convention_id: 'c1',
      etablissement: {
        id: 'e1',
        nom: 'Faculté',
        sigle: 'FAC',
        utilisateurs: [{ email: 'non-expose' }],
      },
      partenaire: {
        id: 'p1',
        nom: 'Université partenaire',
        contacts: ['non-expose'],
      },
      convention: {
        id: 'c1',
        titre: 'Accord doctoral',
        reference: 'CONV-01',
        description: 'non-expose',
      },
    });
    const resultat = await service.findOne('cotutelle', 'e1');
    expect(findOne).toHaveBeenCalledWith({
      where: { id: 'cotutelle', archive: false, etablissement_id: 'e1' },
      relations: { etablissement: true, partenaire: true, convention: true },
    });
    expect(resultat.etablissement).toEqual({
      id: 'e1',
      nom: 'Faculté',
      sigle: 'FAC',
    });
    expect(resultat.partenaire).toEqual({
      id: 'p1',
      nom: 'Université partenaire',
    });
    expect(resultat.convention).toEqual({
      id: 'c1',
      titre: 'Accord doctoral',
      reference: 'CONV-01',
    });
    expect(JSON.stringify(resultat)).not.toContain('non-expose');
  });

  it('renvoie null quand aucune relation n’est disponible, sans perdre les identifiants', async () => {
    findOne.mockResolvedValue({
      id: 'c1',
      etablissement_id: 'e1',
      partenaire_id: 'p1',
      convention_id: null,
    });
    const resultat = await service.findOne('c1');
    expect(resultat).toEqual(
      expect.objectContaining({
        etablissement_id: 'e1',
        partenaire_id: 'p1',
        etablissement: null,
        partenaire: null,
        convention: null,
      }),
    );
  });

  it('préserve la réponse introuvable pour une fiche inaccessible', async () => {
    findOne.mockResolvedValue(null);
    await expect(service.findOne('absente', 'e1')).rejects.toThrow(
      NotFoundException,
    );
  });
});
