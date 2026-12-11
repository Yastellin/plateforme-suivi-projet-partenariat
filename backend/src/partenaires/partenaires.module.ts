import { Module } from '@nestjs/common';
import { HistoriqueModule } from '../historique/historique.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PartenairesController } from './partenaires.controller';
import { PartenairesService } from './partenaires.service';
import { ContactsModule } from './contacts/contacts.module';
import { Partenaire } from './entities/partenaire.entity';
import { Contact } from './entities/contact.entity';
import { CoordonneesModule } from '../coordonnees/coordonnees.module';
import { RenouvellementPartenaireService } from './renouvellement/renouvellement-partenaire.service';
import { Projet } from '../projets/entities/projet.entity';
import { ProjetPartenaire } from '../projets/entities/projet-partenaire.entity';
import { Partenariat } from '../partenariats/entities/partenariat.entity';
import { PartenariatPartenaire } from '../partenariats/entities/partenariat-partenaire.entity';

@Module({
  imports: [
    HistoriqueModule,
    TypeOrmModule.forFeature([
      Partenaire,
      Contact,
      Projet,
      ProjetPartenaire,
      Partenariat,
      PartenariatPartenaire,
    ]),
    CoordonneesModule,
    ContactsModule,
  ],
  controllers: [PartenairesController],
  providers: [PartenairesService, RenouvellementPartenaireService],
  exports: [PartenairesService, TypeOrmModule],
})
export class PartenairesModule {}
