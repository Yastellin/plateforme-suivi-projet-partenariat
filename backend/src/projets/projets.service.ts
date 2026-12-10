import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { HistoriqueService } from '../historique/historique.service';
import type { ContexteUtilisateur } from '../historique/historique.service';
import { ActionHistorique } from '../common/enums/action-historique.enum';
import {
  DataSource,
  EntityManager,
  FindOptionsWhere,
  ILike,
  In,
  IsNull,
  Not,
  Repository,
} from 'typeorm';
import { CreateProjetDto } from './dto/create-projet.dto';
import { UpdateProjetDto } from './dto/update-projet.dto';
import { QueryProjetDto } from './dto/query-projet.dto';
import { ProjetResponseDto } from './dto/projet-response.dto';
import { StatutProjet } from '../common/enums/statut-projet.enum';
import { TypeNotification } from '../common/enums/type-notification.enum';
import { PrioriteNotification } from '../common/enums/priorite-notification.enum';
import { Projet } from './entities/projet.entity';
import { ProjetPartenaire } from './entities/projet-partenaire.entity';
import { ProjetBeneficiaire } from './entities/projet-beneficiaire.entity';
import { ProjetBailleur } from './entities/projet-bailleur.entity';
import { ProjetSite } from './entities/projet-site.entity';
import { Activite } from './entities/activite.entity';
import { Etablissement } from '../etablissements/entities/etablissement.entity';
import { Partenariat } from '../partenariats/entities/partenariat.entity';
import { Porteur } from '../referentiels/porteurs/entities/porteur.entity';
import { Partenaire } from '../partenaires/entities/partenaire.entity';
import { Beneficiaire } from '../referentiels/beneficiaires/entities/beneficiaire.entity';
import { Bailleur } from '../referentiels/bailleurs/entities/bailleur.entity';
import { Site } from '../referentiels/sites/entities/site.entity';
import { TypePorteur } from '../common/enums/type-porteur.enum';
import { Role } from '../common/enums/role.enum';
import type { PerimetreListeDonnees } from '../common/utils/perimetre-liste';
import { nommerEtablissementSoumission } from '../common/utils/notification-soumission';
import { calculerNouvelleDateFin } from '../common/utils/renouvellement';

@Injectable()
export class ProjetsService {
  constructor(
    @InjectRepository(Projet)
    private projetRepo: Repository<Projet>,
    @InjectRepository(ProjetPartenaire)
    private projetPartenaireRepo: Repository<ProjetPartenaire>,
    @InjectRepository(ProjetBeneficiaire)
    private projetBeneficiaireRepo: Repository<ProjetBeneficiaire>,
    @InjectRepository(ProjetBailleur)
    private projetBailleurRepo: Repository<ProjetBailleur>,
    @InjectRepository(ProjetSite)
    private projetSiteRepo: Repository<ProjetSite>,
    @InjectRepository(Activite)
    private activiteRepo: Repository<Activite>,
    @InjectRepository(Etablissement)
    private etablissementRepo: Repository<Etablissement>,
    @InjectRepository(Partenariat)
    private partenariatRepo: Repository<Partenariat>,
    private dataSource: DataSource,
    private eventEmitter: EventEmitter2,
    private historique: HistoriqueService,
  ) {}

