import request from 'supertest';
import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import {
  creerApplicationTest,
  type ApplicationTest,
} from './harness/application-test';
import { donnees, enteteBearer } from './harness/jetons';
import { dateIsoDans } from './harness/dates';
import { STORAGE_PORT, type StoragePort } from '../src/storage/storage.port';

const parentsAvecOrigine = [
  ['Projet', 'projet_id'],
  ['Partenariat', 'partenariat_id'],
  ['Partenaire', 'partenaire_id'],
] as const;
const tousParents = [
  ...parentsAvecOrigine,
  ['Convention', 'convention_id'],
  ['CotutelleThese', 'cotutelle_id'],
] as const;
type CleParent = (typeof tousParents)[number][1];

describe('Documents : autorisation par propriétaire via JWT (e2e)', () => {
  let ctx: ApplicationTest;
  let presidence: any;
  let etablissement: any;
  let decideur: any;
  const parents = {} as Record<CleParent, string>;
  const serveur = () => ctx.app.getHttpServer();
  let compteur = 0;

  beforeAll(async () => {
    ctx = await creerApplicationTest();
    await ctx.seed();
    const utilisateurs = await ctx.dataSource.query(
      'SELECT * FROM "Utilisateur"',
    );
    presidence = utilisateurs.find((u: any) => u.role === 'PRESIDENCE');
    etablissement = utilisateurs.find((u: any) => u.role === 'ETABLISSEMENT');
    decideur = utilisateurs.find((u: any) => u.role === 'DECIDEUR');
    for (const [table, cle] of tousParents) {
      const [parent] = await ctx.dataSource.query(
        `SELECT id FROM "${table}" WHERE archive = false LIMIT 1`,
      );
      if (!parent && cle === 'cotutelle_id') {
        const cotutelle = await request(serveur())
          .post('/api/cotutelles')
          .set(...enteteBearer(presidence))
          .send({
            nom_doctorant: 'Doctorant sécurité documents',
            type: 'COTUTELLE',
            date_debut: dateIsoDans(30),
            etablissement_id: etablissement.etablissement_id,
            partenaire_id: parents.partenaire_id,
          })
          .expect(201);
        parents[cle] = donnees<any>(cotutelle.body).id;
      } else {
        parents[cle] = parent.id;
      }
    }
  }, 120000);
  afterAll(async () => {
    await ctx?.fermer();
  });
  afterEach(() => jest.restoreAllMocks());

  function upload(cle: CleParent, nom: string, utilisateur = presidence) {
    const requete = request(serveur()).post('/api/documents');
    if (utilisateur) requete.set(...enteteBearer(utilisateur));
    return requete
      .field('type', 'AUTRE')
      .field(cle, parents[cle])
      .attach('fichier', Buffer.from('%PDF-1.4 contenu de contrôle'), {
        filename: nom,
        contentType: 'application/pdf',
      });
  }
  async function ajouter(cle: CleParent, nom: string) {
    const reponse = await upload(cle, nom).expect(201);
    return donnees<any>(reponse.body);
  }
  async function etatDocuments(cle: CleParent) {
    return ctx.dataSource.query(
      `SELECT * FROM "Document" WHERE "${cle}" = $1 ORDER BY id`,
      [parents[cle]],
    );
  }
  async function etatAudit() {
    return ctx.dataSource.query('SELECT * FROM "HistoriqueAction" ORDER BY id');
  }

  describe.each(parentsAvecOrigine)('%s', (table, cle) => {
    it.each(['ETABLISSEMENT', 'DECIDEUR', null])(
      'refuse toutes les mutations Présidence sur une origine %s sans effet de bord',
      async (origine) => {
        // Reproduire des documents historiques existants avant le durcissement.
        // Le parent est modifié uniquement dans la base éphémère du test.
        const nom = `lecture-seule-${++compteur}.pdf`;
        const version1 = await ajouter(cle, nom);
        const document = await ajouter(cle, nom);
        const fichier = resolve(process.cwd(), `.${document.url_fichier}`);
        const contenu = readFileSync(fichier);
        await ctx.dataSource.query(
          `UPDATE "${table}" SET cree_par_role = $1 WHERE id = $2`,
          [origine, parents[cle]],
        );
        try {
          const avant = await etatDocuments(cle);
          const auditAvant = await etatAudit();
          const storage = ctx.app.get<StoragePort>(STORAGE_PORT);
          const enregistrer = jest.spyOn(storage, 'enregistrer');
          const supprimer = jest.spyOn(storage, 'supprimer');
          const requetes = [
            () => upload(cle, nom), // même nom : ne doit pas archiver la version active
            () =>
              request(serveur())
                .patch(`/api/documents/${document.id}`)
                .set(...enteteBearer(presidence))
                .send({ nom_fichier: 'interdit.pdf' }),
            () =>
              request(serveur())
                .patch(`/api/documents/${document.id}`)
                .set(...enteteBearer(presidence))
                .send({ nom_fichier: document.nom_fichier }),
            () =>
              request(serveur())
                .delete(`/api/documents/${document.id}`)
                .set(...enteteBearer(presidence)),
            () =>
              request(serveur())
                .delete(`/api/documents/${document.id}/definitif`)
                .set(...enteteBearer(presidence)),
            () =>
              request(serveur())
                .post(`/api/archives/documents/${version1.id}/restaurer`)
                .set(...enteteBearer(presidence)),
          ];
          for (const requete of requetes) {
            const refus = await requete().expect(403);
            expect(refus.body.message).toBe(
              'Action non autorisée : donnée en lecture seule',
            );
          }
          expect(await etatDocuments(cle)).toEqual(avant);
          expect(await etatAudit()).toEqual(auditAvant);
          expect(enregistrer).not.toHaveBeenCalled();
          expect(supprimer).not.toHaveBeenCalled();
          expect(readFileSync(fichier)).toEqual(contenu);
          expect(
            existsSync(resolve(process.cwd(), `.${version1.url_fichier}`)),
          ).toBe(true);
          // La consultation authentifiée reste possible, sans droit de mutation.
          for (const lecteur of [presidence, decideur]) {
            await request(serveur())
              .get(`/api/documents?${cle}=${parents[cle]}`)
              .set(...enteteBearer(lecteur))
              .expect(200);
            await request(serveur())
              .get(`/api/documents/${document.id}/telecharger`)
              .set(...enteteBearer(lecteur))
              .expect(200);
          }
        } finally {
          await ctx.dataSource.query(
            `UPDATE "${table}" SET cree_par_role = 'PRESIDENCE' WHERE id = $1`,
            [parents[cle]],
          );
        }
      },
    );
  });

  it.each(tousParents)(
    'préserve les opérations autorisées sur %s',
    async (_table, cle) => {
      const nom = `autorise-${++compteur}.pdf`;
      const ancien = await ajouter(cle, nom);
      const document = await ajouter(cle, nom);
      expect(document.version).toBe(2);
      const [versionArchivee] = await ctx.dataSource.query(
        'SELECT est_archive FROM "Document" WHERE id = $1',
        [ancien.id],
      );
      expect(versionArchivee.est_archive).toBe(true);
      const modifie = await request(serveur())
        .patch(`/api/documents/${document.id}`)
        .set(...enteteBearer(presidence))
        .send({ nom_fichier: `renomme-${compteur}.pdf` })
        .expect(200);
      expect(donnees<any>(modifie.body).nom_fichier).toBe(
        `renomme-${compteur}.pdf`,
      );
      await request(serveur())
        .delete(`/api/documents/${document.id}`)
        .set(...enteteBearer(presidence))
        .expect(200);
      expect(
        existsSync(resolve(process.cwd(), `.${document.url_fichier}`)),
      ).toBe(true);
      await request(serveur())
        .post(`/api/archives/documents/${document.id}/restaurer`)
        .set(...enteteBearer(presidence))
        .expect(200);
      if (cle !== 'cotutelle_id') {
        const aSupprimer = await ajouter(cle, `definitif-${++compteur}.pdf`);
        await request(serveur())
          .delete(`/api/documents/${aSupprimer.id}/definitif`)
          .set(...enteteBearer(presidence))
          .expect(200);
        expect(
          existsSync(resolve(process.cwd(), `.${aSupprimer.url_fichier}`)),
        ).toBe(false);
      }
    },
  );

  it('restaure une version sans archiver le document homonyme d’un autre partenaire', async () => {
    const premierId = parents.partenaire_id;
    const creationPartenaire = await request(serveur())
      .post('/api/partenaires')
      .set(...enteteBearer(presidence))
      .send({
        nom: 'Partenaire isolation documentaire',
        type: 'Université',
        pays: 'Madagascar',
      })
      .expect(201);
    const autreParent = donnees<any>(creationPartenaire.body);
    const nom = `homonyme-${++compteur}.pdf`;
    parents.partenaire_id = autreParent.id;
    let autreDocument: any;
    try {
      autreDocument = await ajouter('partenaire_id', nom);
    } finally {
      parents.partenaire_id = premierId;
    }
    const ancienneVersion = await ajouter('partenaire_id', nom);
    const active = await ajouter('partenaire_id', nom);
    await request(serveur())
      .post(`/api/archives/documents/${ancienneVersion.id}/restaurer`)
      .set(...enteteBearer(presidence))
      .expect(200);
    const etat = await ctx.dataSource.query(
      'SELECT id, est_archive FROM "Document" WHERE id IN ($1, $2, $3)',
      [autreDocument.id, ancienneVersion.id, active.id],
    );
    expect(etat).toEqual(
      expect.arrayContaining([
        { id: autreDocument.id, est_archive: false },
        { id: ancienneVersion.id, est_archive: false },
        { id: active.id, est_archive: true },
      ]),
    );
  });

  it('préserve les refus 401/403 existants, y compris pour un établissement propriétaire', async () => {
    const [parent] = await ctx.dataSource.query(
      'SELECT etablissement_id FROM "Projet" WHERE id = $1',
      [parents.projet_id],
    );
    // Le rattachement métier ne donne pas de nouveau droit aux documents officiels.
    const document = await ajouter('projet_id', `roles-${++compteur}.pdf`);
    await ctx.dataSource.query(
      'UPDATE "Projet" SET cree_par_role = $1, etablissement_id = $2 WHERE id = $3',
      ['ETABLISSEMENT', etablissement.etablissement_id, parents.projet_id],
    );
    try {
      for (const utilisateur of [etablissement, decideur, null]) {
        const statut = utilisateur ? 403 : 401;
        await upload('projet_id', 'non-autorise.pdf', utilisateur).expect(
          statut,
        );
        for (const methode of ['patch', 'delete'] as const) {
          const requete = request(serveur())[methode](
            `/api/documents/${document.id}`,
          );
          if (utilisateur) requete.set(...enteteBearer(utilisateur));
          if (methode === 'patch')
            requete.send({ nom_fichier: 'non-autorise.pdf' });
          await requete.expect(statut);
        }
        const suppression = request(serveur()).delete(
          `/api/documents/${document.id}/definitif`,
        );
        if (utilisateur) suppression.set(...enteteBearer(utilisateur));
        await suppression.expect(statut);
      }
      expect(
        existsSync(resolve(process.cwd(), `.${document.url_fichier}`)),
      ).toBe(true);
    } finally {
      await ctx.dataSource.query(
        'UPDATE "Projet" SET cree_par_role = $1, etablissement_id = $2 WHERE id = $3',
        ['PRESIDENCE', parent.etablissement_id, parents.projet_id],
      );
    }
  });
});
