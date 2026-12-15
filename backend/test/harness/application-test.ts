import { NotificationAjoutEtablissement1794400000000 } from '../../src/database/migrations/1794400000000-NotificationAjoutEtablissement';
import { AddAppelCollaboration1794500000000 } from '../../src/database/migrations/1794500000000-AddAppelCollaboration';
import { AddAppelReponseMessageContact1794600000000 } from '../../src/database/migrations/1794600000000-AddAppelReponseMessageContact';
import { AddLogoUtilisateur1794000000000 } from '../../src/database/migrations/1794000000000-AddLogoUtilisateur';
import { CreateExportHistorique1793900000000 } from '../../src/database/migrations/1793900000000-CreateExportHistorique';
import { EnforceUniqueEtablissementName1793800000000 } from '../../src/database/migrations/1793800000000-EnforceUniqueEtablissementName';
import { AutoTransmissionEtablissements1794300000000 } from '../../src/database/migrations/1794300000000-AutoTransmissionEtablissements';
/**
 * Application NestJS complete, branchee sur une base PostgreSQL ephemere.
 *
 * Les migrations TypeORM sont appliquees avant le demarrage : les tests
 * valident donc reellement le schema livre en production.
 */
import { Test } from '@nestjs/testing';
import { type INestApplication } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { configurerApplication } from '../../src/config/application.config';
import { DataSource } from 'typeorm';
import { ENTITES } from '../../src/database/entites';
import { InitSchema1791200000000 } from '../../src/database/migrations/1791200000000-InitSchema';
import { CreatePasswordResetTokens1791292246344 } from '../../src/database/migrations/1791292246344-CreatePasswordResetTokens';
import { CreateMessageContact1791400000000 } from '../../src/database/migrations/1791400000000-CreateMessageContact';
import { NotificationMessageContact1791500000000 } from '../../src/database/migrations/1791500000000-NotificationMessageContact';
import { ReferenceMessageContact1791600000000 } from '../../src/database/migrations/1791600000000-ReferenceMessageContact';
import { AddTypePorteurToPorteur1791965000000 } from '../../src/database/migrations/1791965000000-AddTypePorteurToPorteur';
import { AddDocumentCotutellePartenariat1792000000001 } from '../../src/database/migrations/1792000000001-AddDocumentCotutellePartenariat';
import { AddSoumissionPublication1792000000002 } from '../../src/database/migrations/1792000000002-AddSoumissionPublication';
import { CreateHistoriqueActions1792000000003 } from '../../src/database/migrations/1792000000003-CreateHistoriqueActions';
import { CreateConfiguration1792000000004 } from '../../src/database/migrations/1792000000004-CreateConfiguration';
import { ProjetEtablissementFacultatif1793000000000 } from '../../src/database/migrations/1793000000000-ProjetEtablissementFacultatif';
import { AddCreationProvenance1793100000000 } from '../../src/database/migrations/1793100000000-AddCreationProvenance';
import { NotificationWorkflowTypes1793100000001 } from '../../src/database/migrations/1793100000001-NotificationWorkflowTypes';
import { NormalizeContactDetails1793200000000 } from '../../src/database/migrations/1793200000000-NormalizeContactDetails';
import { AddUserPreferences1793300000000 } from '../../src/database/migrations/1793300000000-AddUserPreferences';
import { EnforceDocumentParentAndBackfillPublication1793400000000 } from '../../src/database/migrations/1793400000000-EnforceDocumentParentAndBackfillPublication';
import { RepairLegacySubmissionActivity1793500000000 } from '../../src/database/migrations/1793500000000-RepairLegacySubmissionActivity';
import { AddImageCouverturePublication1793600000000 } from '../../src/database/migrations/1793600000000-AddImageCouverturePublication';
import { PartenaireEtablissementFacultatif1793700000000 } from '../../src/database/migrations/1793700000000-PartenaireEtablissementFacultatif';
import { AddRenouvellementAnnuel1794100000000 } from '../../src/database/migrations/1794100000000-AddRenouvellementAnnuel';
import { AddDocumentPartenaire1794200000000 } from '../../src/database/migrations/1794200000000-AddDocumentPartenaire';
import { demarrerBaseTest, type BaseTest } from './base-postgres';

