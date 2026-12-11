import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import {
  And,
  DataSource,
  ILike,
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { CreateConventionDto } from './dto/create-convention.dto';
import { UpdateConventionDto } from './dto/update-convention.dto';
import { QueryConventionDto } from './dto/query-convention.dto';
import { ConventionResponseDto } from './dto/convention-response.dto';
import { StatutConvention } from '../common/enums/statut-convention.enum';
import { Convention } from './entities/convention.entity';
import { Partenariat } from '../partenariats/entities/partenariat.entity';
import { HistoriqueService } from '../historique/historique.service';
import type { ContexteUtilisateur } from '../historique/historique.service';
import { ActionHistorique } from '../common/enums/action-historique.enum';
import { calculerNouvelleDateFin } from '../common/utils/renouvellement';
import { Projet } from '../projets/entities/projet.entity';
import { CotutelleThese } from '../cotutelles/entities/cotutelle-these.entity';
import {
  CHARGEMENT_ETABLISSEMENT,
  etablissementDeConvention,
  perimetreConventions,
} from './convention-etablissement';

function dateSignatureAtteinte(
  valeur: string,
  maintenant = new Date(),
): boolean {
  const dateSeule = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valeur);
  const date = dateSeule
    ? new Date(
        Number(dateSeule[1]),
        Number(dateSeule[2]) - 1,
        Number(dateSeule[3]),
      )
    : new Date(valeur);
  if (Number.isNaN(date.getTime())) return false;
  if (
    dateSeule &&
    (date.getFullYear() !== Number(dateSeule[1]) ||
      date.getMonth() !== Number(dateSeule[2]) - 1 ||
      date.getDate() !== Number(dateSeule[3]))
  )
    return false;
  const jourSignature = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
  const jourActuel = new Date(
    maintenant.getFullYear(),
    maintenant.getMonth(),
    maintenant.getDate(),
  );
  return jourSignature <= jourActuel;
}

@Injectable()
export class ConventionsService {
  constructor(
    @InjectRepository(Convention)
    private conventionRepo: Repository<Convention>,
    @InjectRepository(Partenariat)
    private partenariatRepo: Repository<Partenariat>,
    @InjectRepository(Projet)
    private projetRepo: Repository<Projet>,
    @InjectRepository(CotutelleThese)
    private cotutelleRepo: Repository<CotutelleThese>,
    private dataSource: DataSource,
    private historique: HistoriqueService,
  ) {}

  async create(dto: CreateConventionDto): Promise<ConventionResponseDto> {
    if (dto.statut === StatutConvention.SIGNEE && !dto.date_signature?.trim()) {
      throw new BadRequestException(
        'Une convention au statut « Signée » doit avoir une date de signature.',
      );
    }
    if (
      dto.statut === StatutConvention.EN_ATTENTE_SIGNATURE &&
      dto.date_signature &&
      dateSignatureAtteinte(dto.date_signature)
    ) {
      throw new BadRequestException(
        'Une convention dont la date de signature est atteinte ou passée ne peut pas rester « En attente de signature ».',
      );
    }

    const annee = new Date().getFullYear();
    const reference = `CONV-${annee}-${randomUUID().toUpperCase()}`;

    const convention = await this.dataSource.transaction(async (manager) => {
      const conventionRepo = manager.getRepository(Convention);
      const partenariatRepo = manager.getRepository(Partenariat);
      const projetRepo = manager.getRepository(Projet);
      const cotutelleRepo = manager.getRepository(CotutelleThese);

      if (dto.partenariat_id) {
        const partenariat = await partenariatRepo.findOne({
          where: { id: dto.partenariat_id, archive: false },
        });
        if (!partenariat) {
          throw new NotFoundException('Partenariat non trouve');
        }
      }

      if (dto.projet_id) {
        const projet = await projetRepo.findOne({
          where: { id: dto.projet_id, archive: false },
        });
        if (!projet) throw new NotFoundException('Projet non trouve');
      }

      if (dto.cotutelle_id) {
        const cotutelle = await cotutelleRepo.findOne({
          where: { id: dto.cotutelle_id, archive: false },
        });
        if (!cotutelle) {
          throw new NotFoundException('Cotutelle non trouvee');
        }
      }

      const existante = await conventionRepo.findOne({
        where: { reference },
      });
      if (existante) {
        throw new ConflictException(
          `Une convention avec la reference "${reference}" existe deja`,
        );
      }

      const creee = await conventionRepo.save(
        conventionRepo.create({
          reference,
          titre: dto.titre,
          date_signature: dto.date_signature
            ? new Date(dto.date_signature)
            : null,
          date_debut: dto.date_debut ? new Date(dto.date_debut) : null,
          date_fin: dto.date_fin ? new Date(dto.date_fin) : null,
          statut: dto.statut || StatutConvention.BROUILLON,
          description: dto.description ?? null,
          archive: false,
          partenariat_id: dto.partenariat_id || null,
          projet_id: dto.projet_id || null,
        }),
      );

      if (dto.cotutelle_id) {
        await cotutelleRepo.update(dto.cotutelle_id, {
          convention_id: creee.id,
        });
      }

      return creee;
    });

    return this.findOne(convention.id);
  }

