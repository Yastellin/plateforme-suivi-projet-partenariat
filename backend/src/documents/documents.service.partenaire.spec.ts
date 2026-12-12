import { ConflictException, NotFoundException } from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { TypeDocument } from '../common/enums/type-document.enum';

const acteur = {
  id: 'presidence-1',
  email: 'presidence@test.mg',
  role: 'PRESIDENCE',
};
/** Simule les critères TypeORM utilisés par le service (valeur, IsNull, Not). */
function correspond(d: any, where: any): boolean {
  return Object.entries(where).every(([cle, valeur]: [string, any]) => {
    if (valeur && typeof valeur === 'object' && '_type' in valeur) {
      if (valeur._type === 'isNull') return d[cle] == null;
      if (valeur._type === 'not') return d[cle] !== valeur._value;
      return true;
    }
    return d[cle] === valeur;
  });
}

describe('DocumentsService (documents de partenaire)', () => {
  let service: DocumentsService;
  let documents: any[];
  let documentRepo: any;
  let partenaireRepo: { findOne: jest.Mock };
  let depot: { enregistrer: jest.Mock };
  let historique: { enregistrer: jest.Mock };

  const fichier = {
    originalname: 'charte.pdf',
    buffer: Buffer.from('x'),
  } as any;

  beforeEach(() => {
    documents = [];
    documentRepo = {
      findOne: jest.fn(({ where }: any) => {
        const correspondants = documents.filter((d) => correspond(d, where));
        return Promise.resolve(
          correspondants.sort((a, b) => b.version - a.version)[0] ?? null,
        );
      }),
      update: jest.fn((id: string, valeurs: any) => {
        const d = documents.find((element) => element.id === id);
        if (d) Object.assign(d, valeurs);
        return Promise.resolve(undefined);
      }),
      create: jest.fn((valeurs: any) => valeurs),
      save: jest.fn((d: any) => {
        const enregistre = {
          ...d,
          id: `doc-${documents.length + 1}`,
          created_at: new Date(),
          updated_at: new Date(),
        };
        documents.push(enregistre);
        return Promise.resolve(enregistre);
      }),
    };
    partenaireRepo = {
      findOne: jest
        .fn()
        .mockResolvedValue({ id: 'part-1', cree_par_role: 'PRESIDENCE' }),
    };
    depot = {
      enregistrer: jest
        .fn()
        .mockResolvedValue('/uploads/partenaires/part-1/charte.pdf'),
    };
    historique = { enregistrer: jest.fn().mockResolvedValue(undefined) };

    service = new DocumentsService(
      documentRepo,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
      depot as any,
      historique as any,
      partenaireRepo as any,
    );
  });

  it('rattache le document au partenaire sans autre parent', async () => {
    const resultat = await service.upload(
      fichier,
      {
        type: TypeDocument.CONVENTION,
        partenaire_id: 'part-1',
      },
      acteur,
    );

    expect(partenaireRepo.findOne).toHaveBeenCalledWith({
      where: { id: 'part-1', archive: false },
    });
    expect(documentRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({
        partenaire_id: 'part-1',
        projet_id: null,
        convention_id: null,
        cotutelle_id: null,
        partenariat_id: null,
      }),
    );
    expect(resultat.partenaire_id).toBe('part-1');
    expect(depot.enregistrer).toHaveBeenCalledWith(
      fichier,
      'partenaires/part-1',
    );
  });

  it('refuse un partenaire introuvable ou archivé', async () => {
    partenaireRepo.findOne.mockResolvedValue(null);

    await expect(
      service.upload(
        fichier,
        {
          type: TypeDocument.AUTRE,
          partenaire_id: 'absent',
        } as any,
        acteur,
      ),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(documentRepo.save).not.toHaveBeenCalled();
  });

  it('remplace un document du partenaire par une nouvelle version', async () => {
    await service.upload(
      fichier,
      {
        type: TypeDocument.AUTRE,
        partenaire_id: 'part-1',
      },
      acteur,
    );
    await service.upload(
      fichier,
      {
        type: TypeDocument.AUTRE,
        partenaire_id: 'part-1',
        nom_fichier: 'charte.pdf',
      },
      acteur,
    );

    const versions = documents.map((d) => ({
      version: d.version,
      est_archive: d.est_archive,
    }));
    expect(versions).toEqual([
      { version: 1, est_archive: true },
      { version: 2, est_archive: false },
    ]);
  });

  it('modifie le nom d un document de partenaire sans toucher au fichier', async () => {
    const cree = await service.upload(
      fichier,
      {
        type: TypeDocument.AUTRE,
        partenaire_id: 'part-1',
      },
      acteur,
    );

    const modifie = await service.modifierMetadonnees(
      cree.id,
      {
        nom_fichier: 'charte-2026.pdf',
      },
      acteur,
    );

    expect(modifie.nom_fichier).toBe('charte-2026.pdf');
    expect(modifie.partenaire_id).toBe('part-1');
    expect(documents[0].url_fichier).toBe(
      '/uploads/partenaires/part-1/charte.pdf',
    );
  });

  it('refuse un nom déjà utilisé par un autre document actif du même rattachement', async () => {
    await service.upload(
      fichier,
      {
        type: TypeDocument.AUTRE,
        partenaire_id: 'part-1',
        nom_fichier: 'a.pdf',
      },
      acteur,
    );
    const b = await service.upload(
      fichier,
      {
        type: TypeDocument.AUTRE,
        partenaire_id: 'part-1',
        nom_fichier: 'b.pdf',
      },
      acteur,
    );

    await expect(
      service.modifierMetadonnees(
        b.id,
        { nom_fichier: 'a.pdf' } as any,
        acteur,
      ),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
