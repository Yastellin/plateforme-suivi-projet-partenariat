import { Partenaire } from '../../partenaires/entities/partenaire.entity';
import { Contact } from '../../partenaires/entities/contact.entity';
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Role } from '../enums/role.enum';
import { Projet } from '../../projets/entities/projet.entity';
import { Partenariat } from '../../partenariats/entities/partenariat.entity';
import { PartenariatEtablissement } from '../../partenariats/entities/partenariat-etablissement.entity';

/**
 * Restreint l'acces d'un utilisateur ETABLISSEMENT aux ressources de son
 * propre etablissement (RG « cloisonnement par etablissement »).
 *
 * La Présidence consulte les établissements mais ne peut éditer leurs données.
 * La publication reste une décision distincte ; les anciennes procédures renvoient 410.
 */
@Injectable()
export class OwnEtablissementGuard implements CanActivate {
  constructor(private readonly dataSource: DataSource) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const params = request.params ?? {};

    const route = request.route?.path ?? '';
    if (
      user?.role === Role.PRESIDENCE &&
      !['GET', 'HEAD', 'OPTIONS'].includes(request.method)
    ) {
      // La publication reste une décision métier distincte de l'édition.
      const publication =
        route.endsWith('/:id/publier') ||
        /\/(soumettre|demander-modification|demande-modification)(\/|$)/.test(
          route,
        );
      if (!publication) {
        let origine: string | null | undefined;
        const type = route.includes('/archives/') ? params.type : undefined;
        if (route.includes('/contacts') && params.id) {
          // Vérifier le vrai parent du contact, jamais seulement l'ID de l'URL.
          const contact = await this.dataSource
            .getRepository(Contact)
            .findOne({
              where: { id: params.id },
              relations: { partenaire: true },
            });
          if (!contact) throw new NotFoundException('Contact non trouvé');
          origine = contact.partenaire.cree_par_role;
        } else if (route.includes('/partenaires') || type === 'partenaires') {
          const id = params.partenaireId ?? params.id;
          if (id) {
            const partenaire = await this.dataSource
              .getRepository(Partenaire)
              .findOneBy({ id });
            if (!partenaire)
              throw new NotFoundException('Partenaire non trouvé');
            origine = partenaire.cree_par_role;
          }
        } else if (
          (route.includes('/projets') || type === 'projets') &&
          params.id
        ) {
          const projet = await this.dataSource
            .getRepository(Projet)
            .findOneBy({ id: params.id });
          if (!projet) throw new NotFoundException('Projet non trouvé');
          origine = projet.cree_par_role;
        } else if (
          (route.includes('/partenariats') || type === 'partenariats') &&
          params.id
        ) {
          const partenariat = await this.dataSource
            .getRepository(Partenariat)
            .findOneBy({ id: params.id });
          if (!partenariat)
            throw new NotFoundException('Partenariat non trouvé');
          origine = partenariat.cree_par_role;
        }
        if (origine !== undefined && origine !== Role.PRESIDENCE)
          throw new ForbiddenException(
            'La Présidence ne peut modifier que ses propres données.',
          );
      }
    }
    if (!user || user.role !== Role.ETABLISSEMENT) {
      return true;
    }

    const resourceId: string | undefined = params.id;
    if (!resourceId) {
      return true;
    }

    const routePath: string = request.route?.path ?? '';

    // Projet : l'etablissement est porte directement par la ressource
    if (routePath.includes('/projets')) {
      const projet = await this.dataSource.getRepository(Projet).findOne({
        where: { id: resourceId },
        select: { id: true, etablissement_id: true },
      });
      if (!projet) throw new NotFoundException('Ressource non trouvée');
      if (projet.etablissement_id !== user.etablissement_id) {
        throw new ForbiddenException(
          'Vous ne pouvez accéder qu à vos propres données',
        );
      }
      return true;
    }

    // Partenariat : relation via la table d'association
    if (routePath.includes('/partenariats')) {
      const partenariat = await this.dataSource
        .getRepository(Partenariat)
        .findOne({
          where: { id: resourceId },
          select: { id: true },
        });
      if (!partenariat) {
        throw new NotFoundException('Partenariat non trouve');
      }

      const association = await this.dataSource
        .getRepository(PartenariatEtablissement)
        .findOne({
          where: {
            partenariat_id: resourceId,
            etablissement_id: user.etablissement_id,
          },
          select: { id: true },
        });
      if (!association) {
        throw new ForbiddenException(
          'Vous ne pouvez accéder qu à vos propres données',
        );
      }
      return true;
    }

    return true;
  }
}
