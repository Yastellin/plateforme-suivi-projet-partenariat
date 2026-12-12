// backend/src/documents/documents.service.ts
import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  EntityManager,
  FindOptionsWhere,
  ILike,
  IsNull,
  Not,
  Repository,
} from 'typeorm';
import { basename, extname } from 'path';
import { UploadDocumentDto } from './dto/upload-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';
import { QueryDocumentDto } from './dto/query-document.dto';
import { DocumentResponseDto } from './dto/document-response.dto';
import { STORAGE_PORT } from '../storage/storage.port';
import type { StoragePort } from '../storage/storage.port';
import { Document } from './entities/document.entity';
import { Projet } from '../projets/entities/projet.entity';
import { Convention } from '../conventions/entities/convention.entity';
import { CotutelleThese } from '../cotutelles/entities/cotutelle-these.entity';
import { Partenariat } from '../partenariats/entities/partenariat.entity';
import { Partenaire } from '../partenaires/entities/partenaire.entity';
import { HistoriqueService } from '../historique/historique.service';
import type { ContexteUtilisateur } from '../historique/historique.service';
import { Role } from '../common/enums/role.enum';
import { ActionHistorique } from '../common/enums/action-historique.enum';

type ParentDocument = {
  cle:
    | 'projet_id'
    | 'convention_id'
    | 'cotutelle_id'
    | 'partenariat_id'
    | 'partenaire_id';
  valeur: string;
};

@Injectable()
export class DocumentsService {
  constructor(
    @InjectRepository(Document)
    private documentRepo: Repository<Document>,
    @InjectRepository(Projet)
    private projetRepo: Repository<Projet>,
    @InjectRepository(Convention)
    private conventionRepo: Repository<Convention>,
    @InjectRepository(CotutelleThese)
    private cotutelleRepo: Repository<CotutelleThese>,
    @InjectRepository(Partenariat)
    private partenariatRepo: Repository<Partenariat>,
    @Inject(STORAGE_PORT) private storage: StoragePort,
    private historique: HistoriqueService,
    // Dernier paramètre : les constructions existantes restent valides.
    @InjectRepository(Partenaire)
    private partenaireRepo: Repository<Partenaire>,
  ) {}

  async upload(
    fichier: Express.Multer.File,
    dto: UploadDocumentDto,
    utilisateur: ContexteUtilisateur,
  ): Promise<DocumentResponseDto> {
    if (!fichier) throw new BadRequestException('Aucun fichier fourni');

    const parent = this.extraireParent(dto);
    if (!parent) {
      throw new BadRequestException(
        'Un document doit etre rattache a un projet, une convention, une cotutelle, un partenariat ou un partenaire',
      );
    }

    await this.verifierParent(parent, utilisateur);

    const nomFichier = this.nettoyerNomFichier(
      dto.nom_fichier || fichier.originalname,
    );
    const rattachement = {
      type: dto.type,
      nom_fichier: nomFichier,
      projet_id: parent.cle === 'projet_id' ? parent.valeur : IsNull(),
      convention_id: parent.cle === 'convention_id' ? parent.valeur : IsNull(),
      cotutelle_id: parent.cle === 'cotutelle_id' ? parent.valeur : IsNull(),
      partenariat_id:
        parent.cle === 'partenariat_id' ? parent.valeur : IsNull(),
      partenaire_id: parent.cle === 'partenaire_id' ? parent.valeur : IsNull(),
    };

    // Les documents d'un même type sont indépendants lorsque leur nom diffère.
    // Un nouveau fichier portant le même nom crée une nouvelle version.
    const [derniereVersion, ancienneVersionActive] = await Promise.all([
      this.documentRepo.findOne({
        where: rattachement,
        order: { version: 'DESC' },
      }),
      this.documentRepo.findOne({
        where: { ...rattachement, est_archive: false },
      }),
    ]);
    const nouvelleVersion = (derniereVersion?.version ?? 0) + 1;

    if (ancienneVersionActive) {
      await this.documentRepo.update(ancienneVersionActive.id, {
        est_archive: true,
      });
      await this.historique.enregistrer({
        action: ActionHistorique.ARCHIVAGE,
        entite_type: 'Document',
        entite_id: ancienneVersionActive.id,
        entite_nom: ancienneVersionActive.nom_fichier,
        utilisateur: utilisateur ?? null,
        details: `Remplacé par la version ${nouvelleVersion}`,
      });
    }

    const dossier = `${parent.cle.replace('_id', '')}s/${parent.valeur}`;
    const urlFichier = await this.storage.enregistrer(fichier, dossier);

    const document = this.documentRepo.create({
      nom_fichier: nomFichier,
      url_fichier: urlFichier,
      type: dto.type,
      version: nouvelleVersion,
      est_archive: false,
      projet_id: parent.cle === 'projet_id' ? parent.valeur : null,
      convention_id: parent.cle === 'convention_id' ? parent.valeur : null,
      cotutelle_id: parent.cle === 'cotutelle_id' ? parent.valeur : null,
      partenariat_id: parent.cle === 'partenariat_id' ? parent.valeur : null,
      partenaire_id: parent.cle === 'partenaire_id' ? parent.valeur : null,
    });

    const enregistre = await this.documentRepo.save(document);
    await this.historique.enregistrer({
      action: ActionHistorique.CREATION,
      entite_type: 'Document',
      entite_id: enregistre.id,
      entite_nom: enregistre.nom_fichier,
      utilisateur: utilisateur ?? null,
      details: `Version ${enregistre.version}`,
    });
    return this.mapToResponse(enregistre);
  }