  async create(
    etablissementId: string | null,
    dto: CreateProjetDto,
    utilisateur?: ContexteUtilisateur | null,
  ): Promise<ProjetResponseDto> {
    const projetId = await this.dataSource.transaction(async (manager) => {
      const etablissementRepo = manager.getRepository(Etablissement);
      const partenariatRepo = manager.getRepository(Partenariat);
      const projetRepo = manager.getRepository(Projet);

      // L'etablissement est facultatif (projet transversal ou gere par la
      // Presidence) : on ne verifie son existence que s'il est fourni.
      if (etablissementId) {
        const etablissement = await etablissementRepo.findOneBy({
          id: etablissementId,
        });
        if (!etablissement) {
          throw new NotFoundException('Établissement non trouvé');
        }
      }

      if (dto.partenariat_id) {
        const partenariat = await partenariatRepo.findOneBy({
          id: dto.partenariat_id,
          archive: false,
        });
        if (!partenariat) {
          throw new NotFoundException('Partenariat non trouvé');
        }
      }

      const porteurId = await this.resoudrePorteur(manager, dto);
      if (!porteurId) {
        throw new BadRequestException('Le porteur du projet est obligatoire.');
      }
      await this.verifierReferentiels(manager, dto);

      const projet = projetRepo.create({
        nom: dto.nom,
        intitule_officiel: dto.intitule_officiel ?? null,
        type: dto.type,
        domaine: dto.domaine ?? null,
        budget: dto.budget ?? null,
        date_debut: new Date(dto.date_debut),
        date_fin_prevue: new Date(dto.date_fin_prevue),
        statut:
          utilisateur?.role === Role.ETABLISSEMENT
            ? StatutProjet.BROUILLON
            : dto.statut || StatutProjet.BROUILLON,
        archive: false,
        etablissement_id: etablissementId,
        partenariat_id: dto.partenariat_id ?? null,
        porteur_id: porteurId,
        cree_par_utilisateur_id: utilisateur?.id ?? null,
        cree_par_role: utilisateur?.role ?? null,
      });

      const savedProjet = await projetRepo.save(projet);
      const projetPartenaireRepo = manager.getRepository(ProjetPartenaire);
      const projetBeneficiaireRepo = manager.getRepository(ProjetBeneficiaire);
      const projetBailleurRepo = manager.getRepository(ProjetBailleur);
      const projetSiteRepo = manager.getRepository(ProjetSite);

      if (dto.partenaires_ids) {
        await projetPartenaireRepo.save(
          [...new Set(dto.partenaires_ids)].map((partenaire_id) =>
            projetPartenaireRepo.create({
              projet_id: savedProjet.id,
              partenaire_id,
            }),
          ),
        );
      }
      if (dto.beneficiaires_ids) {
        await projetBeneficiaireRepo.save(
          [...new Set(dto.beneficiaires_ids)].map((beneficiaire_id) =>
            projetBeneficiaireRepo.create({
              projet_id: savedProjet.id,
              beneficiaire_id,
            }),
          ),
        );
      }
      if (dto.bailleurs_ids) {
        await projetBailleurRepo.save(
          [...new Set(dto.bailleurs_ids)].map((bailleur_id) =>
            projetBailleurRepo.create({
              projet_id: savedProjet.id,
              bailleur_id,
            }),
          ),
        );
      }
      if (dto.sites_ids) {
        await projetSiteRepo.save(
          [...new Set(dto.sites_ids)].map((site_id) =>
            projetSiteRepo.create({
              projet_id: savedProjet.id,
              site_id,
            }),
          ),
        );
      }

      return savedProjet.id;
    });

    const projetCree = await this.findOne(projetId, etablissementId);
    await this.historique.enregistrer({
      action: ActionHistorique.CREATION,
      entite_type: 'Projet',
      entite_id: projetId,
      entite_nom: projetCree.nom,
      utilisateur: utilisateur ?? null,
    });
    return projetCree;
  }