export const JWT_SECRET_TEST =
  'secret-de-test-jwt-secret-de-test-32-caracteres';
export const JWT_REFRESH_SECRET_TEST = 'secret-refresh-test-refresh-secret-32c';

export interface ApplicationTest {
  app: INestApplication;
  base: BaseTest;
  dataSource: DataSource;
  /** Applique le seed de demonstration. */
  seed: () => Promise<void>;
  fermer: () => Promise<void>;
}

export async function creerApplicationTest(): Promise<ApplicationTest> {
  const base = await demarrerBaseTest();

  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = base.url;
  process.env.JWT_SECRET = JWT_SECRET_TEST;
  process.env.JWT_REFRESH_SECRET = JWT_REFRESH_SECRET_TEST;
  process.env.MAIL_MODE = 'noop';
  // Le serveur PostgreSQL de test partage une connexion unique en interne :
  // un pool de 1 evite toute execution concurrente de requetes.
  process.env.DB_POOL_MAX = '1';
  process.env.FRONTEND_URL = 'http://localhost:5173';
  process.env.MOT_DE_PASSE_RESET_EXPIRATION_MINUTES = '30';

  // 1. Migrations (le schema teste est celui de production)
  const dataSource = new DataSource({
    type: 'postgres',
    url: base.url,
    entities: ENTITES,
    migrations: [
      InitSchema1791200000000,
      CreatePasswordResetTokens1791292246344,
      CreateMessageContact1791400000000,
      NotificationMessageContact1791500000000,
      ReferenceMessageContact1791600000000,
      AddTypePorteurToPorteur1791965000000,
      AddDocumentCotutellePartenariat1792000000001,
      AddSoumissionPublication1792000000002,
      CreateHistoriqueActions1792000000003,
      CreateConfiguration1792000000004,
      ProjetEtablissementFacultatif1793000000000,
      AddCreationProvenance1793100000000,
      NotificationWorkflowTypes1793100000001,
      NormalizeContactDetails1793200000000,
      AddUserPreferences1793300000000,
      EnforceDocumentParentAndBackfillPublication1793400000000,
      RepairLegacySubmissionActivity1793500000000,
      AddImageCouverturePublication1793600000000,
      PartenaireEtablissementFacultatif1793700000000,
      EnforceUniqueEtablissementName1793800000000,
      CreateExportHistorique1793900000000,
      AddLogoUtilisateur1794000000000,
      AddRenouvellementAnnuel1794100000000,
      AddDocumentPartenaire1794200000000,
      AutoTransmissionEtablissements1794300000000,
      NotificationAjoutEtablissement1794400000000,
      AddAppelCollaboration1794500000000,
      AddAppelReponseMessageContact1794600000000,
    ],
    migrationsTableName: 'migrations_typeorm',
    synchronize: false,
  });
  await dataSource.initialize();
  await dataSource.runMigrations();

  // 2. Application NestJS
  //    Chargement paresseux (require) volontaire : les variables
  //    d'environnement doivent etre definies avant les modules Nest.

  const { AppModule } = require('../../src/app.module');
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  // Meme configuration que le point d'entree de production (src/main.ts)
  const app = moduleRef.createNestApplication();
  configurerApplication(app as unknown as NestExpressApplication);
  await app.init();

  return {
    app,
    base,
    dataSource,
    seed: async () => {
      // Meme jeu de donnees que `npm run seed`
      const { executerSeed } = require('../../src/database/seed');
      await executerSeed(dataSource);
    },
    fermer: async () => {
      await app.close();
      if (dataSource.isInitialized) await dataSource.destroy();
      await base.arreter();
    },
  };
}