  async findAll(query: QueryConventionDto, presidence = false) {
    const {
      page = 1,
      limit = 20,
      reference,
      titre,
      statut,
      partenariat_id,
      projet_id,
      date_fin_from,
      date_fin_to,
      archive,
    } = query;

    const where: any = { archive: archive !== undefined ? archive : false };
    if (reference) where.reference = ILike(`%${reference}%`);
    if (titre) where.titre = ILike(`%${titre}%`);
    if (statut) where.statut = statut;
    if (partenariat_id) where.partenariat_id = partenariat_id;
    if (projet_id) where.projet_id = projet_id;
    if (date_fin_from || date_fin_to) {
      if (date_fin_from && date_fin_to) {
        where.date_fin = And(
          MoreThanOrEqual(new Date(date_fin_from)),
          LessThanOrEqual(new Date(date_fin_to)),
        );
      } else if (date_fin_from) {
        where.date_fin = MoreThanOrEqual(new Date(date_fin_from));
      } else if (date_fin_to) {
        where.date_fin = LessThanOrEqual(new Date(date_fin_to));
      }
    }

    const [data, total] = await this.conventionRepo.findAndCount({
      where: perimetreConventions(where, undefined, presidence),
      relations: CHARGEMENT_ETABLISSEMENT,
      skip: (page - 1) * limit,
      take: limit,
      order: { created_at: 'DESC' },
    });

    return {
      data: data.map((convention) => this.mapToResponse(convention)),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string): Promise<ConventionResponseDto> {
    const convention = await this.conventionRepo.findOne({
      where: { id, archive: false },
      relations: CHARGEMENT_ETABLISSEMENT,
    });
    if (!convention) throw new NotFoundException('Convention non trouvee');
    return this.mapToResponse(convention);
  }

  async update(
    id: string,
    dto: UpdateConventionDto,
  ): Promise<ConventionResponseDto> {
    const conventionActuelle = await this.findOne(id);
    const dateDebut =
      dto.date_debut !== undefined
        ? dto.date_debut
          ? new Date(dto.date_debut)
          : null
        : conventionActuelle.date_debut;
    const dateFin =
      dto.date_fin !== undefined
        ? dto.date_fin
          ? new Date(dto.date_fin)
          : null
        : conventionActuelle.date_fin;
    if (dateDebut && dateFin && dateFin <= dateDebut) {
      throw new BadRequestException(
        'La date de fin doit être postérieure à la date de début.',
      );
    }

    await this.dataSource.transaction(async (manager) => {
      const conventionRepo = manager.getRepository(Convention);
      const partenariatRepo = manager.getRepository(Partenariat);
      const projetRepo = manager.getRepository(Projet);
      const cotutelleRepo = manager.getRepository(CotutelleThese);

      if (dto.partenariat_id) {
        const partenariat = await partenariatRepo.findOne({
          where: { id: dto.partenariat_id, archive: false },
        });
        if (!partenariat) {
          throw new NotFoundException('Partenariat non trouve');
        }
      }

      if (dto.projet_id) {
        const projet = await projetRepo.findOne({
          where: { id: dto.projet_id, archive: false },
        });
        if (!projet) throw new NotFoundException('Projet non trouve');
      }

      const data: Partial<Convention> = {};
      if (dto.titre) data.titre = dto.titre;
      if (dto.date_signature !== undefined) {
        data.date_signature = dto.date_signature
          ? new Date(dto.date_signature)
          : null;
      }
      if (dto.date_debut !== undefined) {
        data.date_debut = dto.date_debut ? new Date(dto.date_debut) : null;
      }
      if (dto.date_fin !== undefined) {
        data.date_fin = dto.date_fin ? new Date(dto.date_fin) : null;
      }
      if (dto.statut) data.statut = dto.statut;
      if (dto.description !== undefined)
        data.description = dto.description ?? null;
      if (dto.partenariat_id !== undefined) {
        data.partenariat_id = dto.partenariat_id || null;
      }
      if (dto.projet_id !== undefined) {
        data.projet_id = dto.projet_id || null;
      }

      if (Object.keys(data).length > 0) {
        await conventionRepo.update(id, data);
      }

      if (dto.cotutelle_id !== undefined) {
        await cotutelleRepo.update(
          { convention_id: id },
          { convention_id: null },
        );

        if (dto.cotutelle_id) {
          const cotutelle = await cotutelleRepo.findOne({
            where: { id: dto.cotutelle_id, archive: false },
          });
          if (!cotutelle) {
            throw new NotFoundException('Cotutelle non trouvee');
          }

          await cotutelleRepo.update(dto.cotutelle_id, {
            convention_id: id,
          });
        }
      }
    });

    return this.findOne(id);
  }

  async archiver(
    id: string,
    utilisateur?: ContexteUtilisateur | null,
  ): Promise<ConventionResponseDto> {
    const convention = await this.findOne(id);
    await this.conventionRepo.update(id, { archive: true });

    await this.historique.enregistrer({
      action: ActionHistorique.ARCHIVAGE,
      entite_type: 'Convention',
      entite_id: id,
      entite_nom: convention.titre,
      utilisateur: utilisateur ?? null,
    });

    const archived = await this.conventionRepo.findOneByOrFail({ id });
    return this.mapToResponse(archived);
  }

  /**
   * Renouvelle la convention pour une année supplémentaire, à partir de sa
   * date de fin. Seules les conventions signées, actives, suspendues ou
   * expirées se renouvellent. Une convention expirée redevient active.
   */
  async renouveler(
    id: string,
    utilisateur?: ContexteUtilisateur | null,
  ): Promise<ConventionResponseDto> {
    const convention = await this.conventionRepo.findOneBy({ id });
    if (!convention) throw new NotFoundException('Convention non trouvée');
    if (convention.archive) {
      throw new ConflictException(
        'Une convention archivée ne peut pas être renouvelée',
      );
    }

    const statutsRenouvelables: StatutConvention[] = [
      StatutConvention.SIGNEE,
      StatutConvention.ACTIVE,
      StatutConvention.SUSPENDUE,
      StatutConvention.EXPIREE,
    ];
    if (!statutsRenouvelables.includes(convention.statut)) {
      throw new ConflictException(
        'Seule une convention signée, active, suspendue ou expirée peut être renouvelée',
      );
    }
    if (!convention.date_fin) {
      throw new BadRequestException(
        'Renseignez une date de fin avant de renouveler la convention',
      );
    }

    const nouvelleDateFin = calculerNouvelleDateFin(
      convention.date_fin,
      new Date(),
    );
    const nouveauStatut =
      convention.statut === StatutConvention.EXPIREE
        ? StatutConvention.ACTIVE
        : convention.statut;

    await this.conventionRepo.update(id, {
      date_fin: nouvelleDateFin,
      statut: nouveauStatut,
      nombre_renouvellements: () => '"nombre_renouvellements" + 1',
    });

    await this.historique.enregistrer({
      action: ActionHistorique.RENOUVELLEMENT,
      entite_type: 'Convention',
      entite_id: id,
      entite_nom: convention.titre,
      details: `Renouvelée jusqu'au ${nouvelleDateFin.toISOString().slice(0, 10)}`,
      utilisateur: utilisateur ?? null,
    });

    return this.findOne(id);
  }

  private mapToResponse(data: Convention): ConventionResponseDto {
    const etablissement = etablissementDeConvention(data);
    return {
      etablissement_nom: etablissement?.nom ?? null,
      etablissement_logo_url: etablissement?.logo_url ?? null,
      id: data.id,
      reference: data.reference,
      titre: data.titre,
      date_signature: data.date_signature,
      date_debut: data.date_debut,
      date_fin: data.date_fin,
      statut: data.statut,
      description: data.description,
      archive: data.archive,
      nombre_renouvellements: data.nombre_renouvellements,
      partenariat_id: data.partenariat_id,
      projet_id: data.projet_id,
      partenariat: data.partenariat
        ? {
            id: data.partenariat.id,
            libelle: data.partenariat.intitule,
            complement: data.partenariat.objet,
          }
        : null,
      projet: data.projet
        ? {
            id: data.projet.id,
            libelle: data.projet.nom,
            complement: data.projet.intitule_officiel,
          }
        : null,
      cotutelle_id: data.cotutelles?.[0]?.id ?? null,
      cotutelle: data.cotutelles?.[0]
        ? {
            id: data.cotutelles[0].id,
            libelle: data.cotutelles[0].nom_doctorant,
            complement: data.cotutelles[0].specialite,
          }
        : null,
      created_at: data.created_at,
      updated_at: data.updated_at,
    };
  }
}
