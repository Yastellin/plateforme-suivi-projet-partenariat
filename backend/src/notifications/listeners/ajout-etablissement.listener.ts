import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NotificationsService } from '../notifications.service';
import { TypeNotification } from '../../common/enums/type-notification.enum';
import { PrioriteNotification } from '../../common/enums/priorite-notification.enum';

interface AjoutEtablissement {
  titre: string;
  message: string;
  reference_type: string;
  reference_id: string;
}

/** Uniquement les ajouts : ni modification, ni soumission, ni écriture d'audit. */
@Injectable()
export class AjoutEtablissementListener {
  private readonly logger = new Logger(AjoutEtablissementListener.name);
  constructor(private readonly notificationsService: NotificationsService) {}

  @OnEvent('projet.etablissement.ajoute')
  onProjetAjoute(payload: AjoutEtablissement): Promise<void> {
    return this.notifier(payload);
  }

  @OnEvent('partenariat.etablissement.ajoute')
  onPartenariatAjoute(payload: AjoutEtablissement): Promise<void> {
    return this.notifier(payload);
  }

  @OnEvent('partenaire.etablissement.ajoute')
  onPartenaireAjoute(payload: AjoutEtablissement): Promise<void> {
    return this.notifier(payload);
  }

  private async notifier(payload: AjoutEtablissement): Promise<void> {
    try {
      const destinataires =
        await this.notificationsService.trouverUtilisateursPresidence();
      for (const utilisateur_id of destinataires) {
        try {
          await this.notificationsService.creer({
            ...payload,
            type: TypeNotification.DONNEE_ETABLISSEMENT_AJOUTEE,
            priorite: PrioriteNotification.HAUTE,
            utilisateur_id,
          });
        } catch (erreur) {
          // Un échec pour un compte ne prive pas les autres de la notification.
          this.logger.error(
            `Notification d’ajout non envoyée à ${utilisateur_id}`,
            erreur,
          );
        }
      }
    } catch (erreur) {
      // L'ajout métier est déjà enregistré : ne pas le faire apparaître en échec.
      this.logger.error(
        `Notification d’ajout impossible pour ${payload.reference_id}`,
        erreur,
      );
    }
  }
}
