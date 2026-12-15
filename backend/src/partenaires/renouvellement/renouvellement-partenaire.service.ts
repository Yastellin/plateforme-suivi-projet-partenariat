import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { DataSource, In } from 'typeorm';
import { PartenairesService } from '../partenaires.service';
import { RenouvelerPartenaireDto } from './dto/renouveler-partenaire.dto';
import { HistoriqueService } from '../../historique/historique.service';
import type { ContexteUtilisateur } from '../../historique/historique.service';
import { ActionHistorique } from '../../common/enums/action-historique.enum';
import { Role } from '../../common/enums/role.enum';
import { StatutProjet } from '../../common/enums/statut-projet.enum';
import { StatutPartenariat } from '../../common/enums/statut-partenariat.enum';
import { Projet } from '../../projets/entities/projet.entity';
import { ProjetPartenaire } from '../../projets/entities/projet-partenaire.entity';
import { Partenariat } from '../../partenariats/entities/partenariat.entity';
import { PartenariatPartenaire } from '../../partenariats/entities/partenariat-partenaire.entity';

const STATUTS_PROJET_RENOUVELABLES: StatutProjet[] = [
  StatutProjet.EN_COURS,
  StatutProjet.SUSPENDU,
  StatutProjet.EXPIRE,
];
const STATUTS_PARTENARIAT_RENOUVELABLES: StatutPartenariat[] = [
  StatutPartenariat.EN_COURS,
  StatutPartenariat.SUSPENDU,
];

export interface UtilisateurRenouvellement extends ContexteUtilisateur {
  etablissement_id?: string | null;
}

export interface ElementRenouvelable {
  type: 'PROJET' | 'PARTENARIAT';
  id: string;
  libelle: string;
  statut: string;
  date_fin: string | null;
  peut_renouveler: boolean;
  raison: string | null;
  /** Valeurs actuelles, pré-remplies dans le formulaire. */
  valeurs: Record<string, string | number | null>;
}

export interface ReponseRenouvellement {
  projets: ElementRenouvelable[];
  partenariats: ElementRenouvelable[];
}

@Injectable()
export class RenouvellementPartenaireService {
  constructor(
    private dataSource: DataSource,
    private partenairesService: PartenairesService,
    private historique: HistoriqueService,
  ) {}

  /** Projets et partenariats non archivés rattachés au partenaire, avec leur éligibilité. */
  async lister(
    partenaireId: string,
    utilisateur: UtilisateurRenouvellement,
  ): Promise<ReponseRenouvellement> {
    await this.verifierAcces(partenaireId, utilisateur);
    const { projets, partenariats } = await this.chargerLies(partenaireId);

    return {
      projets: projets.map((p) => this.decrireProjet(p, utilisateur)),
      partenariats: partenariats.map((p) =>
        this.decrirePartenariat(p, utilisateur),
      ),
    };
  }

