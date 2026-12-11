import { Role } from '../common/enums/role.enum';
import { StatutPartenaire } from '../common/enums/statut-partenaire.enum';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Etablissement } from '../etablissements/entities/etablissement.entity';
import { Partenaire } from '../partenaires/entities/partenaire.entity';
import { Partenariat } from '../partenariats/entities/partenariat.entity';
import { PartenariatEtablissement } from '../partenariats/entities/partenariat-etablissement.entity';
import { Projet } from '../projets/entities/projet.entity';
import { CotutelleThese } from '../cotutelles/entities/cotutelle-these.entity';
import {
  ComparatifEtablissementsResponseDto,
  StatistiquesEtablissementDto,
} from './dto/comparatif-response.dto';
import { StatutProjet } from '../common/enums/statut-projet.enum';

@Injectable()
export class StatistiquesService {
  constructor(
    @InjectRepository(Etablissement)
    private etablissementRepo: Repository<Etablissement>,
    @InjectRepository(Partenaire)
    private partenaireRepo: Repository<Partenaire>,
    @InjectRepository(Partenariat)
    private partenariatRepo: Repository<Partenariat>,
    @InjectRepository(PartenariatEtablissement)
    private peRepo: Repository<PartenariatEtablissement>,
    @InjectRepository(Projet) private projetRepo: Repository<Projet>,
    @InjectRepository(CotutelleThese)
    private cotutelleRepo: Repository<CotutelleThese>,
  ) {}

  async comparatifEtablissements(): Promise<ComparatifEtablissementsResponseDto> {
    const etablissements = await this.etablissementRepo.find({
      order: { nom: 'ASC' },
    });

    const resultats: StatistiquesEtablissementDto[] = [];

    for (const etab of etablissements) {
      const [
        partenaires,
        partenaires_actifs,
        partenariats,
        projets,
        projets_actifs,
        cotutelles,
      ] = await Promise.all([
        this.partenaireRepo.count({
          where: {
            archive: false,
            etablissement_id: etab.id,
            cree_par_role: Role.ETABLISSEMENT,
          },
        }),
        this.partenaireRepo.count({
          where: {
            archive: false,
            etablissement_id: etab.id,
            cree_par_role: Role.ETABLISSEMENT,
            statut: StatutPartenaire.ACTIF,
          },
        }),
        this.peRepo
          .createQueryBuilder('pe')
          .innerJoin('pe.partenariat', 'partenariat')
          .where('pe.etablissement_id = :etablissementId', {
            etablissementId: etab.id,
          })
          .andWhere('partenariat.archive = false')
          .andWhere('partenariat.cree_par_role = :origine', {
            origine: Role.ETABLISSEMENT,
          })
          .getCount(),
        this.projetRepo.count({
          where: {
            archive: false,
            etablissement_id: etab.id,
            cree_par_role: Role.ETABLISSEMENT,
          },
        }),
        this.projetRepo.count({
          where: {
            archive: false,
            etablissement_id: etab.id,
            cree_par_role: Role.ETABLISSEMENT,
            statut: StatutProjet.EN_COURS,
          },
        }),
        this.cotutelleRepo.count({
          where: { archive: false, etablissement_id: etab.id },
        }),
      ]);

      resultats.push({
        etablissement_id: etab.id,
        etablissement_nom: etab.nom,
        etablissement_sigle: etab.sigle,
        etablissement_logo_url: etab.logo_url ?? null,
        partenaires,
        partenaires_actifs,
        partenariats,
        projets,
        projets_actifs,
        projets_en_cours: projets_actifs,
        cotutelles,
      });
    }

    return { etablissements: resultats };
  }
}
