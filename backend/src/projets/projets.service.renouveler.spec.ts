import { ConflictException, NotFoundException } from '@nestjs/common';
import { ProjetsService } from './projets.service';
import { StatutProjet } from '../common/enums/statut-projet.enum';
import { ActionHistorique } from '../common/enums/action-historique.enum';

describe('ProjetsService.renouveler', () => {
  let service: ProjetsService;
  let projetRepo: { findOneBy: jest.Mock; update: jest.Mock; findOne: jest.Mock };
  let historique: { enregistrer: jest.Mock };

  const creerProjet = (statut: StatutProjet, archive = false) => ({
    id: 'p1',
    nom: 'Projet test',
    statut,
    archive,
    date_fin_prevue: new Date('2030-06-30T00:00:00.000Z'),
    nombre_renouvellements: 0,
  });

  beforeEach(() => {
    projetRepo = {
      findOneBy: jest.fn(),
      update: jest.fn().mockResolvedValue({}),
      findOne: jest.fn(),
    };
    historique = { enregistrer: jest.fn().mockResolvedValue(undefined) };

    service = new ProjetsService(
      projetRepo as any,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
      historique as any,
    );
    // findOne(id) renvoie la réponse enrichie : on la simule par un objet minimal.
    jest.spyOn(service, 'findOne').mockResolvedValue({ id: 'p1' } as any);
  });

  it('prolonge la date de fin d un an et incrémente le compteur', async () => {
    projetRepo.findOneBy.mockResolvedValue(creerProjet(StatutProjet.EN_COURS));

    await service.renouveler('p1');

    const [, changements] = projetRepo.update.mock.calls[0];
    expect(changements.date_fin_prevue.toISOString()).toBe(
      '2031-06-30T00:00:00.000Z',
    );
    expect(changements.statut).toBe(StatutProjet.EN_COURS);
    expect(typeof changements.nombre_renouvellements).toBe('function');
  });

  it('fait repartir un projet expiré en cours', async () => {
    projetRepo.findOneBy.mockResolvedValue(creerProjet(StatutProjet.EXPIRE));

    await service.renouveler('p1');

    const [, changements] = projetRepo.update.mock.calls[0];
    expect(changements.statut).toBe(StatutProjet.EN_COURS);
  });

  it('enregistre le renouvellement dans l historique', async () => {
    projetRepo.findOneBy.mockResolvedValue(creerProjet(StatutProjet.SUSPENDU));

    await service.renouveler('p1');

    expect(historique.enregistrer).toHaveBeenCalledWith(
      expect.objectContaining({
        action: ActionHistorique.RENOUVELLEMENT,
        entite_type: 'Projet',
        entite_id: 'p1',
      }),
    );
  });

  it('refuse un projet archivé', async () => {
    projetRepo.findOneBy.mockResolvedValue(
      creerProjet(StatutProjet.EN_COURS, true),
    );

    await expect(service.renouveler('p1')).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(projetRepo.update).not.toHaveBeenCalled();
  });

  it.each([StatutProjet.BROUILLON, StatutProjet.EN_ATTENTE, StatutProjet.TERMINE])(
    'refuse un projet au statut %s',
    async (statut) => {
      projetRepo.findOneBy.mockResolvedValue(creerProjet(statut));

      await expect(service.renouveler('p1')).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(projetRepo.update).not.toHaveBeenCalled();
    },
  );

  it('signale un projet introuvable', async () => {
    projetRepo.findOneBy.mockResolvedValue(null);

    await expect(service.renouveler('absent')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