  /**
   * Renouvelle les éléments sélectionnés. Tout est validé avant écriture :
   * si un élément est refusé, aucun n'est modifié.
   */
  async renouveler(
    partenaireId: string,
    dto: RenouvelerPartenaireDto,
    utilisateur: UtilisateurRenouvellement,
  ): Promise<ReponseRenouvellement> {
    await this.verifierAcces(partenaireId, utilisateur);

    const projetsDemandes = dto.projets ?? [];
    const partenariatsDemandes = dto.partenariats ?? [];
    if (projetsDemandes.length + partenariatsDemandes.length === 0) {
      throw new BadRequestException(
        'Sélectionnez au moins un projet ou un partenariat à renouveler',
      );
    }

    const { projets, partenariats } = await this.chargerLies(partenaireId);
    const maintenant = new Date();
    const misesAJour: Array<{
      type: 'PROJET' | 'PARTENARIAT';
      entite: Projet | Partenariat;
      valeurs: Record<string, unknown>;
      dateFin: Date;
    }> = [];

    const idsVus = new Set<string>();
    for (const demande of projetsDemandes) {
      verifierUnique(demande.id, idsVus);
      const projet = projets.find((p) => p.id === demande.id);
      if (!projet) {
        throw new BadRequestException(
          `Le projet ${demande.id} n'est pas rattaché à ce partenaire`,
        );
      }
      const eligibilite = this.evaluerProjet(projet, utilisateur);
      if (!eligibilite.peut) {
        throw new ConflictException(`${projet.nom} : ${eligibilite.raison}`);
      }
      const dateFin = lireDate(demande.date_fin_prevue, projet.nom);
      verifierDateApres(
        dateFin,
        projet.date_fin_prevue,
        projet.nom,
        maintenant,
      );

      const valeurs: Record<string, unknown> = {
        date_fin_prevue: dateFin,
        statut:
          projet.statut === StatutProjet.EXPIRE
            ? StatutProjet.EN_COURS
            : projet.statut,
        nombre_renouvellements: () => '"nombre_renouvellements" + 1',
      };
      if (demande.nom !== undefined) valeurs.nom = demande.nom;
      if (demande.intitule_officiel !== undefined)
        valeurs.intitule_officiel = demande.intitule_officiel;
      if (demande.budget !== undefined) valeurs.budget = demande.budget;

      misesAJour.push({ type: 'PROJET', entite: projet, valeurs, dateFin });
    }

    for (const demande of partenariatsDemandes) {
      verifierUnique(demande.id, idsVus);
      const partenariat = partenariats.find((p) => p.id === demande.id);
      if (!partenariat) {
        throw new BadRequestException(
          `Le partenariat ${demande.id} n'est pas rattaché à ce partenaire`,
        );
      }
      const eligibilite = this.evaluerPartenariat(partenariat, utilisateur);
      if (!eligibilite.peut) {
        throw new ConflictException(
          `${partenariat.intitule} : ${eligibilite.raison}`,
        );
      }
      const dateFin = lireDate(demande.date_fin, partenariat.intitule);
      verifierDateApres(
        dateFin,
        partenariat.date_fin as Date,
        partenariat.intitule,
        maintenant,
      );

      const valeurs: Record<string, unknown> = {
        date_fin: dateFin,
        nombre_renouvellements: () => '"nombre_renouvellements" + 1',
      };
      if (demande.intitule !== undefined) valeurs.intitule = demande.intitule;
      if (demande.objet !== undefined) valeurs.objet = demande.objet;
      if (demande.actions_prevues !== undefined)
        valeurs.actions_prevues = demande.actions_prevues;
      if (demande.perspectives_recommandations !== undefined)
        valeurs.perspectives_recommandations =
          demande.perspectives_recommandations;

      misesAJour.push({
        type: 'PARTENARIAT',
        entite: partenariat,
        valeurs,
        dateFin,
      });
    }

    await this.dataSource.transaction(async (manager) => {
      for (const m of misesAJour) {
        const entite = m.type === 'PROJET' ? Projet : Partenariat;
        await manager.update(entite, m.entite.id, m.valeurs);
      }
    });

    for (const m of misesAJour) {
      await this.historique.enregistrer({
        action: ActionHistorique.RENOUVELLEMENT,
        entite_type: m.type === 'PROJET' ? 'Projet' : 'Partenariat',
        entite_id: m.entite.id,
        entite_nom:
          m.type === 'PROJET'
            ? (m.entite as Projet).nom
            : (m.entite as Partenariat).intitule,
        details: `Renouvelé jusqu'au ${m.dateFin.toISOString().slice(0, 10)} (depuis la fiche partenaire)`,
        utilisateur: {
          id: utilisateur.id,
          email: utilisateur.email,
          role: utilisateur.role,
        },
      });
    }

    return this.lister(partenaireId, utilisateur);
  }

  private async verifierAcces(
    partenaireId: string,
    utilisateur: UtilisateurRenouvellement,
  ) {
    // Lève NotFound si le partenaire n'est pas visible pour cet utilisateur.
    const etablissementId =
      utilisateur.role === Role.ETABLISSEMENT
        ? utilisateur.etablissement_id
        : undefined;
    await this.partenairesService.findOne(partenaireId, etablissementId);
  }

  private async chargerLies(partenaireId: string) {
    const [liensProjets, liensPartenariats] = await Promise.all([
      this.dataSource
        .getRepository(ProjetPartenaire)
        .find({ where: { partenaire_id: partenaireId } }),
      this.dataSource
        .getRepository(PartenariatPartenaire)
        .find({ where: { partenaire_id: partenaireId } }),
    ]);

    const [projets, partenariats] = await Promise.all([
      liensProjets.length
        ? this.dataSource.getRepository(Projet).find({
            where: {
              id: In(liensProjets.map((l) => l.projet_id)),
              archive: false,
            },
          })
        : Promise.resolve([] as Projet[]),
      liensPartenariats.length
        ? this.dataSource.getRepository(Partenariat).find({
            where: {
              id: In(liensPartenariats.map((l) => l.partenariat_id)),
              archive: false,
            },
          })
        : Promise.resolve([] as Partenariat[]),
    ]);

    return { projets, partenariats };
  }

