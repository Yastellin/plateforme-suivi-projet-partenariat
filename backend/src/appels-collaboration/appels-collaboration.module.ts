import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppelCollaboration } from './entities/appel-collaboration.entity';
import { AppelsCollaborationController } from './appels-collaboration.controller';
import { AppelsCollaborationService } from './appels-collaboration.service';
import { HistoriqueModule } from '../historique/historique.module';
import { Projet } from '../projets/entities/projet.entity';
import { Partenariat } from '../partenariats/entities/partenariat.entity';
import { Partenaire } from '../partenaires/entities/partenaire.entity';

@Module({
  imports: [
    HistoriqueModule,
    TypeOrmModule.forFeature([
      AppelCollaboration,
      Projet,
      Partenariat,
      Partenaire,
    ]),
  ],
  controllers: [AppelsCollaborationController],
  providers: [AppelsCollaborationService],
  exports: [AppelsCollaborationService],
})
export class AppelsCollaborationModule {}
