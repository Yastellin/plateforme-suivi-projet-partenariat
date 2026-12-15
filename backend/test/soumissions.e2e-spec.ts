import { EventEmitter2 } from '@nestjs/event-emitter';
import request from 'supertest';
import {
  ApplicationTest,
  creerApplicationTest,
} from './harness/application-test';
import { donnees, enteteBearer } from './harness/jetons';
import { AutoTransmissionEtablissements1794300000000 } from '../src/database/migrations/1794300000000-AutoTransmissionEtablissements';

const dateDans = (jours: number) =>
  new Date(Date.now() + jours * 86_400_000).toISOString();

describe('Transmission automatique et cohérence des indicateurs (e2e)', () => {
  let ctx: ApplicationTest;
  let presidence: any;
  let etablissement: any;
  let autre: any;
  let partenaire: any;
  let projet: any;
  let partenariat: any;
  const serveur = () => ctx.app.getHttpServer();
  const api = async (chemin: string, utilisateur = presidence) =>
    donnees<any>(
      (
        await request(serveur())
          .get(`/api/${chemin}`)
          .set(...enteteBearer(utilisateur))
          .expect(200)
      ).body,
    );

  beforeAll(async () => {
    ctx = await creerApplicationTest();
    await ctx.seed();
    const utilisateurs = await ctx.dataSource.query(
      'SELECT * FROM "Utilisateur"',
    );
    presidence = utilisateurs.find((u: any) =>
      u.email.startsWith('presidence@'),
    );
    etablissement = utilisateurs.find((u: any) => u.email.startsWith('fds@'));
    autre = utilisateurs.find((u: any) => u.email.startsWith('flsh@'));
  }, 120000);

  afterAll(async () => {
    await ctx?.fermer();
  });

  it('transmet les trois types dans les vues dédiées sans affecter le dashboard Présidence', async () => {
    const compteursAvant = await api('tableau-de-bord');
    const activiteAvant = await api('tableau-de-bord/activite-mensuelle');
    const echeancierAvant = await api('tableau-de-bord/echeancier');
    partenaire = donnees<any>(
      (
        await request(serveur())
          .post('/api/partenaires')
          .set(...enteteBearer(etablissement))
          .send({
            nom: 'Partenaire transmission automatique',
            type: 'Université',
            pays: 'Madagascar',
            visibilite: 'PUBLIC',
          })
          .expect(201)
      ).body,
    );
    projet = donnees<any>(
      (
        await request(serveur())
          .post('/api/projets')
          .set(...enteteBearer(etablissement))
          .send({
            nom: 'Projet transmission automatique',
            type: 'Recherche',
            date_debut: dateDans(10),
            date_fin_prevue: dateDans(100),
            porteur: {
              type_porteur: 'PERSONNE',
              nom: 'Rakoto Test',
              institution_rattachement: 'Université de Fianarantsoa',
            },
          })
          .expect(201)
      ).body,
    );
    partenariat = donnees<any>(
      (
        await request(serveur())
          .post('/api/partenariats')
          .set(...enteteBearer(etablissement))
          .send({
            intitule: 'Partenariat transmission automatique',
            domaine: 'RECHERCHE',
            date_debut: dateDans(10),
            date_fin: dateDans(100),
            partenaires_ids: [partenaire.id],
            etablissements_ids: [],
          })
          .expect(201)
      ).body,
    );
    for (const donnee of [projet, partenaire, partenariat]) {
      expect(donnee.soumis_le).toBeTruthy();
      expect(donnee.cree_par_role).toBe('ETABLISSEMENT');
    }
    expect(projet.statut).toBe('BROUILLON');
    expect(partenariat.statut).toBe('BROUILLON');
    expect(projet.publie_le).toBeNull();
    expect(partenariat.publie_le).toBeNull();
    expect(partenaire.visibilite).toBe('PRIVE');

    for (const [module, donnee] of [
      ['projets', projet],
      ['partenaires', partenaire],
      ['partenariats', partenariat],
    ] as const) {
      const liste = await api(`${module}?limit=100`);
      expect(liste.data.some((d: any) => d.id === donnee.id)).toBe(false);
      expect(
        liste.data.every((d: any) => d.cree_par_role === 'PRESIDENCE'),
      ).toBe(true);
      const section = await api(
        `${module}?vue=ETABLISSEMENT&etablissement_id=${etablissement.etablissement_id}&limit=100`,
      );
      expect(section.data.some((d: any) => d.id === donnee.id)).toBe(true);
      const filtrePrincipal = await api(
        `${module}?etablissement_id=${etablissement.etablissement_id}&limit=100`,
      );
      expect(filtrePrincipal.data.some((d: any) => d.id === donnee.id)).toBe(
        false,
      );
      expect(
        filtrePrincipal.data.every(
          (d: any) => d.cree_par_role === 'PRESIDENCE',
        ),
      ).toBe(true);
      await request(serveur())
        .get(`/api/${module}/${donnee.id}`)
        .set(...enteteBearer(autre))
        .expect(module === 'partenaires' ? 404 : 403);
    }
    const notifications = await ctx.dataSource.query(
      'SELECT * FROM "Notification" WHERE reference_id = ANY($1)',
      [[projet.id, partenaire.id, partenariat.id]],
    );
    const destinataires = await ctx.dataSource.query(
      `SELECT id FROM "Utilisateur" WHERE role = 'PRESIDENCE' AND actif = true`,
    );
    expect(notifications).toHaveLength(destinataires.length * 3);
    for (const donnee of [projet, partenaire, partenariat]) {
      const ajoutees = notifications.filter(
        (n: any) => n.reference_id === donnee.id,
      );
      expect(ajoutees.map((n: any) => n.utilisateur_id).sort()).toEqual(
        destinataires.map((u: any) => u.id).sort(),
      );
      expect(
        ajoutees.every((n: any) => n.type === 'DONNEE_ETABLISSEMENT_AJOUTEE'),
      ).toBe(true);
    }
    expect(await api('tableau-de-bord')).toEqual(compteursAvant);
    expect(await api('tableau-de-bord/activite-mensuelle')).toEqual(
      activiteAvant,
    );
    expect(await api('tableau-de-bord/echeancier')).toEqual(echeancierAvant);
    const historique = await api('historique?limit=100');
    expect(
      historique.data.some((h: any) =>
        [projet.id, partenaire.id, partenariat.id].includes(h.entite_id),
      ),
    ).toBe(false);
    const auditEtablissement = await api('historique?limit=100', etablissement);
    expect(
      auditEtablissement.data.filter((h: any) =>
        [projet.id, partenaire.id, partenariat.id].includes(h.entite_id),
      ),
    ).toHaveLength(3);
  });

  it('autorise la modification directe sans notification supplémentaire et refuse l’édition par la Présidence', async () => {
    const notificationsAvant = await ctx.dataSource.query(
      'SELECT id FROM "Notification" ORDER BY id',
    );
    for (const [module, donnee, payload] of [
      ['projets', projet, { nom: 'Projet corrigé directement' }],
      [
        'partenaires',
        partenaire,
        { adresse: 'Fianarantsoa', visibilite: 'PUBLIC' },
      ],
      ['partenariats', partenariat, { objet: 'Objet corrigé directement' }],
    ] as const) {
      const reponse = await request(serveur())
        .patch(`/api/${module}/${donnee.id}`)
        .set(...enteteBearer(etablissement))
        .send(payload)
        .expect(200);
      expect(donnees<any>(reponse.body).soumis_le).toBeTruthy();
      await request(serveur())
        .patch(`/api/${module}/${donnee.id}`)
        .set(...enteteBearer(presidence))
        .send(payload)
        .expect(403);
      await request(serveur())
        .post(`/api/${module}/${donnee.id}/archiver`)
        .set(...enteteBearer(presidence))
        .expect(403);
      await request(serveur())
        .patch(`/api/${module}/${donnee.id}`)
        .set(...enteteBearer(autre))
        .send(payload)
        .expect(module === 'partenaires' ? 404 : 403);
      await request(serveur())
        .post(`/api/${module}/${donnee.id}/soumettre`)
        .set(...enteteBearer(etablissement))
        .expect(410);
      await request(serveur())
        .post(`/api/${module}/soumettre`)
        .set(...enteteBearer(etablissement))
        .send({ ids: [donnee.id] })
        .expect(410);
    }
    // Les anciens événements manuels n'ont plus aucun listener actif.
    for (const nom of [
      'projet.soumis',
      'partenaire.soumis',
      'partenariat.soumis',
    ]) {
      await ctx.app
        .get(EventEmitter2)
        .emitAsync(nom, { reference_id: projet.id });
    }
    expect(
      await ctx.dataSource.query('SELECT id FROM "Notification" ORDER BY id'),
    ).toEqual(notificationsAvant);
    expect((await api(`projets/${projet.id}`)).statut).toBe('BROUILLON');
    expect((await api(`partenaires/${partenaire.id}`)).visibilite).toBe(
      'PRIVE',
    );
    await request(serveur())
      .post(`/api/projets/${projet.id}/demander-modification`)
      .set(...enteteBearer(etablissement))
      .send({ motif: 'Ancienne demande de réouverture' })
      .expect(410);
    await request(serveur())
      .post(`/api/projets/${projet.id}/demande-modification/approuver`)
      .set(...enteteBearer(presidence))
      .expect(410);
  });

  it('permet de modifier les données métier après publication sans les dépublier', async () => {
    await request(serveur())
      .post(`/api/projets/${projet.id}/publier`)
      .set(...enteteBearer(presidence))
      .expect(200);
    const publie = await api(`projets/${projet.id}`);
    expect(publie.publie_le).toBeTruthy();
    const modifie = donnees<any>(
      (
        await request(serveur())
          .patch(`/api/projets/${projet.id}`)
          .set(...enteteBearer(etablissement))
          .send({ budget: 5000, statut: 'TERMINE' })
          .expect(200)
      ).body,
    );
    expect(modifie.budget).toBe(5000);
    expect(modifie.statut).toBe(publie.statut); // seul le rôle Présidence pilote le statut
    expect(modifie.publie_le).toBe(publie.publie_le);
  });

  it('autorise les contacts et le logo du partenaire après transmission', async () => {
    const notificationsAvant = await ctx.dataSource.query(
      'SELECT id FROM "Notification" ORDER BY id',
    );
    const contact = donnees<any>(
      (
        await request(serveur())
          .post(`/api/partenaires/${partenaire.id}/contacts`)
          .set(...enteteBearer(etablissement))
          .send({ nom: 'Contact partenaire', email: 'contact@partenaire.mg' })
          .expect(201)
      ).body,
    );
    expect(contact.nom).toBe('Contact partenaire');
    await request(serveur())
      .post(`/api/partenaires/${partenaire.id}/contacts`)
      .set(...enteteBearer(presidence))
      .send({ nom: 'Interdit' })
      .expect(403);
    await request(serveur())
      .patch(`/api/contacts/${contact.id}`)
      .set(...enteteBearer(presidence))
      .send({ nom: 'Interdit' })
      .expect(403);
    await request(serveur())
      .delete(`/api/contacts/${contact.id}`)
      .set(...enteteBearer(presidence))
      .expect(403);
    await request(serveur())
      .delete(`/api/partenaires/${partenaire.id}/logo`)
      .set(...enteteBearer(presidence))
      .expect(403);
    await request(serveur())
      .post(`/api/partenaires/${partenaire.id}/logo`)
      .set(...enteteBearer(presidence))
      .expect(403);
    await request(serveur())
      .patch(`/api/partenaires/${partenaire.id}/contacts/${contact.id}`)
      .set(...enteteBearer(presidence))
      .send({ nom: 'Interdit via URL imbriquée' })
      .expect(403);
    await request(serveur())
      .post(`/api/partenaires/${partenaire.id}/logo`)
      .set(...enteteBearer(etablissement))
      .attach(
        'fichier',
        Buffer.from(
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a9xkAAAAASUVORK5CYII=',
          'base64',
        ),
        { filename: 'logo.png', contentType: 'image/png' },
      )
      .expect(200);
    expect(
      await ctx.dataSource.query('SELECT id FROM "Notification" ORDER BY id'),
    ).toEqual(notificationsAvant);
  });

  it('inclut les anciennes données sans changer leurs statuts/publication (migration idempotente)', async () => {
    await ctx.dataSource.query(
      'UPDATE "Partenaire" SET soumis_le = NULL WHERE id = $1',
      [partenaire.id],
    );
    expect(
      (
        await api(
          `partenaires?vue=ETABLISSEMENT&etablissement_id=${etablissement.etablissement_id}&limit=100`,
        )
      ).data.some((p: any) => p.id === partenaire.id),
    ).toBe(true);
    const runner = ctx.dataSource.createQueryRunner();
    await runner.connect();
    try {
      const migration = new AutoTransmissionEtablissements1794300000000();
      await migration.up(runner);
      const avant = await api(`partenaires/${partenaire.id}`);
      await migration.up(runner);
      const apres = await api(`partenaires/${partenaire.id}`);
      expect(apres.soumis_le).toBeTruthy();
      expect(apres.soumis_le).toBe(avant.soumis_le);
      expect(apres.visibilite).toBe('PRIVE');
    } finally {
      await runner.release();
    }
  });

  it('aligne les compteurs, les répartitions et les listes filtrées avant pagination, pour les deux rôles', async () => {
    // Un projet archivé ne doit apparaître dans aucune carte.
    await ctx.dataSource.query(
      'UPDATE "Projet" SET statut = $1 WHERE id = $2',
      ['EN_COURS', projet.id],
    );
    for (const user of [presidence, etablissement]) {
      const tableau = await api('tableau-de-bord', user);
      const compteurs = tableau.compteurs;
      for (const [liste, champ] of [
        ['projets', 'projets'],
        ['partenaires', 'partenaires'],
        ['partenariats', 'partenariats'],
      ] as const) {
        expect(compteurs[champ]).toBe(
          (await api(`${liste}?limit=1`, user)).meta.total,
        );
      }
      expect(compteurs.projets_en_cours).toBe(
        (await api('projets?statut=EN_COURS&limit=1', user)).meta.total,
      );
      expect(compteurs.partenaires_actifs).toBe(
        (await api('partenaires?statut=ACTIF&limit=1', user)).meta.total,
      );
      expect(compteurs.projets_en_retard).toBe(
        (await api('projets?en_retard=true&limit=1', user)).meta.total,
      );
      expect(
        Object.values<number>(tableau.projets_par_statut).reduce(
          (a, b) => a + b,
          0,
        ),
      ).toBe(compteurs.projets);
      expect(
        Object.values<number>(compteurs.repartition_conventions).reduce(
          (a, b) => a + b,
          0,
        ),
      ).toBe(compteurs.conventions);
      expect(compteurs.conventions_signees).toBe(
        compteurs.repartition_conventions.SIGNEE +
          compteurs.repartition_conventions.ACTIVE,
      );
      expect(compteurs.conventions_actives).toBe(
        compteurs.repartition_conventions.ACTIVE,
      );
      const filtre = await api('projets?statut=EN_COURS&limit=1', user);
      expect(filtre.data.every((p: any) => p.statut === 'EN_COURS')).toBe(true);
    }
    const comparaison = await api('statistiques/comparatif-etablissements');
    const ligne = comparaison.etablissements.find(
      (e: any) => e.etablissement_id === etablissement.etablissement_id,
    );
    const locaux = (await api('tableau-de-bord', etablissement)).compteurs;
    expect(ligne.projets).toBe(locaux.projets);
    expect(ligne.partenaires).toBe(locaux.partenaires);
    expect(ligne.partenariats).toBe(locaux.partenariats);
    expect(ligne.projets_actifs).toBe(locaux.projets_en_cours);
    expect(ligne.projets_en_cours).toBe(locaux.projets_en_cours);
    expect(ligne.partenaires_actifs).toBe(locaux.partenaires_actifs);
    const globale = (await api('synthese')).compteurs;
    const [tableauGlobal] = await ctx.dataSource.query(`SELECT
      (SELECT COUNT(*)::int FROM "Projet" WHERE archive = false AND statut = 'EN_COURS') AS projets_en_cours,
      (SELECT COUNT(*)::int FROM "Convention" WHERE archive = false AND statut = 'ACTIVE') AS conventions_actives,
      (SELECT COUNT(*)::int FROM "Partenaire" WHERE archive = false) AS partenaires`);
    expect(globale.projets_actifs).toBe(tableauGlobal.projets_en_cours);
    expect(globale.conventions_actives).toBe(tableauGlobal.conventions_actives);
    expect(globale.partenaires).toBe(tableauGlobal.partenaires);
    const synthese = await api(`synthese/${etablissement.etablissement_id}`);
    expect(synthese.compteurs.projets_actifs).toBe(locaux.projets_en_cours);
    expect(synthese.compteurs.conventions_actives).toBe(
      locaux.conventions_actives,
    );
    expect(synthese.compteurs.conventions_expirees).toBe(
      locaux.repartition_conventions.EXPIREE,
    );
    expect(synthese.compteurs.partenaires).toBe(locaux.partenaires);
  });

  it('exclut aussi les conventions, publications et retards rattachés aux données établissement du dashboard propre', async () => {
    const avant = await api('tableau-de-bord');
    const activiteAvant = await api('tableau-de-bord/activite-mensuelle');
    const echeancierAvant = await api('tableau-de-bord/echeancier');
    const ids: string[] = [];
    for (const lien of [
      { projet_id: projet.id },
      { partenariat_id: partenariat.id },
      { projet_id: projet.id, partenariat_id: partenariat.id },
    ]) {
      const reponse = await request(serveur())
        .post('/api/conventions')
        .set(...enteteBearer(presidence))
        .send({
          titre: 'Convention de contrôle du périmètre',
          statut: 'ACTIVE',
          date_signature: dateDans(-1),
          date_debut: dateDans(1),
          date_fin: dateDans(10),
          ...lien,
        })
        .expect(201);
      ids.push(donnees<any>(reponse.body).id);
    }
    await request(serveur())
      .post('/api/publications')
      .set(...enteteBearer(presidence))
      .send({
        titre: 'Publication du projet établissement',
        projet_id: projet.id,
      })
      .expect(201);
    await ctx.dataSource.query(
      'UPDATE "Projet" SET date_fin_prevue = $1 WHERE id = $2',
      [dateDans(-2), projet.id],
    );
    expect(await api('tableau-de-bord')).toEqual(avant);
    expect(await api('tableau-de-bord/activite-mensuelle')).toEqual(
      activiteAvant,
    );
    expect(await api('tableau-de-bord/echeancier')).toEqual(echeancierAvant);
    const conventions = await api('conventions?limit=100');
    expect(conventions.data.some((c: any) => ids.includes(c.id))).toBe(false);
    const local = await api('tableau-de-bord', etablissement);
    expect(local.compteurs.projets_en_retard).toBeGreaterThan(0);
    expect(
      local.compteurs.repartition_conventions.ACTIVE,
    ).toBeGreaterThanOrEqual(3);
    // Le décideur garde une vue globale séparée, pas la vue propre Présidence.
    const utilisateurs = await ctx.dataSource.query(
      `SELECT * FROM "Utilisateur" WHERE role = 'DECIDEUR' LIMIT 1`,
    );
    const global = await api('conventions?limit=100', utilisateurs[0]);
    expect(global.data.filter((c: any) => ids.includes(c.id))).toHaveLength(3);
    await ctx.dataSource.query(
      'UPDATE "Projet" SET date_fin_prevue = $1 WHERE id = $2',
      [dateDans(100), projet.id],
    );
  });

  it('diffuse les écritures aux autres écrans via un flux SSE authentifié', async () => {
    await request(serveur()).get('/api/synchronisation/flux').expect(401);
    await ctx.app.listen(0, '127.0.0.1');
    const adresse = serveur().address();
    const annulation = new AbortController();
    const [entete, valeur] = enteteBearer(presidence);
    const reponse = await fetch(
      `http://127.0.0.1:${adresse.port}/api/synchronisation/flux`,
      {
        headers: { [entete]: valeur, Accept: 'text/event-stream' },
        signal: annulation.signal,
      },
    );
    expect(reponse.headers.get('content-type')).toContain('text/event-stream');
    const lecteur = reponse.body!.getReader();
    const decoder = new TextDecoder();
    async function lireActualisation() {
      let tampon = '';
      while (!tampon.includes('data: actualiser')) {
        const ligne = await lecteur.read();
        if (ligne.done) throw new Error('Flux fermé prématurément');
        tampon += decoder.decode(ligne.value);
      }
      expect(tampon).not.toContain('"status":"success"');
      expect(tampon).not.toContain(projet.id);
    }
    try {
      await lireActualisation();
      const changement = lireActualisation();
      await request(serveur())
        .patch(`/api/projets/${projet.id}`)
        .set(...enteteBearer(etablissement))
        .send({ budget: 6000 })
        .expect(200);
      await changement;
    } finally {
      await lecteur.cancel();
      annulation.abort();
    }
  }, 15000);
});