  async findOne(
    id: string,
    inclureArchives = false,
  ): Promise<DocumentResponseDto> {
    const document = await this.documentRepo.findOne({
      where: {
        id,
        ...(inclureArchives ? {} : { est_archive: false }),
      },
    });
    if (!document) throw new NotFoundException('Document non trouve');
    return this.mapToResponse(document);
  }

  async telecharger(
    id: string,
    inclureArchives = false,
  ): Promise<{ chemin: string; nom: string }> {
    const document = await this.findOne(id, inclureArchives);
    const chemin = `${process.cwd()}${document.url_fichier}`;
    return { chemin, nom: document.nom_fichier };
  }

  /** Liste paginee, filtrable par parent, type ou nom de fichier. */
  async findAll(query: QueryDocumentDto) {
    const {
      page = 1,
      limit = 20,
      projet_id,
      convention_id,
      cotutelle_id,
      partenariat_id,
      partenaire_id,
      type,
      nom,
    } = query;

    // La liste courante ne mélange pas les archives et les versions remplacées ;
    // celles-ci restent accessibles par l'historique et le module Archives.
    const where: FindOptionsWhere<Document> = { est_archive: false };
    if (projet_id) where.projet_id = projet_id;
    if (convention_id) where.convention_id = convention_id;
    if (cotutelle_id) where.cotutelle_id = cotutelle_id;
    if (partenariat_id) where.partenariat_id = partenariat_id;
    if (partenaire_id) where.partenaire_id = partenaire_id;
    if (type) where.type = type;
    if (nom) where.nom_fichier = ILike(`%${nom}%`);

    const [data, total] = await this.documentRepo.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { created_at: 'DESC' },
    });

    return {
      data: data.map((document) => this.mapToResponse(document)),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findVersions(id: string): Promise<DocumentResponseDto[]> {
    const document = await this.findOne(id);

    const versions = await this.documentRepo.find({
      where: {
        type: document.type,
        nom_fichier: document.nom_fichier,
        projet_id: document.projet_id ?? IsNull(),
        convention_id: document.convention_id ?? IsNull(),
        cotutelle_id: document.cotutelle_id ?? IsNull(),
        partenariat_id: document.partenariat_id ?? IsNull(),
        partenaire_id: document.partenaire_id ?? IsNull(),
      },
      order: { version: 'DESC' },
    });

    return versions.map((version) => this.mapToResponse(version));
  }

  async remove(
    id: string,
    utilisateur: ContexteUtilisateur,
  ): Promise<{ message: string }> {
    const document = await this.findOne(id);
    if (document.est_archive) {
      throw new BadRequestException('Ce document est déjà archivé');
    }

    await this.verifierGestionDocument(document, utilisateur);

    // L'archivage logique conserve le fichier, son nom et toutes ses versions.
    await this.documentRepo.update(id, { est_archive: true });
    await this.historique.enregistrer({
      action: ActionHistorique.ARCHIVAGE,
      entite_type: 'Document',
      entite_id: id,
      entite_nom: document.nom_fichier,
      utilisateur: utilisateur ?? null,
    });

    return { message: 'Document archive' };
  }

  /** Supprime uniquement la version active choisie, sans toucher aux autres versions. */
  async supprimerDefinitivement(
    id: string,
    utilisateur: ContexteUtilisateur,
  ): Promise<{ id: string; supprime: boolean }> {
    if (utilisateur?.role !== Role.PRESIDENCE) {
      throw new ForbiddenException('Suppression réservée à la Présidence');
    }
    return this.documentRepo.manager.transaction(async (manager) => {
      const repo = manager.getRepository(Document);
      // Sérialise deux suppressions concurrentes de la même version.
      const document = await repo.findOne({
        where: { id, est_archive: false },
        lock: { mode: 'pessimistic_write' },
      });
      if (!document) throw new NotFoundException('Document non trouve');
      const parent = this.extraireParent(document);
      if (
        !parent ||
        ![
          'projet_id',
          'partenariat_id',
          'convention_id',
          'partenaire_id',
        ].includes(parent.cle)
      ) {
        throw new BadRequestException(
          'Suppression disponible pour les documents des projets, partenariats, conventions et partenaires uniquement',
        );
      }
      await this.verifierGestionDocument(document, utilisateur, manager);
      if (
        await repo.exists({
          where: { url_fichier: document.url_fichier, id: Not(id) },
        })
      ) {
        throw new ConflictException(
          'Ce fichier est partagé par plusieurs documents et ne peut pas être supprimé',
        );
      }
      await repo.delete(id);
      await this.historique.enregistrer(
        {
          action: ActionHistorique.SUPPRESSION,
          entite_type: 'Document',
          entite_id: id,
          entite_nom: document.nom_fichier,
          utilisateur,
          details: `Suppression définitive de la version ${document.version} (${parent.cle} : ${parent.valeur}). Les autres versions sont conservées.`,
        },
        manager,
      );
      // En dernier : une erreur de stockage annule la suppression en base et son audit.
      // Le stockage fichier et PostgreSQL ne forment pas une transaction distribuée.
      await this.storage.supprimer(document.url_fichier);
      return { id, supprime: true };
    });
  }

  /**
   * Modifie le nom et/ou le type d'un document actif.
   * Le fichier n'est pas modifié : un nouvel upload crée une nouvelle version.
   */
  async modifierMetadonnees(
    id: string,
    dto: UpdateDocumentDto,
    utilisateur: ContexteUtilisateur,
  ): Promise<DocumentResponseDto> {
    const document = await this.documentRepo.findOne({
      where: { id, est_archive: false },
    });
    if (!document) throw new NotFoundException('Document non trouve');

    // Vérifier même une requête sans changement : aucun endpoint de mutation
    // ne doit accepter une donnée en lecture seule.
    await this.verifierGestionDocument(document, utilisateur);

    const nouveauNom =
      dto.nom_fichier !== undefined
        ? this.nettoyerNomFichier(dto.nom_fichier)
        : document.nom_fichier;
    const nouveauType = dto.type ?? document.type;

    if (nouveauNom === document.nom_fichier && nouveauType === document.type) {
      return this.mapToResponse(document);
    }

    // Même rattachement (parent unique) : on évite deux documents actifs homonymes.
    const rattachement: FindOptionsWhere<Document> = {
      projet_id: document.projet_id ?? IsNull(),
      convention_id: document.convention_id ?? IsNull(),
      cotutelle_id: document.cotutelle_id ?? IsNull(),
      partenariat_id: document.partenariat_id ?? IsNull(),
      partenaire_id: document.partenaire_id ?? IsNull(),
    };
    const doublon = await this.documentRepo.findOne({
      where: {
        ...rattachement,
        type: nouveauType,
        nom_fichier: nouveauNom,
        est_archive: false,
        id: Not(id),
      },
    });
    if (doublon) {
      throw new ConflictException(
        'Un document actif portant ce nom et ce type existe déjà pour ce rattachement',
      );
    }

    await this.documentRepo.update(id, {
      nom_fichier: nouveauNom,
      type: nouveauType,
    });
    const changements: string[] = [];
    if (nouveauNom !== document.nom_fichier)
      changements.push(`nom : ${document.nom_fichier} → ${nouveauNom}`);
    if (nouveauType !== document.type)
      changements.push(`type : ${document.type} → ${nouveauType}`);
    await this.historique.enregistrer({
      action: ActionHistorique.MODIFICATION,
      entite_type: 'Document',
      entite_id: id,
      entite_nom: nouveauNom,
      utilisateur: utilisateur ?? null,
      details: changements.join(' ; '),
    });

    return this.findOne(id);
  }

  /** Contrôle partagé avec la restauration d'archives, qui peut remplacer une
   * version active. Toujours vérifier avant de modifier une version ou un fichier.
   */
  async verifierGestionDocument(
    document: Partial<Record<ParentDocument['cle'], string | null>>,
    utilisateur: ContexteUtilisateur | undefined,
    manager?: EntityManager,
  ): Promise<void> {
    await this.verifierParent(
      this.extraireParent(document),
      utilisateur,
      manager,
    );
  }

  private extraireParent(
    dto: Partial<Record<ParentDocument['cle'], string | null>>,
  ): ParentDocument | null {
    const candidats: ParentDocument[] = [
      { cle: 'projet_id' as const, valeur: dto.projet_id ?? '' },
      { cle: 'convention_id' as const, valeur: dto.convention_id ?? '' },
      { cle: 'cotutelle_id' as const, valeur: dto.cotutelle_id ?? '' },
      { cle: 'partenariat_id' as const, valeur: dto.partenariat_id ?? '' },
      { cle: 'partenaire_id' as const, valeur: dto.partenaire_id ?? '' },
    ].filter((candidat) => Boolean(candidat.valeur));

    if (candidats.length === 0) return null;
    if (candidats.length > 1) {
      throw new BadRequestException(
        'Un document ne peut etre rattache qu a une seule entite a la fois',
      );
    }
    return candidats[0];
  }

  private async verifierParent(
    parent: ParentDocument | null,
    utilisateur: ContexteUtilisateur | undefined,
    manager?: EntityManager,
  ): Promise<void> {
    // Le contrôleur fournit l'acteur issu du JWT, jamais un rôle fourni dans
    // le body. Garder aussi le contrôle de rôle au niveau service (défense en profondeur).
    if (utilisateur?.role !== Role.PRESIDENCE) {
      throw new ForbiddenException(
        'Gestion documentaire réservée à la Présidence',
      );
    }
    if (!parent) {
      throw new BadRequestException('Document sans entité parente');
    }
    let existant:
      Projet | Convention | CotutelleThese | Partenariat | Partenaire | null;
    let intituleManquant = 'Entite liee non trouvee';

    switch (parent.cle) {
      case 'projet_id':
        existant = await (
          manager?.getRepository(Projet) ?? this.projetRepo
        ).findOne({
          where: { id: parent.valeur, archive: false },
        });
        intituleManquant = 'Projet non trouve';
        break;
      case 'convention_id':
        existant = await (
          manager?.getRepository(Convention) ?? this.conventionRepo
        ).findOne({
          where: { id: parent.valeur, archive: false },
        });
        intituleManquant = 'Convention non trouvee';
        break;
      case 'cotutelle_id':
        existant = await (
          manager?.getRepository(CotutelleThese) ?? this.cotutelleRepo
        ).findOne({
          where: { id: parent.valeur, archive: false },
        });
        intituleManquant = 'Cotutelle non trouvee';
        break;
      case 'partenariat_id':
        existant = await (
          manager?.getRepository(Partenariat) ?? this.partenariatRepo
        ).findOne({
          where: { id: parent.valeur, archive: false },
        });
        intituleManquant = 'Partenariat non trouve';
        break;
      case 'partenaire_id':
        existant = await (
          manager?.getRepository(Partenaire) ?? this.partenaireRepo
        ).findOne({
          where: { id: parent.valeur, archive: false },
        });
        intituleManquant = 'Partenaire non trouve';
        break;
    }

    if (!existant) {
      throw new NotFoundException(intituleManquant);
    }

    // L'origine, et non le rattachement à un établissement, définit la propriété.
    // Les conventions et cotutelles n'ont pas de cree_par_role : leur création
    // est réservée à la Présidence dans leurs contrôleurs ; ne pas leur inventer
    // un propriétaire à partir des projets/établissements liés.
    const porteUneOrigine = [
      'projet_id',
      'partenariat_id',
      'partenaire_id',
    ].includes(parent.cle);
    const origine = 'cree_par_role' in existant ? existant.cree_par_role : null;
    if (porteUneOrigine && origine !== Role.PRESIDENCE) {
      // Refus par défaut, y compris une origine historique inconnue (null).
      throw new ForbiddenException(
        'Action non autorisée : donnée en lecture seule',
      );
    }
  }

  /**
   * Conserve le nom et l'extension fournis tout en empêchant qu'un chemin ou
   * des caractères de contrôle n'atteignent l'en-tête Content-Disposition.
   */
  private nettoyerNomFichier(valeur: string): string {
    const nom = [...basename(valeur.replace(/\\/g, '/'))]
      .filter((caractere) => {
        const code = caractere.codePointAt(0) ?? 0;
        return code >= 32 && code !== 127;
      })
      .join('')
      .trim();
    if (!nom) return 'document';

    const extensionComplete = extname(nom);
    const extension = extensionComplete.slice(0, 32);
    const racine = basename(nom, extensionComplete).trim() || 'document';
    return `${racine.slice(0, 255 - extension.length)}${extension}`;
  }

  private mapToResponse(document: Document): DocumentResponseDto {
    return {
      id: document.id,
      nom_fichier: document.nom_fichier,
      url_fichier: document.url_fichier,
      type: document.type,
      version: document.version,
      est_archive: document.est_archive,
      projet_id: document.projet_id,
      convention_id: document.convention_id,
      cotutelle_id: document.cotutelle_id,
      partenariat_id: document.partenariat_id,
      partenaire_id: document.partenaire_id,
      created_at: document.created_at,
      updated_at: document.updated_at,
    };
  }
}
