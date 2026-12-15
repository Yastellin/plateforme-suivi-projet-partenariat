import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, ILike, In, IsNull, Not, Repository } from 'typeorm';
import { Etablissement } from '../etablissements/entities/etablissement.entity';
import { Partenaire } from '../partenaires/entities/partenaire.entity';
import { Projet } from '../projets/entities/projet.entity';
import { Convention } from '../conventions/entities/convention.entity';
import { Publication } from '../publications/enitities/publication.entity';
import { Partenariat } from '../partenariats/entities/partenariat.entity';
import { Configuration } from '../configuration/entities/configuration.entity';
import { AppelCollaboration } from '../appels-collaboration/entities/appel-collaboration.entity';
import { StatutProjet } from '../common/enums/statut-projet.enum';
import { StatutConvention } from '../common/enums/statut-convention.enum';
import { StatutPartenaire } from '../common/enums/statut-partenaire.enum';
import { StatutPartenariat } from '../common/enums/statut-partenariat.enum';
import { StatutPublication } from '../common/enums/statut-publication.enum';
import { Visibilite } from '../common/enums/visibilite.enum';
import {
  AppelCollaborationDetailPubliqueDto,
  AppelCollaborationListePubliqueDto,
  AppelCollaborationPubliqueDto,
  CibleAppelPublique,
} from './dto/appel-collaboration-public.dto';
import {
  AccueilPublicDto,
  CompteursPublicsDto,
} from './dto/accueil-public.dto';
import { EtablissementPublicDto } from './dto/etablissement-public.dto';
import { PartenairePublicDto } from './dto/partenaire-public.dto';
import { PartenariatPublicDto } from './dto/partenariat-public.dto';
import { ProjetPublicDto } from './dto/projet-public.dto';
import { PublicationPubliqueDto } from './dto/publication-publique.dto';
import { ConfigurationPubliqueDto } from './dto/configuration-publique.dto';
import {
  PublicEtablissementQueryDto,
  PublicPartenaireQueryDto,
  PublicProjetQueryDto,
  PublicPublicationQueryDto,
} from './dto/public-query.dto';

// Statuts de projet visibles publiquement : brouillons et projets expirés exclus.
const STATUTS_PROJET_VISIBLES = [
  StatutProjet.EN_ATTENTE,
  StatutProjet.EN_COURS,
  StatutProjet.SUSPENDU,
  StatutProjet.TERMINE,
];

export interface PageServeurPublique<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

// Règles de visibilité publique, appliquées à toutes les requêtes de l'espace public.
const PARTENAIRE_VISIBLE: FindOptionsWhere<Partenaire> = {
  // La présence d'un partenaire sur la vitrine repose uniquement sur sa
  // visibilité métier et son état. Une Publication reste exclusivement liée
  // à un Projet, et publie_le n'est pas un critère de visibilité partenaire.
  visibilite: Visibilite.PUBLIC,
  statut: StatutPartenaire.ACTIF,
  archive: false,
};

const PUBLICATION_VISIBLE: FindOptionsWhere<Publication> = {
  statut: StatutPublication.PUBLIEE,
  // Publier le contenu éditorial ne doit jamais contourner la validation du
  // projet lui-même par la Présidence.
  projet: { archive: false, publie_le: Not(IsNull()) },
};

const PARTENARIAT_VISIBLE: FindOptionsWhere<Partenariat> = {
  archive: false,
  statut: In([
    StatutPartenariat.EN_COURS,
    StatutPartenariat.SUSPENDU,
    StatutPartenariat.TERMINE,
  ]),
  publie_le: Not(IsNull()),
};

const PROJET_VISIBLE: FindOptionsWhere<Projet> = {
  archive: false,
  statut: In(STATUTS_PROJET_VISIBLES),
  publie_le: Not(IsNull()),
};

@Injectable()
export class EspacePublicService {
  constructor(
    @InjectRepository(Etablissement)
    private etablissementRepo: Repository<Etablissement>,
    @InjectRepository(Partenaire)
    private partenaireRepo: Repository<Partenaire>,
    @InjectRepository(Projet) private projetRepo: Repository<Projet>,
    @InjectRepository(Partenariat)
    private partenariatRepo: Repository<Partenariat>,
    @InjectRepository(AppelCollaboration)
    private appelRepo: Repository<AppelCollaboration>,
    @InjectRepository(Convention)
    private conventionRepo: Repository<Convention>,
    @InjectRepository(Publication)
    private publicationRepo: Repository<Publication>,
    @InjectRepository(Configuration)
    private configurationRepo: Repository<Configuration>,
  ) {}