  private evaluerProjet(p: Projet, utilisateur: UtilisateurRenouvellement) {
    // Un partenaire Présidence peut être lié à des données établissement :
    // contrôler aussi chaque élément, pas seulement le parent de la route.
    if (
      utilisateur.role === Role.PRESIDENCE &&
      p.cree_par_role !== Role.PRESIDENCE
    ) {
      return { peut: false, raison: 'donnée appartenant à un établissement' };
    }

    if (!STATUTS_PROJET_RENOUVELABLES.includes(p.statut)) {
      return { peut: false, raison: `statut « ${p.statut} » non renouvelable` };
    }
    if (
      utilisateur.role === Role.ETABLISSEMENT &&
      p.cree_par_utilisateur_id !== utilisateur.id
    ) {
      return { peut: false, raison: 'créé par un autre utilisateur' };
    }
    return { peut: true, raison: null };
  }

  private evaluerPartenariat(
    p: Partenariat,
    utilisateur: UtilisateurRenouvellement,
  ) {
    // Un partenaire Présidence peut être lié à des données établissement :
    // contrôler aussi chaque élément, pas seulement le parent de la route.
    if (
      utilisateur.role === Role.PRESIDENCE &&
      p.cree_par_role !== Role.PRESIDENCE
    ) {
      return { peut: false, raison: 'donnée appartenant à un établissement' };
    }

    if (!STATUTS_PARTENARIAT_RENOUVELABLES.includes(p.statut)) {
      return { peut: false, raison: `statut « ${p.statut} » non renouvelable` };
    }
    if (!p.date_fin) {
      return { peut: false, raison: 'date de fin manquante' };
    }
    if (
      utilisateur.role === Role.ETABLISSEMENT &&
      p.cree_par_utilisateur_id !== utilisateur.id
    ) {
      return { peut: false, raison: 'créé par un autre utilisateur' };
    }
    return { peut: true, raison: null };
  }

  private decrireProjet(
    p: Projet,
    utilisateur: UtilisateurRenouvellement,
  ): ElementRenouvelable {
    const eligibilite = this.evaluerProjet(p, utilisateur);
    return {
      type: 'PROJET',
      id: p.id,
      libelle: p.nom,
      statut: p.statut,
      date_fin: toIso(p.date_fin_prevue),
      peut_renouveler: eligibilite.peut,
      raison: eligibilite.raison,
      valeurs: {
        nom: p.nom,
        intitule_officiel: p.intitule_officiel,
        budget: p.budget === null ? null : Number(p.budget),
      },
    };
  }

  private decrirePartenariat(
    p: Partenariat,
    utilisateur: UtilisateurRenouvellement,
  ): ElementRenouvelable {
    const eligibilite = this.evaluerPartenariat(p, utilisateur);
    return {
      type: 'PARTENARIAT',
      id: p.id,
      libelle: p.intitule,
      statut: p.statut,
      date_fin: toIso(p.date_fin),
      peut_renouveler: eligibilite.peut,
      raison: eligibilite.raison,
      valeurs: {
        intitule: p.intitule,
        objet: p.objet,
        actions_prevues: p.actions_prevues,
        perspectives_recommandations: p.perspectives_recommandations,
      },
    };
  }
}

function toIso(date: Date | null | undefined): string | null {
  return date ? new Date(date).toISOString() : null;
}

function verifierUnique(id: string, idsVus: Set<string>) {
  if (idsVus.has(id))
    throw new BadRequestException(`Élément en double : ${id}`);
  idsVus.add(id);
}

function lireDate(valeur: string, libelle: string): Date {
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) {
    throw new BadRequestException(`Date de fin invalide pour ${libelle}`);
  }
  return date;
}

function verifierDateApres(
  nouvelle: Date,
  actuelle: Date,
  libelle: string,
  maintenant: Date,
) {
  if (nouvelle.getTime() <= maintenant.getTime()) {
    throw new BadRequestException(
      `La nouvelle date de fin de ${libelle} doit être dans le futur`,
    );
  }
  if (actuelle && nouvelle.getTime() <= new Date(actuelle).getTime()) {
    throw new BadRequestException(
      `La nouvelle date de fin de ${libelle} doit être postérieure à la date actuelle`,
    );
  }
}
