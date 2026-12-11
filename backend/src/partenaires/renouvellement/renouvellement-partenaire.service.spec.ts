import { BadRequestException, ConflictException } from '@nestjs/common';
import { RenouvellementPartenaireService } from './renouvellement-partenaire.service';
import { StatutProjet } from '../../common/enums/statut-projet.enum';
import { StatutPartenariat } from '../../common/enums/statut-partenariat.enum';
import { ActionHistorique } from '../../common/enums/action-historique.enum';

describe('RenouvellementPartenaireService', () => {
  const partenaireId = '11111111-1111-4111-8111-111111111111';
  const projetId = '22222222-2222-4222-8222-222222222222';
  const partenariatId = '33333333-3333-4333-8333-333333333333';
  const autreId = '44444444-4444-4444-8444-444444444444';
  const utilisateurPresidence = {
    id: 'u-pres',
    email: 'p@x.fr',
    role: 'PRESIDENCE',
  };
  const utilisateurEtab = {
    id: 'u-etab',
    email: 'e@x.fr',
    role: 'ETABLISSEMENT',
    etablissement_id: 'etab-1',
  };

  let repos: Record<string, { find: jest.Mock }>;
  let manager: { update: jest.Mock };
  let dataSource: any;
  let partenairesService: { findOne: jest.Mock };
  let historique: { enregistrer: jest.Mock };
  let service: RenouvellementPartenaireService;

  const projet = (over: Record<string, unknown> = {}) => ({
    id: projetId,
    nom: 'Projet A',
    statut: StatutProjet.EN_COURS,
    date_fin_prevue: new Date('2030-06-01T00:00:00Z'),
    budget: null,
    intitule_officiel: null,
    archive: false,
    cree_par_utilisateur_id: 'u-pres',
    cree_par_role: 'PRESIDENCE',
    ...over,
  });

  const partenariat = (over: Record<string, unknown> = {}) => ({
    id: partenariatId,
    intitule: 'Partenariat B',
    statut: StatutPartenariat.EN_COURS,
    date_fin: new Date('2030-06-01T00:00:00Z'),
    objet: null,
    actions_prevues: null,
    perspectives_recommandations: null,
    archive: false,
    cree_par_utilisateur_id: 'u-pres',
    cree_par_role: 'PRESIDENCE',
    ...over,
  });

  beforeEach(() => {
    repos = {
      ProjetPartenaire: {
        find: jest.fn().mockResolvedValue([{ projet_id: projetId }]),
      },
      PartenariatPartenaire: {
        find: jest.fn().mockResolvedValue([{ partenariat_id: partenariatId }]),
      },
      Projet: { find: jest.fn().mockResolvedValue([projet()]) },
      Partenariat: { find: jest.fn().mockResolvedValue([partenariat()]) },
    };
    manager = { update: jest.fn().mockResolvedValue(undefined) };
    dataSource = {
      getRepository: jest.fn((entite: { name: string }) => repos[entite.name]),
      transaction: jest.fn(async (callback: (m: typeof manager) => unknown) =>
        callback(manager),
      ),
    };
    partenairesService = {
      findOne: jest.fn().mockResolvedValue({ id: partenaireId }),
    };
    historique = { enregistrer: jest.fn().mockResolvedValue(undefined) };
    service = new RenouvellementPartenaireService(
      dataSource,
      partenairesService as any,
      historique as any,
    );
  });

  it('liste les éléments avec leur éligibilité', async () => {
    repos.Partenariat.find.mockResolvedValue([
      partenariat({ statut: StatutPartenariat.TERMINE }),
    ]);

    const resultat = await service.lister(partenaireId, utilisateurPresidence);

    expect(resultat.projets[0]).toMatchObject({
      id: projetId,
      peut_renouveler: true,
      raison: null,
    });
    expect(resultat.partenariats[0]).toMatchObject({ peut_renouveler: false });
    expect(resultat.partenariats[0].raison).toContain('non renouvelable');
  });

  it('marque comme non renouvelable un élément créé par un autre utilisateur pour un établissement', async () => {
    repos.Projet.find.mockResolvedValue([
      projet({ cree_par_utilisateur_id: 'autre' }),
    ]);

    const resultat = await service.lister(partenaireId, utilisateurEtab);

    expect(resultat.projets[0].peut_renouveler).toBe(false);
    expect(resultat.projets[0].raison).toBe('créé par un autre utilisateur');
  });

  it('refuse un projet qui n’est pas rattaché au partenaire', async () => {
    await expect(
      service.renouveler(
        partenaireId,
        { projets: [{ id: autreId, date_fin_prevue: '2031-06-01T00:00:00Z' }] },
        utilisateurPresidence,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(manager.update).not.toHaveBeenCalled();
  });

  it('refuse une date de fin qui n’est pas postérieure à la date actuelle', async () => {
    await expect(
      service.renouveler(
        partenaireId,
        {
          projets: [{ id: projetId, date_fin_prevue: '2029-01-01T00:00:00Z' }],
        },
        utilisateurPresidence,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(manager.update).not.toHaveBeenCalled();
  });

  it('n’écrit rien si un élément est refusé (tout ou rien)', async () => {
    repos.Partenariat.find.mockResolvedValue([
      partenariat({ statut: StatutPartenariat.TERMINE }),
    ]);

    await expect(
      service.renouveler(
        partenaireId,
        {
          projets: [{ id: projetId, date_fin_prevue: '2031-06-01T00:00:00Z' }],
          partenariats: [
            { id: partenariatId, date_fin: '2031-06-01T00:00:00Z' },
          ],
        },
        utilisateurPresidence,
      ),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(manager.update).not.toHaveBeenCalled();
  });

  it('renouvelle avec modifications, incrémente le compteur et journalise', async () => {
    await service.renouveler(
      partenaireId,
      {
        projets: [
          {
            id: projetId,
            date_fin_prevue: '2031-06-01T00:00:00Z',
            nom: 'Projet A bis',
            budget: 5000,
          },
        ],
        partenariats: [
          {
            id: partenariatId,
            date_fin: '2031-09-01T00:00:00Z',
            objet: 'Nouvel objet',
          },
        ],
      },
      utilisateurPresidence,
    );

    expect(dataSource.transaction).toHaveBeenCalledTimes(1);
    const [entiteProjet, idProjet, valeursProjet] =
      manager.update.mock.calls[0];
    expect(entiteProjet.name).toBe('Projet');
    expect(idProjet).toBe(projetId);
    expect(valeursProjet).toMatchObject({
      nom: 'Projet A bis',
      budget: 5000,
      statut: StatutProjet.EN_COURS,
    });
    expect(valeursProjet.date_fin_prevue).toEqual(
      new Date('2031-06-01T00:00:00Z'),
    );
    expect(typeof valeursProjet.nombre_renouvellements).toBe('function');

    const [entitePartenariat, , valeursPartenariat] =
      manager.update.mock.calls[1];
    expect(entitePartenariat.name).toBe('Partenariat');
    expect(valeursPartenariat).toMatchObject({ objet: 'Nouvel objet' });

    expect(historique.enregistrer).toHaveBeenCalledTimes(2);
    expect(historique.enregistrer).toHaveBeenCalledWith(
      expect.objectContaining({
        action: ActionHistorique.RENOUVELLEMENT,
        entite_type: 'Projet',
        entite_id: projetId,
      }),
    );
  });

  it('remet un projet expiré en cours après renouvellement', async () => {
    repos.Projet.find.mockResolvedValue([
      projet({ statut: StatutProjet.EXPIRE }),
    ]);

    await service.renouveler(
      partenaireId,
      { projets: [{ id: projetId, date_fin_prevue: '2031-06-01T00:00:00Z' }] },
      utilisateurPresidence,
    );

    expect(manager.update.mock.calls[0][2].statut).toBe(StatutProjet.EN_COURS);
  });

  it.each(['Projet', 'Partenariat'])(
    'refuse le renouvellement Présidence d’un %s établissement lié à son partenaire',
    async (type) => {
      if (type === 'Projet') {
        repos.Projet.find.mockResolvedValue([
          projet({ cree_par_role: 'ETABLISSEMENT' }),
        ]);
      } else {
        repos.Partenariat.find.mockResolvedValue([
          partenariat({ cree_par_role: 'ETABLISSEMENT' }),
        ]);
      }
      const liste = await service.lister(partenaireId, utilisateurPresidence);
      const elements = type === 'Projet' ? liste.projets : liste.partenariats;
      expect(elements[0].peut_renouveler).toBe(false);
      await expect(
        service.renouveler(
          partenaireId,
          {
            projets: [
              { id: projetId, date_fin_prevue: '2031-06-01T00:00:00Z' },
            ],
            partenariats: [
              { id: partenariatId, date_fin: '2031-06-01T00:00:00Z' },
            ],
          },
          utilisateurPresidence,
        ),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(manager.update).not.toHaveBeenCalled();
      expect(dataSource.transaction).not.toHaveBeenCalled();
    },
  );

  it('demande au moins un élément', async () => {
    await expect(
      service.renouveler(partenaireId, {}, utilisateurPresidence),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