  /** N'expose que les informations nécessaires à l'habillage public. */
  async getConfigurationPublique(): Promise<ConfigurationPubliqueDto> {
    const configuration = await this.configurationRepo.findOne({
      where: { cle: 'presidence' },
      select: { logo_url: true },
    });
    return { logo_url: configuration?.logo_url ?? null };
  }

  async getAccueil(): Promise<AccueilPublicDto> {
    const [
      nombre_etablissements,
      partenaires,
      nombre_projets_actifs,
      nombre_publications,
      nombre_conventions_actives,
      publications,
      projets,
      partenaires_a_la_une,
      etablissements,
    ] = await Promise.all([
      this.etablissementRepo.count(),
      this.partenaireRepo.find({
        where: PARTENAIRE_VISIBLE,
        select: { id: true, pays: true },
      }),
      this.projetRepo.count({
        where: {
          ...PROJET_VISIBLE,
          statut: StatutProjet.EN_COURS,
        },
      }),
      this.publicationRepo.count({ where: PUBLICATION_VISIBLE }),
      this.conventionRepo.count({
        where: {
          archive: false,
          statut: In([StatutConvention.SIGNEE, StatutConvention.ACTIVE]),
        },
      }),
      this.publicationRepo.find({
        where: PUBLICATION_VISIBLE,
        relations: { photos: true, projet: { etablissement: true } },
        order: { date_publication: 'DESC' },
        take: 6,
      }),
      this.projetRepo.find({
        where: PROJET_VISIBLE,
        relations: this.relationsProjet(),
        order: { created_at: 'DESC' },
        take: 6,
      }),
      this.partenaireRepo.find({
        where: PARTENAIRE_VISIBLE,
        order: { est_strategique: 'DESC', nom: 'ASC' },
        take: 12,
      }),
      this.etablissementRepo.find({ order: { nom: 'ASC' }, take: 12 }),
    ]);

    const compteurs: CompteursPublicsDto = {
      nombre_etablissements,
      nombre_partenaires: partenaires.length,
      nombre_pays_partenaires: new Set(
        partenaires.map((p) => p.pays.trim().toLowerCase()).filter(Boolean),
      ).size,
      nombre_projets_actifs,
      nombre_publications,
      nombre_conventions_actives,
    };

    return {
      compteurs,
      dernieres_publications: publications.map((p) => this.versPublication(p)),
      projets_a_la_une: projets.map((p) => this.versProjet(p)),
      partenaires_a_la_une: partenaires_a_la_une.map((p) =>
        this.versPartenaire(p),
      ),
      etablissements_a_la_une: etablissements.map((e) =>
        this.versEtablissement(e),
      ),
    };
  }

