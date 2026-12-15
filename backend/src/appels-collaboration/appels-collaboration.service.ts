import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AppelCollaboration } from './entities/appel-collaboration.entity';
import {
  CreateAppelCollaborationDto,
  QueryAppelCollaborationDto,
  UpdateAppelCollaborationDto,
} from './dto/appel-collaboration.dto';
import { StatutPublication } from '../common/enums/statut-publication.enum';
import { ActionHistorique } from '../common/enums/action-historique.enum';
import { HistoriqueService } from '../historique/historique.service';
import type { ContexteUtilisateur } from '../historique/historique.service';
import { Projet } from '../projets/entities/projet.entity';
import { Partenariat } from '../partenariats/entities/partenariat.entity';
import { Partenaire } from '../partenaires/entities/partenaire.entity';

type Colonne = 'projet_id' | 'partenariat_id' | 'partenaire_id';

const ENTITE_CIBLE: Record<
  Colonne,
  { entite: new () => unknown; nom: string }
> = {
  projet_id: { entite: Projet, nom: 'Projet' },
  partenariat_id: { entite: Partenariat, nom: 'Partenariat' },
  partenaire_id: { entite: Partenaire, nom: 'Partenaire' },
};

@Injectable()
export class AppelsCollaborationService {
  constructor(
    @InjectRepository(AppelCollaboration)
    private appelRepo: Repository<AppelCollaboration>,
    private dataSource: DataSource,
    private historique: HistoriqueService,
  ) {}

  /** Liste interne : tous les appels (brouillons et publiés) d'une fiche. */
  async lister(query: QueryAppelCollaborationDto) {
    const colonne = this.colonneCible(query);
    return this.appelRepo.find({
      where: { [colonne]: query[colonne] },
      order: { created_at: 'DESC' },
    });
  }

  async creer(
    dto: CreateAppelCollaborationDto,
    utilisateur: ContexteUtilisateur,
  ) {
    const colonne = this.colonneCible(dto);
    await this.verifierCibleActive(colonne, dto[colonne] as string);

    const appel = await this.appelRepo.save(
      this.appelRepo.create({
        titre: dto.titre,
        description: dto.description,
        type_collaboration: dto.type_collaboration,
        date_limite: dto.date_limite ? new Date(dto.date_limite) : null,
        contact_nom: dto.contact_nom,
        contact_email: dto.contact_email,
        contact_telephone: dto.contact_telephone ?? null,
        statut: StatutPublication.BROUILLON,
        date_publication: null,
        projet_id: dto.projet_id ?? null,
        partenariat_id: dto.partenariat_id ?? null,
        partenaire_id: dto.partenaire_id ?? null,
        cree_par_utilisateur_id: utilisateur.id,
      }),
    );
    await this.journaliser(
      ActionHistorique.CREATION,
      appel,
      utilisateur,
      'Appel à collaboration créé (brouillon)',
    );
    return appel;
  }

  /** Modification possible à tout moment, y compris pour un appel publié. */
  async modifier(
    id: string,
    dto: UpdateAppelCollaborationDto,
    utilisateur: ContexteUtilisateur,
  ) {
    await this.trouver(id);

    const valeurs: Partial<AppelCollaboration> = {};
    if (dto.titre !== undefined) valeurs.titre = dto.titre;
    if (dto.description !== undefined) valeurs.description = dto.description;
    if (dto.type_collaboration !== undefined)
      valeurs.type_collaboration = dto.type_collaboration;
    if (dto.date_limite !== undefined)
      valeurs.date_limite = dto.date_limite ? new Date(dto.date_limite) : null;
    if (dto.contact_nom !== undefined) valeurs.contact_nom = dto.contact_nom;
    if (dto.contact_email !== undefined)
      valeurs.contact_email = dto.contact_email;
    if (dto.contact_telephone !== undefined)
      valeurs.contact_telephone = dto.contact_telephone || null;

    await this.appelRepo.update(id, valeurs);
    const maj = await this.trouver(id);
    await this.journaliser(
      ActionHistorique.MODIFICATION,
      maj,
      utilisateur,
      'Appel à collaboration modifié',
    );
    return maj;
  }

