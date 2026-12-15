import request from 'supertest';
import { existsSync } from 'fs';
import { resolve } from 'path';
import {
  creerApplicationTest,
  type ApplicationTest,
} from './harness/application-test';
import { donnees, enteteBearer } from './harness/jetons';
import { STORAGE_PORT, type StoragePort } from '../src/storage/storage.port';
import { HistoriqueService } from '../src/historique/historique.service';

describe('Suppression définitive des documents (e2e)', () => {
  let ctx: ApplicationTest;
  let presidence: any;
  let etablissement: any;
  let decideur: any;
  const parents: Record<string, string> = {};
  const serveur = () => ctx.app.getHttpServer();
  const chemin = (url: string) => resolve(process.cwd(), `.${url}`);

  beforeAll(async () => {
    ctx = await creerApplicationTest();
    await ctx.seed();
    const utilisateurs = await ctx.dataSource.query(
      'SELECT * FROM "Utilisateur"',
    );
    presidence = utilisateurs.find((u: any) => u.role === 'PRESIDENCE');
    etablissement = utilisateurs.find((u: any) => u.role === 'ETABLISSEMENT');
    decideur = utilisateurs.find((u: any) => u.role === 'DECIDEUR');
    for (const [table, cle] of [
      ['Projet', 'projet_id'],
      ['Partenariat', 'partenariat_id'],
      ['Convention', 'convention_id'],
      ['Partenaire', 'partenaire_id'],
    ]) {
      const [parent] = await ctx.dataSource.query(
        `SELECT id FROM "${table}" WHERE archive = false LIMIT 1`,
      );
      parents[cle] = parent.id;
    }
  }, 120000);
  afterAll(async () => {
    await ctx?.fermer();
  });
  afterEach(() => jest.restoreAllMocks());

  async function ajouter(cle: string, nom: string) {
    const reponse = await request(serveur())
      .post('/api/documents')
      .set(...enteteBearer(presidence))
      .field('type', 'AUTRE')
      .field(cle, parents[cle])
      .attach('fichier', Buffer.from('%PDF-1.4 fichier de test suppression'), {
        filename: nom,
        contentType: 'application/pdf',
      })
      .expect(201);
    return donnees<any>(reponse.body);
  }

  it.each(['projet_id', 'partenariat_id', 'convention_id', 'partenaire_id'])(
    'supprime le document %s et son fichier sans toucher aux autres documents ni versions',
    async (cle) => {
      const ancienneVersion = await ajouter(cle, 'version-suppression.pdf');
      const document = await ajouter(cle, 'version-suppression.pdf');
      const autre = await ajouter(cle, 'autre-document.pdf');
      expect(document.version).toBe(2);
      expect(existsSync(chemin(document.url_fichier))).toBe(true);
      const reponse = await request(serveur())
        .delete(`/api/documents/${document.id}/definitif`)
        .set(...enteteBearer(presidence))
        .expect(200);
      expect(donnees(reponse.body)).toEqual({
        id: document.id,
        supprime: true,
      });
      expect(
        await ctx.dataSource.query('SELECT id FROM "Document" WHERE id = $1', [
          document.id,
        ]),
      ).toEqual([]);
      expect(existsSync(chemin(document.url_fichier))).toBe(false);
      expect(existsSync(chemin(ancienneVersion.url_fichier))).toBe(true);
      expect(existsSync(chemin(autre.url_fichier))).toBe(true);
      const [ancienne] = await ctx.dataSource.query(
        'SELECT est_archive FROM "Document" WHERE id = $1',
        [ancienneVersion.id],
      );
      expect(ancienne.est_archive).toBe(true);
      const liste = donnees<any>(
        (
          await request(serveur())
            .get(`/api/documents?${cle}=${parents[cle]}`)
            .set(...enteteBearer(presidence))
            .expect(200)
        ).body,
      ).data;
      expect(liste.some((d: any) => d.id === document.id)).toBe(false);
      expect(liste.some((d: any) => d.id === autre.id)).toBe(true);
      await request(serveur())
        .get(`/api/documents/${document.id}/telecharger`)
        .set(...enteteBearer(presidence))
        .expect(404);
      await request(serveur())
        .get(`/api/archives/documents/${document.id}`)
        .set(...enteteBearer(presidence))
        .expect(404);
      await request(serveur())
        .post(`/api/archives/documents/${document.id}/restaurer`)
        .set(...enteteBearer(presidence))
        .expect(404);
      await request(serveur())
        .delete(`/api/documents/${document.id}/definitif`)
        .set(...enteteBearer(presidence))
        .expect(404);
      // Les anciennes versions archivées ne sont pas visées par cette nouvelle action.
      await request(serveur())
        .delete(`/api/documents/${ancienneVersion.id}/definitif`)
        .set(...enteteBearer(presidence))
        .expect(404);
      const audit = await ctx.dataSource.query(
        'SELECT * FROM "HistoriqueAction" WHERE entite_id = $1 AND action = $2',
        [document.id, 'SUPPRESSION'],
      );
      expect(audit).toHaveLength(1);
      expect(audit[0]).toMatchObject({
        utilisateur_id: presidence.id,
        entite_nom: document.nom_fichier,
      });
    },
  );

  it.each(['projet_id', 'partenaire_id'])(
    'refuse les comptes non autorisés et les requêtes non authentifiées sans toucher au document %s',
    async (cle) => {
      const document = await ajouter(cle, 'droits.pdf');
      for (const utilisateur of [etablissement, decideur]) {
        await request(serveur())
          .delete(`/api/documents/${document.id}/definitif`)
          .set(...enteteBearer(utilisateur))
          .expect(403);
      }
      await request(serveur())
        .delete(`/api/documents/${document.id}/definitif`)
        .expect(401);
      expect(existsSync(chemin(document.url_fichier))).toBe(true);
      await request(serveur())
        .get(`/api/documents/${document.id}`)
        .set(...enteteBearer(presidence))
        .expect(200);
    },
  );

  it('annule la suppression en base et son audit si le stockage échoue, puis permet de réessayer', async () => {
    const document = await ajouter('projet_id', 'echec-stockage.pdf');
    const storage = ctx.app.get<StoragePort>(STORAGE_PORT);
    const supprimer = jest
      .spyOn(storage, 'supprimer')
      .mockRejectedValueOnce(new Error('Stockage indisponible'));
    await request(serveur())
      .delete(`/api/documents/${document.id}/definitif`)
      .set(...enteteBearer(presidence))
      .expect(500);
    expect(existsSync(chemin(document.url_fichier))).toBe(true);
    await request(serveur())
      .get(`/api/documents/${document.id}`)
      .set(...enteteBearer(presidence))
      .expect(200);
    expect(
      await ctx.dataSource.query(
        'SELECT id FROM "HistoriqueAction" WHERE entite_id = $1 AND action = $2',
        [document.id, 'SUPPRESSION'],
      ),
    ).toEqual([]);
    supprimer.mockRestore();
    await request(serveur())
      .delete(`/api/documents/${document.id}/definitif`)
      .set(...enteteBearer(presidence))
      .expect(200);
    expect(existsSync(chemin(document.url_fichier))).toBe(false);
  });

  it('ne touche pas au fichier si l’écriture de l’audit échoue', async () => {
    const document = await ajouter('convention_id', 'echec-audit.pdf');
    jest
      .spyOn(ctx.app.get(HistoriqueService), 'enregistrer')
      .mockRejectedValueOnce(new Error('Audit indisponible'));
    await request(serveur())
      .delete(`/api/documents/${document.id}/definitif`)
      .set(...enteteBearer(presidence))
      .expect(500);
    expect(existsSync(chemin(document.url_fichier))).toBe(true);
    await request(serveur())
      .get(`/api/documents/${document.id}`)
      .set(...enteteBearer(presidence))
      .expect(200);
  });

  it('préserve l’archivage restaurable sur l’ancienne route DELETE', async () => {
    const document = await ajouter('projet_id', 'archivage-conserve.pdf');
    await request(serveur())
      .delete(`/api/documents/${document.id}`)
      .set(...enteteBearer(presidence))
      .expect(200);
    expect(existsSync(chemin(document.url_fichier))).toBe(true);
    await request(serveur())
      .post(`/api/archives/documents/${document.id}/restaurer`)
      .set(...enteteBearer(presidence))
      .expect(200);
  });
});
