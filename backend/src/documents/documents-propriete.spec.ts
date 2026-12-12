import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import type { EntityManager, Repository } from 'typeorm';
import { DocumentsService } from './documents.service';
import { Document } from './entities/document.entity';
import { Projet } from '../projets/entities/projet.entity';
import { Partenariat } from '../partenariats/entities/partenariat.entity';
import { Partenaire } from '../partenaires/entities/partenaire.entity';
import { Convention } from '../conventions/entities/convention.entity';
import { CotutelleThese } from '../cotutelles/entities/cotutelle-these.entity';
import { TypeDocument } from '../common/enums/type-document.enum';
import { Role } from '../common/enums/role.enum';
import type {
  HistoriqueService,
  ContexteUtilisateur,
} from '../historique/historique.service';

const acteur = {
  id: 'presidence-1',
  email: 'presidence@test.mg',
  role: Role.PRESIDENCE,
};
const parents = [
  ['projet_id', Projet],
  ['partenariat_id', Partenariat],
  ['partenaire_id', Partenaire],
] as const;
const operations = ['televerser', 'modifier', 'archiver', 'supprimer'] as const;
type Operation = (typeof operations)[number];
type CleParent = (typeof parents)[number][0] | 'convention_id' | 'cotutelle_id';

describe('DocumentsService : propriété du parent avant mutation', () => {
  let service: DocumentsService;
  let document: Document;
  let parent: { id: string; cree_par_role?: string | null } | null;
  let repo: ReturnType<typeof creerDepot>;
  let manager: EntityManager;
  let obtenirRepository: jest.Mock;
  let depotParent: { findOne: jest.Mock };
  const stockage = {
    enregistrer: jest.fn(),
    supprimer: jest.fn(),
    listerFichiers: jest.fn(),
  };
  const historique = { enregistrer: jest.fn() };

  function creerDepot() {
    return {
      findOne: jest.fn(),
      exists: jest.fn().mockResolvedValue(false),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      manager: { transaction: jest.fn() },
    };
  }

  beforeEach(() => {
    jest.clearAllMocks();
    document = {
      id: 'document-1',
      nom_fichier: 'rapport.pdf',
      type: TypeDocument.AUTRE,
      est_archive: false,
      version: 1,
      url_fichier: '/uploads/rapport.pdf',
      projet_id: null,
      partenariat_id: null,
      partenaire_id: null,
      convention_id: null,
      cotutelle_id: null,
      created_at: new Date(),
      updated_at: new Date(),
    } as Document;
    parent = { id: 'parent-1', cree_par_role: Role.PRESIDENCE };
    repo = creerDepot();
    repo.findOne.mockImplementation(({ where }: { where: { id?: string } }) =>
      Promise.resolve(where.id === document.id ? document : null),
    );
    repo.create.mockImplementation((valeurs: Partial<Document>) => ({
      ...document,
      ...valeurs,
    }));
    repo.save.mockImplementation((valeurs: Document) =>
      Promise.resolve(valeurs),
    );
    depotParent = {
      findOne: jest.fn().mockImplementation(() => Promise.resolve(parent)),
    };
    obtenirRepository = jest
      .fn()
      .mockImplementation((entite: unknown) =>
        entite === Document ? repo : depotParent,
      );
    manager = { getRepository: obtenirRepository } as unknown as EntityManager;
    repo.manager.transaction.mockImplementation(
      (action: (em: EntityManager) => Promise<unknown>) => action(manager),
    );
    stockage.enregistrer.mockResolvedValue('/uploads/nouveau.pdf');
    service = new DocumentsService(
      repo as unknown as Repository<Document>,
      depotParent as unknown as Repository<Projet>,
      depotParent as unknown as Repository<Convention>,
      depotParent as unknown as Repository<CotutelleThese>,
      depotParent as unknown as Repository<Partenariat>,
      stockage,
      historique as unknown as HistoriqueService,
      depotParent as unknown as Repository<Partenaire>,
    );
  });

  function executer(
    operation: Operation,
    cle: CleParent,
    utilisateur: ContexteUtilisateur = acteur,
  ) {
    document[cle] = 'parent-1';
    switch (operation) {
      case 'televerser':
        return service.upload(
          { originalname: 'rapport.pdf' } as Express.Multer.File,
          { type: TypeDocument.AUTRE, [cle]: 'parent-1' },
          utilisateur,
        );
      case 'modifier':
        return service.modifierMetadonnees(
          document.id,
          { nom_fichier: 'renomme.pdf' },
          utilisateur,
        );
      case 'archiver':
        return service.remove(document.id, utilisateur);
      case 'supprimer':
        return service.supprimerDefinitivement(document.id, utilisateur);
    }
  }

  function verifierAucunEffet() {
    for (const mutation of [
      repo.create,
      repo.save,
      repo.update,
      repo.delete,
      stockage.enregistrer,
      stockage.supprimer,
      historique.enregistrer,
    ]) {
      expect(mutation).not.toHaveBeenCalled();
    }
  }

  describe.each(parents)('%s', (cle, entite) => {
    describe.each([Role.ETABLISSEMENT, Role.DECIDEUR, null, undefined])(
      'origine %s : lecture seule',
      (origine) => {
        it.each(operations)(
          'refuse %s avant tout effet sur la base, les fichiers ou l’audit',
          async (operation) => {
            parent = { id: 'parent-1', cree_par_role: origine };
            await expect(executer(operation, cle)).rejects.toThrow(
              new ForbiddenException(
                'Action non autorisée : donnée en lecture seule',
              ),
            );
            expect(depotParent.findOne).toHaveBeenCalledWith({
              where: { id: 'parent-1', archive: false },
            });
            if (operation === 'supprimer') {
              // Le contrôle reste dans le manager transactionnel : pas de seconde connexion.
              expect(obtenirRepository).toHaveBeenCalledWith(entite);
            }
            verifierAucunEffet();
          },
        );
      },
    );

    it.each(operations)(
      'autorise %s sur une donnée Présidence',
      async (operation) => {
        await expect(executer(operation, cle)).resolves.toBeDefined();
        expect(historique.enregistrer).toHaveBeenCalled();
      },
    );
  });

  it('refuse aussi une modification sans changement de métadonnées', async () => {
    document.projet_id = 'parent-1';
    parent!.cree_par_role = Role.ETABLISSEMENT;
    await expect(
      service.modifierMetadonnees(
        document.id,
        { nom_fichier: document.nom_fichier },
        acteur,
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
    verifierAucunEffet();
  });

  it.each(operations)(
    'conserve le refus des rôles non autorisés à %s',
    async (operation) => {
      for (const role of [Role.ETABLISSEMENT, Role.DECIDEUR]) {
        await expect(
          executer(operation, 'projet_id', { ...acteur, role }),
        ).rejects.toBeInstanceOf(ForbiddenException);
      }
      verifierAucunEffet();
    },
  );

  it.each(operations)(
    'refuse un appel interne sans acteur authentifié à %s',
    async (operation) => {
      await expect(
        executer(
          operation,
          'projet_id',
          null as unknown as ContexteUtilisateur,
        ),
      ).rejects.toBeInstanceOf(ForbiddenException);
      verifierAucunEffet();
    },
  );

  it.each(operations)(
    'renvoie 404 si le parent est absent ou archivé lors de %s',
    async (operation) => {
      parent = null;
      await expect(executer(operation, 'projet_id')).rejects.toBeInstanceOf(
        NotFoundException,
      );
      verifierAucunEffet();
    },
  );

  it('refuse un document sans parent avant modification', async () => {
    await expect(
      service.modifierMetadonnees(
        document.id,
        { nom_fichier: 'autre.pdf' },
        acteur,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
    verifierAucunEffet();
  });

  it.each(['convention_id', 'cotutelle_id'] as const)(
    'préserve la gestion officielle %s, sans champ d’origine dans le schéma',
    async (cle) => {
      parent = { id: 'parent-1' };
      for (const operation of operations) {
        if (cle === 'cotutelle_id' && operation === 'supprimer') continue;
        await expect(executer(operation, cle)).resolves.toBeDefined();
      }
    },
  );
});