  async publier(id: string, utilisateur: ContexteUtilisateur) {
    const appel = await this.trouver(id);
    if (appel.statut === StatutPublication.PUBLIEE) {
      throw new ConflictException('Cet appel est déjà publié');
    }
    await this.verifierCibleActive(
      this.colonneDe(appel),
      this.valeurCible(appel),
    );

    const maintenant = new Date();
    await this.appelRepo.update(id, {
      statut: StatutPublication.PUBLIEE,
      date_publication: maintenant,
    });
    const maj = await this.trouver(id);
    await this.journaliser(
      ActionHistorique.PUBLICATION,
      maj,
      utilisateur,
      'Appel à collaboration publié',
    );
    return maj;
  }

  async depublier(id: string, utilisateur: ContexteUtilisateur) {
    const appel = await this.trouver(id);
    if (appel.statut !== StatutPublication.PUBLIEE) {
      throw new ConflictException("Cet appel n'est pas publié");
    }
    await this.appelRepo.update(id, {
      statut: StatutPublication.BROUILLON,
      date_publication: null,
    });
    const maj = await this.trouver(id);
    await this.journaliser(
      ActionHistorique.MODIFICATION,
      maj,
      utilisateur,
      'Appel à collaboration dépublié (brouillon)',
    );
    return maj;
  }

  /** Suppression possible à tout moment, y compris pour un appel publié. */
  async supprimer(id: string, utilisateur: ContexteUtilisateur) {
    const appel = await this.trouver(id);
    await this.appelRepo.delete(id);
    await this.journaliser(
      ActionHistorique.SUPPRESSION,
      appel,
      utilisateur,
      'Appel à collaboration supprimé',
    );
    return { message: 'Appel à collaboration supprimé' };
  }

  /** Appel tel qu'enregistré (utilisé par l'espace public et les réponses de contact). */
  async trouver(id: string): Promise<AppelCollaboration> {
    const appel = await this.appelRepo.findOneBy({ id });
    if (!appel) throw new NotFoundException('Appel à collaboration non trouvé');
    return appel;
  }

  /** Exactement une cible doit être renseignée. */
  private colonneCible(
    source: Partial<Record<Colonne, string | undefined>>,
  ): Colonne {
    const presentes = (Object.keys(ENTITE_CIBLE) as Colonne[]).filter(
      (c) => source[c],
    );
    if (presentes.length !== 1) {
      throw new BadRequestException(
        'Indiquez exactement un rattachement : projet, partenariat ou partenaire',
      );
    }
    return presentes[0];
  }

  private colonneDe(appel: AppelCollaboration): Colonne {
    return this.colonneCible({
      projet_id: appel.projet_id ?? undefined,
      partenariat_id: appel.partenariat_id ?? undefined,
      partenaire_id: appel.partenaire_id ?? undefined,
    });
  }

  private valeurCible(appel: AppelCollaboration): string {
    return (appel.projet_id ??
      appel.partenariat_id ??
      appel.partenaire_id) as string;
  }

  /** La fiche cible doit exister et ne pas être archivée. */
  private async verifierCibleActive(colonne: Colonne, id: string) {
    const { entite, nom } = ENTITE_CIBLE[colonne];
    const existe = await this.dataSource
      .getRepository(entite)
      .createQueryBuilder('cible')
      .where('cible.id = :id', { id })
      .andWhere('cible.archive = false')
      .getCount();
    if (!existe) throw new NotFoundException(`${nom} non trouvé`);
  }

  private async journaliser(
    action: ActionHistorique,
    appel: AppelCollaboration,
    utilisateur: ContexteUtilisateur,
    details: string,
  ) {
    await this.historique.enregistrer({
      action,
      entite_type: 'AppelCollaboration',
      entite_id: appel.id,
      entite_nom: appel.titre,
      utilisateur: {
        id: utilisateur.id,
        email: utilisateur.email,
        role: utilisateur.role,
      },
      details,
    });
  }
}