  async listerPublications(
    query: PublicPublicationQueryDto,
  ): Promise<PageServeurPublique<PublicationPubliqueDto>> {
    const { page, limit } = this.pagination(query);
    const recherche = query.recherche?.trim();
    const where: FindOptionsWhere<Publication>[] = recherche
      ? [{ ...PUBLICATION_VISIBLE, titre: ILike(`%${recherche}%`) }]
      : [PUBLICATION_VISIBLE];

    const [publications, total] = await this.publicationRepo.findAndCount({
      where,
      relations: { photos: true, projet: { etablissement: true } },
      order: { date_publication: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return this.paginer(
      publications.map((p) => this.versPublication(p)),
      page,
      limit,
      total,
    );
  }

  async getPublication(id: string): Promise<PublicationPubliqueDto> {
    const publication = await this.publicationRepo.findOne({
      where: { id, ...PUBLICATION_VISIBLE },
      relations: { photos: true, projet: { etablissement: true } },
    });
    if (!publication) {
      throw new NotFoundException('Publication introuvable.');
    }
    return this.versPublication(publication);
  }

  async listerProjets(
    query: PublicProjetQueryDto,
  ): Promise<PageServeurPublique<ProjetPublicDto>> {
    const { page, limit } = this.pagination(query);
    const recherche = query.recherche?.trim();
    const base: FindOptionsWhere<Projet> = {
      ...PROJET_VISIBLE,
      ...(query.etablissement_id
        ? { etablissement_id: query.etablissement_id }
        : {}),
    };
    const where: FindOptionsWhere<Projet>[] = recherche
      ? [
          { ...base, nom: ILike(`%${recherche}%`) },
          { ...base, intitule_officiel: ILike(`%${recherche}%`) },
        ]
      : [base];

    const [projets, total] = await this.projetRepo.findAndCount({
      where,
      relations: this.relationsProjet(),
      order: { nom: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return this.paginer(
      projets.map((p) => this.versProjet(p)),
      page,
      limit,
      total,
    );
  }

  /** Projets soumis et publiés par la Présidence (drapeau publie_le). */
  async listerProjetsPublies(): Promise<ProjetPublicDto[]> {
    const projets = await this.projetRepo.find({
      where: {
        archive: false,
        publie_le: Not(IsNull()),
      },
      relations: this.relationsProjet(),
      order: { publie_le: 'DESC' },
    });
    return projets.map((p) => this.versProjet(p));
  }

  async listerEtablissements(
    query: PublicEtablissementQueryDto,
  ): Promise<PageServeurPublique<EtablissementPublicDto>> {
    const { page, limit } = this.pagination(query);
    const recherche = query.recherche?.trim();
    const where: FindOptionsWhere<Etablissement>[] = recherche
      ? [{ nom: ILike(`%${recherche}%`) }, { sigle: ILike(`%${recherche}%`) }]
      : [{}];

    const [etablissements, total] = await this.etablissementRepo.findAndCount({
      where,
      order: { nom: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return this.paginer(
      etablissements.map((e) => this.versEtablissement(e)),
      page,
      limit,
      total,
    );
  }

  async listerPartenaires(
    query: PublicPartenaireQueryDto,
  ): Promise<PageServeurPublique<PartenairePublicDto>> {
    const { page, limit } = this.pagination(query);
    const recherche = query.recherche?.trim();
    const base: FindOptionsWhere<Partenaire> = {
      ...PARTENAIRE_VISIBLE,
      ...(query.pays ? { pays: ILike(query.pays.trim()) } : {}),
      ...(query.type ? { type: ILike(query.type.trim()) } : {}),
    };
    const where: FindOptionsWhere<Partenaire>[] = recherche
      ? [{ ...base, nom: ILike(`%${recherche}%`) }]
      : [base];

    const [partenaires, total] = await this.partenaireRepo.findAndCount({
      where,
      order: { est_strategique: 'DESC', nom: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return this.paginer(
      partenaires.map((p) => this.versPartenaire(p)),
      page,
      limit,
      total,
    );
  }

  /** Partenariats soumis et publies par la Presidence (etablissements inclus). */
  async listerPartenariatsPublies(): Promise<PartenariatPublicDto[]> {
    return this.chargerPartenariats({});
  }

  /** Appels publiés dont la fiche visée est elle-même publique. */
  async listerAppelsCollaborationPublies(): Promise<
    AppelCollaborationListePubliqueDto[]
  > {
    const appels = await this.appelRepo.find({
      where: { statut: StatutPublication.PUBLIEE },
      order: { date_publication: 'DESC' },
    });
    if (appels.length === 0) return [];

    const [projets, partenariats, partenaires] = await Promise.all([
      this.projetRepo.find({
        where: PROJET_VISIBLE,
        select: { id: true, nom: true },
      }),
      this.partenariatRepo.find({
        where: PARTENARIAT_VISIBLE,
        select: { id: true, intitule: true },
      }),
      this.partenaireRepo.find({
        where: PARTENAIRE_VISIBLE,
        select: { id: true, nom: true },
      }),
    ]);
    const noms: Record<CibleAppelPublique, Map<string, string>> = {
      projet: new Map(projets.map((p) => [p.id, p.nom])),
      partenariat: new Map(partenariats.map((p) => [p.id, p.intitule])),
      partenaire: new Map(partenaires.map((p) => [p.id, p.nom])),
    };

    const resultat: AppelCollaborationListePubliqueDto[] = [];
    for (const appel of appels) {
      const cible = this.cibleDeAppel(appel);
      const cibleNom = cible ? noms[cible.type].get(cible.id) : undefined;
      if (!cible || cibleNom === undefined) continue;
      resultat.push({
        ...this.versAppelPublique(appel),
        cible_type: cible.type,
        cible_id: cible.id,
        cible_nom: cibleNom,
      });
    }
    return resultat;
  }

  /** Page publique d'un appel, avec les détails de la fiche visée. */
  async getAppelCollaborationPublic(
    id: string,
  ): Promise<AppelCollaborationDetailPubliqueDto> {
    const appel = await this.appelRepo.findOneBy({
      id,
      statut: StatutPublication.PUBLIEE,
    });
    const cible = appel ? this.cibleDeAppel(appel) : null;
    if (!appel || !cible) {
      throw new NotFoundException('Appel à collaboration introuvable');
    }

    const detail: AppelCollaborationDetailPubliqueDto = {
      appel: this.versAppelPublique(appel),
      cible_type: cible.type,
      projet: null,
      partenaire: null,
      partenariats: [],
      projets: [],
    };

    if (cible.type === 'projet') {
      const projet = await this.projetRepo.findOne({
        where: { ...PROJET_VISIBLE, id: cible.id },
        relations: { ...this.relationsProjet(), partenariat: true },
      });
      if (!projet) throw new NotFoundException('Projet introuvable');
      detail.projet = this.versProjet(projet);
      if (projet.partenariat?.id) {
        detail.partenariats = await this.chargerPartenariats({
          id: projet.partenariat.id,
        });
      }
    } else if (cible.type === 'partenariat') {
      detail.partenariats = await this.chargerPartenariats({ id: cible.id });
      if (detail.partenariats.length === 0) {
        throw new NotFoundException('Partenariat introuvable');
      }
      detail.projets = await this.chargerProjets({
        partenariat: { id: cible.id },
      });
    } else {
      const partenaire = await this.partenaireRepo.findOne({
        where: { ...PARTENAIRE_VISIBLE, id: cible.id },
      });
      if (!partenaire) throw new NotFoundException('Partenaire introuvable');
      detail.partenaire = this.versPartenaire(partenaire);
      detail.partenariats = await this.chargerPartenariats({
        partenaires: { partenaire: { id: cible.id } },
      });
      detail.projets = await this.chargerProjets({
        partenaires: { partenaire: { id: cible.id } },
      });
    }

    return detail;
  }

  private async chargerPartenariats(
    where: FindOptionsWhere<Partenariat>,
  ): Promise<PartenariatPublicDto[]> {
    const partenariats = await this.partenariatRepo.find({
      where: { ...PARTENARIAT_VISIBLE, ...where },
      relations: {
        etablissements: { etablissement: true },
        partenaires: { partenaire: true },
      },
      order: { publie_le: 'DESC' },
    });
    return partenariats.map((partenariat) => this.versPartenariat(partenariat));
  }

  private async chargerProjets(
    where: FindOptionsWhere<Projet>,
  ): Promise<ProjetPublicDto[]> {
    const projets = await this.projetRepo.find({
      where: { ...PROJET_VISIBLE, ...where },
      relations: this.relationsProjet(),
      order: { created_at: 'DESC' },
    });
    return projets.map((projet) => this.versProjet(projet));
  }

  private versPartenariat(partenariat: Partenariat): PartenariatPublicDto {
    return {
      id: partenariat.id,
      intitule: partenariat.intitule,
      objet: partenariat.objet,
      domaine: partenariat.domaine,
      date_debut: partenariat.date_debut,
      date_fin: partenariat.date_fin,
      etablissements: (partenariat.etablissements ?? []).map((lien) => ({
        id: lien.etablissement.id,
        nom: lien.etablissement.nom,
        sigle: lien.etablissement.sigle,
        logo_url: lien.etablissement.logo_url,
      })),
      partenaires: (partenariat.partenaires ?? [])
        .map((lien) => lien.partenaire)
        .filter((partenaire) => this.partenaireEstVisible(partenaire))
        .map((partenaire) => ({
          id: partenaire.id,
          nom: partenaire.nom,
          logo_url: partenaire.logo_url,
        })),
    };
  }

  private cibleDeAppel(
    appel: AppelCollaboration,
  ): { type: CibleAppelPublique; id: string } | null {
    if (appel.projet_id) return { type: 'projet', id: appel.projet_id };
    if (appel.partenariat_id)
      return { type: 'partenariat', id: appel.partenariat_id };
    if (appel.partenaire_id)
      return { type: 'partenaire', id: appel.partenaire_id };
    return null;
  }

  private versAppelPublique(
    appel: AppelCollaboration,
  ): AppelCollaborationPubliqueDto {
    return {
      id: appel.id,
      titre: appel.titre,
      description: appel.description,
      type_collaboration: appel.type_collaboration,
      date_limite: appel.date_limite,
      contact_nom: appel.contact_nom,
      contact_email: appel.contact_email,
      contact_telephone: appel.contact_telephone,
      date_publication: appel.date_publication,
    };
  }

  private relationsProjet() {
    return {
      etablissement: true,
      publication: true,
      partenaires: { partenaire: true },
    } as const;
  }

  private pagination(query: { page?: number; limit?: number }) {
    return { page: query.page ?? 1, limit: query.limit ?? 20 };
  }

  private paginer<T>(
    data: T[],
    page: number,
    limit: number,
    total: number,
  ): PageServeurPublique<T> {
    return {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  private partenaireEstVisible(
    partenaire: Partenaire | null | undefined,
  ): partenaire is Partenaire {
    return Boolean(
      partenaire &&
      partenaire.visibilite === Visibilite.PUBLIC &&
      partenaire.statut === StatutPartenaire.ACTIF &&
      !partenaire.archive,
    );
  }

  private versPartenaire(p: Partenaire): PartenairePublicDto {
    return {
      id: p.id,
      nom: p.nom,
      type: p.type,
      pays: p.pays,
      description: p.description,
      logo_url: p.logo_url,
      site_web: p.site_web,
      est_strategique: p.est_strategique,
    };
  }

  private versEtablissement(e: Etablissement): EtablissementPublicDto {
    return {
      id: e.id,
      nom: e.nom,
      sigle: e.sigle,
      logo_url: e.logo_url,
      description: e.description,
    };
  }

  // inclurePublication évite la récursion infinie projet ↔ publication.
  private versProjet(
    projet: Projet,
    inclurePublication = true,
  ): ProjetPublicDto {
    const publication =
      inclurePublication &&
      projet.publication?.statut === StatutPublication.PUBLIEE
        ? projet.publication
        : null;
    return {
      id: projet.id,
      nom: projet.nom,
      intitule_officiel: projet.intitule_officiel,
      type: projet.type,
      domaine: projet.domaine,
      statut: projet.statut,
      date_debut: projet.date_debut,
      date_fin_prevue: projet.date_fin_prevue,
      description: publication?.description_publique ?? null,
      publication_id: publication?.id ?? null,
      etablissement: projet.etablissement
        ? {
            id: projet.etablissement.id,
            nom: projet.etablissement.nom,
            sigle: projet.etablissement.sigle,
            logo_url: projet.etablissement.logo_url,
          }
        : null,
      etablissement_nom: projet.etablissement?.nom ?? null,
      etablissement_sigle: projet.etablissement?.sigle ?? null,
      // Seuls les partenaires publics et actifs sont exposés.
      partenaires: (projet.partenaires ?? [])
        .map((pp) => pp.partenaire)
        .filter((partenaire) => this.partenaireEstVisible(partenaire))
        .map((p) => this.versPartenaire(p)),
    };
  }

  private versPublication(p: Publication): PublicationPubliqueDto {
    const photos = [...(p.photos ?? [])].sort((a, b) => a.ordre - b.ordre);
    return {
      id: p.id,
      titre: p.titre,
      description_publique: p.description_publique,
      date_publication: p.date_publication,
      resultats: p.resultats,
      projet_id: p.projet_id,
      projet: this.versProjet(p.projet, false),
      image_couverture_url: p.image_couverture_url,
      photo_url: photos[0]?.url_fichier ?? null,
      photos: photos.map(({ id, url_fichier, legende, ordre }) => ({
        id,
        url_fichier,
        legende,
        ordre,
      })),
    };
  }

  // Methode issue de la branche arena : meme mapping que versPublication,
  // conservee pour les consommateurs existants.
  private mapPublicationPublique(
    publication: Publication,
  ): PublicationPubliqueDto {
    return this.versPublication(publication);
  }
}