  async findAll(query: QueryProjetDto, perimetre: PerimetreListeDonnees = {}) {
    const {
      page = 1,
      limit = 20,
      nom,
      type,
      statut,
      partenariat_id,
      partenaire_id,
      archive,
    } = query;

    const where: FindOptionsWhere<Projet> = {
      archive: archive !== undefined ? archive : false,
    };
    const etablissementFiltre =
      perimetre.etablissementId ?? query.etablissement_id;
    if (etablissementFiltre) where.etablissement_id = etablissementFiltre;
    if (perimetre.origine) where.cree_par_role = perimetre.origine;
    if (perimetre.etatSoumission === 'SOUMISES') {
      where.soumis_le = Not(IsNull());
    } else if (perimetre.etatSoumission === 'NON_SOUMISES') {
      where.soumis_le = IsNull();
    }
    if (nom) where.nom = ILike(`%${nom}%`);
    if (type) where.type = ILike(`%${type}%`);
    if (statut) where.statut = statut;
    if (partenariat_id) where.partenariat_id = partenariat_id;
    if (partenaire_id) {
      where.partenaires = { partenaire_id };
    }

    const [data, total] = await this.projetRepo.findAndCount({
      where,
      relations: {
        etablissement: true,
        partenariat: true,
        porteur: { etablissement: true },
        partenaires: { partenaire: true },
        beneficiaires: { beneficiaire: true },
        bailleurs: { bailleur: true },
        sites: { site: true },
      },
      skip: (page - 1) * limit,
      take: limit,
      order: { created_at: 'DESC' },
    });

    const enriched = data.map((projet) => this.enrichir(projet));

    return {
      data: enriched,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(
    id: string,
    etablissementId?: string | null,
  ): Promise<ProjetResponseDto> {
    const where: FindOptionsWhere<Projet> = { id, archive: false };
    if (etablissementId) where.etablissement_id = etablissementId;

    const projet = await this.projetRepo.findOne({
      where,
      relations: {
        etablissement: true,
        partenariat: true,
        porteur: { etablissement: true },
        partenaires: { partenaire: true },
        beneficiaires: { beneficiaire: true },
        bailleurs: { bailleur: true },
        sites: { site: true },
      },
    });
    if (!projet) {
      throw new NotFoundException('Projet non trouvé');
    }

    return this.enrichir(projet);
  }

  async update(
    id: string,
    dto: UpdateProjetDto,
    role: Role,
    etablissementId?: string,
    utilisateur?: ContexteUtilisateur | null,
  ) {
    if (role === Role.ETABLISSEMENT && !etablissementId) {
      throw new ForbiddenException(
        'Le compte établissement doit être rattaché à un établissement.',
      );
    }

    const projet = await this.findOne(
      id,
      role === Role.ETABLISSEMENT ? etablissementId : undefined,
    );

    if (projet.archive) {
      throw new ForbiddenException(
        'Un projet archivé ne peut pas être modifié.',
      );
    }

    if (role === Role.PRESIDENCE) {
      if (projet.cree_par_role !== Role.PRESIDENCE) {
        throw new ForbiddenException(
          'La Présidence ne peut modifier que les projets qu’elle a créés.',
        );
      }
    } else if (role === Role.ETABLISSEMENT) {
      if (projet.cree_par_role !== Role.ETABLISSEMENT) {
        throw new ForbiddenException(
          'Un établissement ne peut modifier que les projets qu’il a créés.',
        );
      }
      if (
        projet.statut !== StatutProjet.BROUILLON ||
        projet.soumis_le ||
        projet.publie_le
      ) {
        throw new ForbiddenException(
          "Un projet d'établissement n'est plus modifiable après sa soumission.",
        );
      }
    } else {
      throw new ForbiddenException('Ce rôle ne peut pas modifier un projet.');
    }

    const dateDebut = dto.date_debut
      ? new Date(dto.date_debut)
      : projet.date_debut;
    const dateFin = dto.date_fin_prevue
      ? new Date(dto.date_fin_prevue)
      : projet.date_fin_prevue;
    if (dateFin <= dateDebut) {
      throw new BadRequestException(
        'La date de fin prévue doit être postérieure à la date de début.',
      );
    }

    await this.dataSource.transaction(async (manager) => {
      const updateData: Partial<Projet> = {};
      if (dto.nom !== undefined) updateData.nom = dto.nom;
      if (dto.intitule_officiel !== undefined)
        updateData.intitule_officiel = dto.intitule_officiel ?? null;
      if (dto.type !== undefined) updateData.type = dto.type;
      if (dto.domaine !== undefined) updateData.domaine = dto.domaine ?? null;
      if (dto.budget !== undefined) updateData.budget = dto.budget ?? null;
      if (dto.date_debut) updateData.date_debut = dateDebut;
      if (dto.date_fin_prevue) updateData.date_fin_prevue = dateFin;
      if (dto.statut !== undefined && role === Role.PRESIDENCE) {
        updateData.statut = dto.statut;
      }

      if (dto.partenariat_id !== undefined) {
        if (dto.partenariat_id) {
          const existe = await manager.getRepository(Partenariat).existsBy({
            id: dto.partenariat_id,
            archive: false,
          });
          if (!existe) throw new NotFoundException('Partenariat non trouvé');
        }
        updateData.partenariat_id = dto.partenariat_id ?? null;
      }

      if (dto.porteur !== undefined || dto.porteur_id !== undefined) {
        const porteurId = await this.resoudrePorteur(manager, dto);
        if (!porteurId) {
          throw new BadRequestException(
            'Le porteur du projet est obligatoire.',
          );
        }
        updateData.porteur_id = porteurId;
      }

      // Seule la Présidence peut déplacer un projet vers un autre
      // établissement. La valeur null représente un projet transversal.
      if (role === Role.PRESIDENCE && dto.etablissement_id !== undefined) {
        if (dto.etablissement_id) {
          const existe = await manager
            .getRepository(Etablissement)
            .existsBy({ id: dto.etablissement_id });
          if (!existe) throw new NotFoundException('Établissement non trouvé');
        }
        updateData.etablissement_id = dto.etablissement_id ?? null;
      }

      await this.verifierReferentiels(manager, dto);
      await manager.getRepository(Projet).update(id, updateData);
      await this.remplacerReferentiels(manager, id, dto);
    });

    const projetMisAJour = await this.findOne(
      id,
      role === Role.ETABLISSEMENT ? etablissementId : undefined,
    );
    await this.historique.enregistrer({
      action: ActionHistorique.MODIFICATION,
      entite_type: 'Projet',
      entite_id: id,
      entite_nom: projetMisAJour.nom,
      utilisateur: utilisateur ?? null,
    });
    return projetMisAJour;
  }

  async soumettre(
    id: string,
    etablissementId?: string,
    utilisateur?: ContexteUtilisateur | null,
  ): Promise<ProjetResponseDto> {
    const projet = await this.findOne(id, etablissementId);

    if (projet.cree_par_role !== Role.ETABLISSEMENT) {
      throw new ConflictException(
        'Seuls les projets créés par un établissement peuvent être soumis',
      );
    }
    if (projet.statut !== StatutProjet.BROUILLON) {
      throw new ConflictException(
        'Seul un projet en BROUILLON peut être soumis',
      );
    }

    await this.projetRepo.update(id, {
      statut: StatutProjet.EN_ATTENTE,
      soumis_le: new Date(),
    });

    const etablissement = projet.etablissement as Pick<
      Etablissement,
      'nom'
    > | null;
    await this.eventEmitter.emitAsync('projet.soumis', {
      type: TypeNotification.PROJET_SOUMIS,
      priorite: PrioriteNotification.HAUTE,
      titre: `Projet soumis : ${projet.nom}`,
      message: `Le projet « ${projet.nom} » a été soumis par ${nommerEtablissementSoumission(etablissement?.nom)}.`,
      reference_type: 'Projet',
      reference_id: id,
    });

    await this.historique.enregistrer({
      action: ActionHistorique.SOUMISSION,
      entite_type: 'Projet',
      entite_id: id,
      entite_nom: projet.nom,
      utilisateur: utilisateur ?? null,
    });

    return this.findOne(id, etablissementId);
  }

  /** Soumission en masse : chaque identifiant est traite individuellement. */
  async soumettreEnMasse(
    ids: string[],
    etablissementId?: string,
    utilisateur?: ContexteUtilisateur | null,
  ): Promise<{
    total: number;
    reussis: string[];
    echecs: { id: string; erreur: string }[];
  }> {
    if (ids.length === 0) {
      throw new BadRequestException('Aucun projet selectionne');
    }

    const reussis: string[] = [];
    const echecs: { id: string; erreur: string }[] = [];

    for (const id of ids) {
      try {
        await this.soumettre(id, etablissementId, utilisateur);
        reussis.push(id);
      } catch (erreur) {
        echecs.push({
          id,
          erreur: erreur instanceof Error ? erreur.message : String(erreur),
        });
      }
    }

    if (reussis.length === 0 && echecs.length > 0) {
      throw new BadRequestException(
        `Aucun projet n'a pu etre soumis : ${echecs
          .map((e) => e.erreur)
          .join(' ; ')}`,
      );
    }

    return { total: ids.length, reussis, echecs };
  }

  /** La presidence valide et publie un projet soumis. */
  async publier(
    id: string,
    utilisateur?: ContexteUtilisateur | null,
  ): Promise<ProjetResponseDto> {
    const projet = await this.findOne(id);

    const estDonneePresidence = projet.cree_par_role === Role.PRESIDENCE;
    if (!projet.soumis_le && !estDonneePresidence) {
      throw new ConflictException(
        'Seul un projet soumis ou créé par la Présidence peut être publié',
      );
    }
    if (projet.publie_le) {
      throw new ConflictException('Ce projet est déjà publié');
    }

    await this.projetRepo.update(id, {
      publie_le: new Date(),
      statut:
        projet.statut === StatutProjet.BROUILLON ||
        projet.statut === StatutProjet.EN_ATTENTE
          ? StatutProjet.EN_COURS
          : projet.statut,
    });

    this.eventEmitter.emit('projet.publie', {
      type: TypeNotification.PROJET_PUBLIE,
      priorite: PrioriteNotification.MOYENNE,
      titre: `Projet publie : ${projet.nom}`,
      message: `Le projet "${projet.nom}" a ete publie par la presidence.`,
      reference_type: 'Projet',
      reference_id: id,
      etablissement_id: projet.etablissement_id,
    });

    await this.historique.enregistrer({
      action: ActionHistorique.PUBLICATION,
      entite_type: 'Projet',
      entite_id: id,
      entite_nom: projet.nom,
      utilisateur: utilisateur ?? null,
    });

    return this.findOne(id);
  }

  async archiver(
    id: string,
    utilisateur?: ContexteUtilisateur | null,
  ): Promise<ProjetResponseDto> {
    const projet = await this.projetRepo.findOneBy({ id, archive: false });
    if (!projet) throw new NotFoundException('Projet non trouvé');

    // Un projet déjà terminé peut être archivé, même si certaines activités
    // n'ont pas été cochées : seul un projet en cours est bloqué.
    if (projet.statut !== StatutProjet.TERMINE) {
      const activitesNonTerminees = await this.activiteRepo.count({
        where: { projet_id: id, terminee: false },
      });

      if (activitesNonTerminees > 0) {
        throw new ConflictException(
          "Impossible d'archiver un projet avec des activités non terminées",
        );
      }
    }

    await this.projetRepo.update(id, { archive: true });
    projet.archive = true;

    await this.historique.enregistrer({
      action: ActionHistorique.ARCHIVAGE,
      entite_type: 'Projet',
      entite_id: projet.id,
      entite_nom: projet.nom,
      utilisateur: utilisateur ?? null,
    });

    return this.enrichir(projet);
  }

  /**
   * Renouvelle le projet pour une année supplémentaire.
   * Seuls les projets en cours, suspendus ou expirés peuvent être renouvelés :
   * un brouillon, un projet en attente ou un projet archivé ne l'est pas.
   */
  async renouveler(
    id: string,
    utilisateur?: ContexteUtilisateur | null,
  ): Promise<ProjetResponseDto> {
    const projet = await this.projetRepo.findOneBy({ id });
    if (!projet) throw new NotFoundException('Projet non trouvé');
    if (projet.archive) {
      throw new ConflictException('Un projet archivé ne peut pas être renouvelé');
    }

    const statutsRenouvelables: StatutProjet[] = [
      StatutProjet.EN_COURS,
      StatutProjet.SUSPENDU,
      StatutProjet.EXPIRE,
    ];
    if (!statutsRenouvelables.includes(projet.statut)) {
      throw new ConflictException(
        'Seul un projet en cours, suspendu ou expiré peut être renouvelé',
      );
    }

    const maintenant = new Date();
    const nouvelleDateFin = calculerNouvelleDateFin(
      projet.date_fin_prevue,
      maintenant,
    );
    // Un projet expiré repart en cours après renouvellement.
    const nouveauStatut =
      projet.statut === StatutProjet.EXPIRE ? StatutProjet.EN_COURS : projet.statut;

    await this.projetRepo.update(id, {
      date_fin_prevue: nouvelleDateFin,
      statut: nouveauStatut,
      nombre_renouvellements: () => '"nombre_renouvellements" + 1',
    });

    await this.historique.enregistrer({
      action: ActionHistorique.RENOUVELLEMENT,
      entite_type: 'Projet',
      entite_id: id,
      entite_nom: projet.nom,
      details: `Renouvelé jusqu'au ${nouvelleDateFin.toISOString().slice(0, 10)}`,
      utilisateur: utilisateur ?? null,
    });

    return this.findOne(id);
  }

  private async resoudrePorteur(
    manager: EntityManager,
    dto: Pick<CreateProjetDto, 'porteur_id' | 'porteur'>,
  ): Promise<string | null> {
    if (dto.porteur_id && dto.porteur) {
      throw new BadRequestException(
        'Indiquez soit un porteur existant, soit un nouveau porteur, pas les deux.',
      );
    }

    const repo = manager.getRepository(Porteur);
    if (dto.porteur_id) {
      const existe = await repo.existsBy({ id: dto.porteur_id });
      if (!existe) throw new NotFoundException('Porteur non trouvé');
      return dto.porteur_id;
    }
    if (!dto.porteur) return null;

    const commande = dto.porteur;
    if (commande.type_porteur === TypePorteur.ETABLISSEMENT) {
      if (!commande.etablissement_id) {
        throw new BadRequestException('Sélectionnez un établissement porteur');
      }
      const etablissementExiste = await manager
        .getRepository(Etablissement)
        .existsBy({ id: commande.etablissement_id });
      if (!etablissementExiste) {
        throw new NotFoundException('Établissement porteur non trouvé');
      }
      const existant = await repo.findOneBy({
        type_porteur: TypePorteur.ETABLISSEMENT,
        etablissement_id: commande.etablissement_id,
      });
      if (existant) return existant.id;
    } else {
      const nom = commande.nom?.trim();
      if (!nom) throw new BadRequestException('Le nom du porteur est requis');
      const existant = await repo.findOne({
        where: { type_porteur: commande.type_porteur, nom: ILike(nom) },
      });
      if (existant) return existant.id;
    }

    const porteur = repo.create({
      type_porteur: commande.type_porteur,
      nom:
        commande.type_porteur === TypePorteur.ETABLISSEMENT
          ? null
          : commande.nom!.trim(),
      institution_rattachement:
        commande.institution_rattachement?.trim() || null,
      etablissement_id:
        commande.type_porteur === TypePorteur.ETABLISSEMENT
          ? (commande.etablissement_id ?? null)
          : null,
    });
    return (await repo.save(porteur)).id;
  }

  private async verifierReferentiels(
    manager: EntityManager,
    dto: Pick<
      CreateProjetDto,
      'partenaires_ids' | 'beneficiaires_ids' | 'bailleurs_ids' | 'sites_ids'
    >,
  ): Promise<void> {
    const validations: Array<Promise<void>> = [];
    const verifier = <T extends { id: string }>(
      entite: new () => T,
      ids: string[] | undefined,
      libelle: string,
      conditions: Record<string, unknown> = {},
    ) => {
      if (ids === undefined) return;
      const uniques = [...new Set(ids)];
      validations.push(
        manager
          .getRepository(entite)
          .countBy({ id: In(uniques), ...conditions } as never)
          .then((total) => {
            if (total !== uniques.length) {
              throw new BadRequestException(
                `Un ou plusieurs ${libelle} sélectionnés sont introuvables.`,
              );
            }
          }),
      );
    };

    verifier(Partenaire, dto.partenaires_ids, 'partenaires', {
      archive: false,
    });
    verifier(Beneficiaire, dto.beneficiaires_ids, 'bénéficiaires');
    verifier(Bailleur, dto.bailleurs_ids, 'bailleurs');
    verifier(Site, dto.sites_ids, 'sites');
    await Promise.all(validations);
  }

  private async remplacerReferentiels(
    manager: EntityManager,
    projetId: string,
    dto: Pick<
      UpdateProjetDto,
      'partenaires_ids' | 'beneficiaires_ids' | 'bailleurs_ids' | 'sites_ids'
    >,
  ): Promise<void> {
    const remplacer = async <T extends { projet_id: string }>(
      entite: new () => T,
      ids: string[] | undefined,
      cle: keyof T,
    ) => {
      if (ids === undefined) return;
      const repo = manager.getRepository(entite);
      await repo.delete({ projet_id: projetId } as never);
      const uniques = [...new Set(ids)];
      if (uniques.length > 0) {
        const liens = uniques.map((id) =>
          Object.assign(new entite(), { projet_id: projetId, [cle]: id }),
        );
        await repo.save(liens);
      }
    };

    await remplacer(ProjetPartenaire, dto.partenaires_ids, 'partenaire_id');
    await remplacer(
      ProjetBeneficiaire,
      dto.beneficiaires_ids,
      'beneficiaire_id',
    );
    await remplacer(ProjetBailleur, dto.bailleurs_ids, 'bailleur_id');
    await remplacer(ProjetSite, dto.sites_ids, 'site_id');
  }

  private enrichir(projet: Projet): ProjetResponseDto {
    const statutsExclusDuRetard = [
      StatutProjet.BROUILLON,
      StatutProjet.TERMINE,
      StatutProjet.EXPIRE,
    ];
    const enRetard =
      !statutsExclusDuRetard.includes(projet.statut) &&
      projet.date_fin_prevue < new Date();

    return {
      id: projet.id,
      nom: projet.nom,
      intitule_officiel: projet.intitule_officiel,
      type: projet.type,
      domaine: projet.domaine,
      budget: projet.budget ? Number(projet.budget) : null,
      date_debut: projet.date_debut,
      date_fin_prevue: projet.date_fin_prevue,
      statut: projet.statut,
      archive: projet.archive,
      nombre_renouvellements: projet.nombre_renouvellements,
      soumis_le: projet.soumis_le,
      publie_le: projet.publie_le,
      cree_par_role: projet.cree_par_role,
      etablissement_id: projet.etablissement_id,
      partenariat_id: projet.partenariat_id,
      porteur_id: projet.porteur_id,
      etablissement: projet.etablissement ?? null,
      partenariat: projet.partenariat ?? null,
      porteur: projet.porteur ?? null,
      partenaires: projet.partenaires ?? [],
      bailleurs: projet.bailleurs ?? [],
      beneficiaires: projet.beneficiaires ?? [],
      sites: projet.sites ?? [],
      en_retard: enRetard,
      created_at: projet.created_at,
      updated_at: projet.updated_at,
    };
  }
}
