import { EspacePublicService } from './espace-public.service';
import { StatutProjet } from '../common/enums/statut-projet.enum';
import { StatutPublication } from '../common/enums/statut-publication.enum';
import { Visibilite } from '../common/enums/visibilite.enum';
import { StatutPartenaire } from '../common/enums/statut-partenaire.enum';

const repo = () => ({
  find: jest.fn().mockResolvedValue([]),
  count: jest.fn().mockResolvedValue(0),
  findAndCount: jest.fn().mockResolvedValue([[], 0]),
  findOne: jest.fn(),
});
describe('Façade publique : données minimales et visibilité uniforme', () => {
  let etabs: ReturnType<typeof repo>,
    partenaires: ReturnType<typeof repo>,
    projets: ReturnType<typeof repo>,
    accords: ReturnType<typeof repo>,
    publications: ReturnType<typeof repo>,
    configuration: ReturnType<typeof repo>;
  let service: EspacePublicService;
  const projet = () => ({
    id: 'projet',
    nom: 'Projet',
    statut: StatutProjet.EN_COURS,
    budget: 900000,
    created_at: new Date(),
    date_debut: new Date(),
    date_fin_prevue: new Date(),
    contacts: [{ email: 'prive@example.org' }],
    partenaires: [],
    publication: {
      statut: StatutPublication.PUBLIEE,
      description_publique: 'Description publique',
      image_couverture_url: '/uploads/couverture.jpg',
    },
  });
  beforeEach(() => {
    etabs = repo();
    partenaires = repo();
    projets = repo();
    accords = repo();
    publications = repo();
    configuration = repo();
    service = new EspacePublicService(
      etabs as any,
      partenaires as any,
      projets as any,
      accords as any,
      publications as any,
      configuration as any,
    );
  });
  it('n’expose ni budget ni contacts ni échéances dans un projet publié', async () => {
    projets.find.mockResolvedValue([projet()]);
    const [resultat] = await service.listerProjetsPublies();
    for (const champ of [
      'budget',
      'contacts',
      'date_debut',
      'date_fin_prevue',
      'created_at',
    ])
      expect(resultat).not.toHaveProperty(champ);
    expect(resultat).toHaveProperty(
      'image_couverture_url',
      '/uploads/couverture.jpg',
    );
  });
  it('applique les mêmes statuts aux deux catalogues de projets publics', async () => {
    await service.listerProjets({});
    const filtreListe = projets.findAndCount.mock.calls[0][0].where[0];
    await service.listerProjetsPublies();
    const filtrePublies = projets.find.mock.calls[0][0].where;
    expect(filtreListe).toEqual(filtrePublies);
    expect(filtrePublies.archive).toBe(false);
    expect(filtrePublies.statut.value).not.toContain(StatutProjet.BROUILLON);
    expect(filtrePublies.statut.value).not.toContain(StatutProjet.EXPIRE);
  });
  it('ne transmet pas les dates des partenariats ni les partenaires privés', async () => {
    accords.find.mockResolvedValue([
      {
        id: 'a',
        intitule: 'Accord',
        domaine: 'Recherche',
        date_debut: new Date(),
        date_fin: new Date(),
        etablissements: [],
        partenaires: [
          {
            partenaire: {
              id: 'prive',
              visibilite: Visibilite.PRIVE,
              statut: StatutPartenaire.ACTIF,
            },
          },
        ],
      },
    ]);
    const [resultat] = await service.listerPartenariatsPublies();
    expect(resultat).not.toHaveProperty('date_fin');
    expect(resultat).not.toHaveProperty('date_debut');
    expect(resultat.partenaires).toEqual([]);
  });
  it('ne calcule ni ne retourne un nombre de conventions à l’accueil', async () => {
    const resultat = await service.getAccueil();
    expect(resultat.compteurs).not.toHaveProperty('nombre_conventions_actives');
    expect(Object.keys(resultat.compteurs)).toEqual([
      'nombre_etablissements',
      'nombre_partenaires',
      'nombre_pays_partenaires',
      'nombre_projets_actifs',
      'nombre_publications',
    ]);
  });
  it('les publications imbriquées ne réintroduisent pas les champs confidentiels', async () => {
    publications.findAndCount.mockResolvedValue([
      [
        {
          id: 'n',
          titre: 'Article',
          projet_id: 'projet',
          projet: projet(),
          photos: [],
        },
      ],
      1,
    ]);
    const resultat = await service.listerPublications({});
    const nested = resultat.data[0].projet;
    expect(nested).not.toHaveProperty('budget');
    expect(nested).not.toHaveProperty('date_fin_prevue');
    expect(nested).not.toHaveProperty('contacts');
  });
  it('filtre les actualités liées par projet tout en conservant la règle de publication', async () => {
    await service.listerPublications({ projet_id: 'projet' });
    const filtre = publications.findAndCount.mock.calls[0][0].where[0];
    expect(filtre.projet_id).toBe('projet');
    expect(filtre.statut).toBe(StatutPublication.PUBLIEE);
    expect(filtre.projet.archive).toBe(false);
    expect(filtre.projet.statut.value).not.toContain(StatutProjet.BROUILLON);
  });
});
