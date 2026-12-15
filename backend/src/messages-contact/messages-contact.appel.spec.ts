import { BadRequestException } from '@nestjs/common';
import { MessagesContactService } from './messages-contact.service';
import { StatutPublication } from '../common/enums/statut-publication.enum';

describe('MessagesContactService — réponse à un appel à collaboration', () => {
  const appelId = '22222222-2222-4222-8222-222222222222';
  const dto = {
    nom: 'Jean Rakoto',
    email: 'jean@example.mg',
    sujet: 'Sujet libre saisi',
    message: 'Bonjour, je souhaite répondre à votre appel.',
  };

  let appelEtat: { titre: string; statut: StatutPublication } | null;
  let enregistre: Record<string, unknown>[];
  let service: MessagesContactService;

  beforeEach(() => {
    appelEtat = {
      titre: 'Recherche de co-financeur',
      statut: StatutPublication.PUBLIEE,
    };
    enregistre = [];
    const messageRepo: any = {
      create: jest.fn((v: object) => ({ ...v })),
      save: jest.fn(async (v: any) => {
        const m = { id: 'm-1', reference: 'MC-TEST0001', ...v };
        enregistre.push(m);
        return m;
      }),
      manager: {
        findOneBy: jest.fn(async (_entite: unknown, where: any) =>
          appelEtat && where.statut === appelEtat.statut
            ? { id: appelId, titre: appelEtat.titre }
            : null,
        ),
      },
    };
    const events: any = { emit: jest.fn() };
    service = new MessagesContactService(messageRepo, {} as any, events);
  });

  it('fixe le sujet côté serveur et rattache le message à l’appel', async () => {
    await service.creer({ ...dto, appel_collaboration_id: appelId });

    expect(enregistre[0].sujet).toBe(
      "Réponse à l'appel à collaboration : Recherche de co-financeur",
    );
    expect(enregistre[0].appel_collaboration_id).toBe(appelId);
  });

  it('refuse un appel qui n’est pas (ou plus) publié', async () => {
    appelEtat = null;
    await expect(
      service.creer({ ...dto, appel_collaboration_id: appelId } as any),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(enregistre).toHaveLength(0);
  });

  it('un message sans appel garde son sujet et n’est pas rattaché', async () => {
    await service.creer(dto);

    expect(enregistre[0].sujet).toBe('Sujet libre saisi');
    expect(enregistre[0].appel_collaboration_id).toBeNull();
  });
});
