import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { AppelsCollaborationService } from './appels-collaboration.service';
import { StatutPublication } from '../common/enums/statut-publication.enum';

describe('AppelsCollaborationService', () => {
  const projetId = '11111111-1111-4111-8111-111111111111';
  const utilisateur = { id: 'u-pres', email: 'p@x.fr', role: 'PRESIDENCE' };
  const contact = { contact_nom: 'Marie', contact_email: 'marie@x.fr' };

  let appels: Array<Record<string, unknown>>;
  let appelRepo: any;
  let existeCible: number;
  let dataSource: any;
  let historique: { enregistrer: jest.Mock };
  let service: AppelsCollaborationService;

  const qb: any = {};
  qb.where = jest.fn(() => qb);
  qb.andWhere = jest.fn(() => qb);
  qb.getCount = jest.fn(async () => existeCible);

  beforeEach(() => {
    existeCible = 1;
    appels = [];
    appelRepo = {
      create: jest.fn((v: object) => ({ ...v })),
      save: jest.fn(async (v: any) => {
        const enregistre = {
          id: `a-${appels.length + 1}`,
          created_at: new Date(),
          ...v,
        };
        appels.push(enregistre);
        return enregistre;
      }),
      find: jest.fn(async () => appels),
      findOneBy: jest.fn(
        async ({ id }: { id: string }) =>
          appels.find((a) => a.id === id) ?? null,
      ),
      update: jest.fn(async (id: string, valeurs: any) => {
        Object.assign(appels.find((a) => a.id === id) as object, valeurs);
      }),
      delete: jest.fn(async (id: string) => {
        appels = appels.filter((a) => a.id !== id);
      }),
    };
    dataSource = {
      getRepository: jest.fn(() => ({ createQueryBuilder: () => qb })),
    };
    historique = { enregistrer: jest.fn().mockResolvedValue(undefined) };
    service = new AppelsCollaborationService(
      appelRepo,
      dataSource,
      historique as any,
    );
  });

  const dto = (extra: Record<string, unknown> = {}) => ({
    titre: 'Recherche de partenaire',
    description: 'Besoin de financement',
    type_collaboration: 'Financement',
    ...contact,
    projet_id: projetId,
    ...extra,
  });

  it('refuse un appel sans cible, ou avec plusieurs cibles', async () => {
    await expect(
      service.creer({ ...dto(), projet_id: undefined } as any, utilisateur),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.creer(
        dto({ partenaire_id: '22222222-2222-4222-8222-222222222222' }) as any,
        utilisateur,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('refuse une fiche inexistante ou archivée', async () => {
    existeCible = 0;
    await expect(
      service.creer(dto() as any, utilisateur),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('crée un appel en brouillon, non publié', async () => {
    const appel: any = await service.creer(dto(), utilisateur);
    expect(appel.statut).toBe(StatutPublication.BROUILLON);
    expect(appel.date_publication).toBeNull();
    expect(appel.projet_id).toBe(projetId);
  });

  it('publie un brouillon puis refuse une seconde publication', async () => {
    const appel: any = await service.creer(dto(), utilisateur);
    const publie: any = await service.publier(appel.id, utilisateur);
    expect(publie.statut).toBe(StatutPublication.PUBLIEE);
    expect(publie.date_publication).toBeInstanceOf(Date);
    await expect(service.publier(appel.id, utilisateur)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('permet de modifier un appel publié, sans le dépublier', async () => {
    const appel: any = await service.creer(dto(), utilisateur);
    await service.publier(appel.id, utilisateur);
    const modifie: any = await service.modifier(
      appel.id,
      { titre: 'Nouveau' },
      utilisateur,
    );
    expect(modifie.titre).toBe('Nouveau');
    expect(modifie.statut).toBe(StatutPublication.PUBLIEE);
  });

  it('refuse de dépublier un brouillon', async () => {
    const appel: any = await service.creer(dto(), utilisateur);
    await expect(
      service.depublier(appel.id, utilisateur),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('permet de supprimer un appel publié', async () => {
    const appel: any = await service.creer(dto(), utilisateur);
    await service.publier(appel.id, utilisateur);
    await service.supprimer(appel.id, utilisateur);
    expect(appels).toHaveLength(0);
  });

  it('supprime un brouillon', async () => {
    const appel: any = await service.creer(dto(), utilisateur);
    await service.supprimer(appel.id, utilisateur);
    expect(appels).toHaveLength(0);
  });
});
