import { GoneException, Injectable } from '@nestjs/common';
import type { ContexteUtilisateur } from '../historique/historique.service';
import type { DecisionDemandeModificationProjet } from './demandes-modification-projet.constants';

/** Compatibilité HTTP : les anciennes demandes ne doivent plus changer les statuts. */
@Injectable()
export class DemandesModificationProjetService {
  async demander(
    projetId: string,
    motif: string,
    etablissementId: string | null | undefined,
    utilisateur?: ContexteUtilisateur | null,
  ) {
    void projetId;
    void motif;
    void etablissementId;
    void utilisateur;
    throw new GoneException(
      'Les établissements modifient directement leurs projets.',
    );
  }

  async traiter(
    projetId: string,
    decision: DecisionDemandeModificationProjet,
    utilisateur?: ContexteUtilisateur | null,
  ) {
    void projetId;
    void decision;
    void utilisateur;
    throw new GoneException(
      'La procédure de demande de modification est supprimée.',
    );
  }
}
