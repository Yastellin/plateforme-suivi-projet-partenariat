import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Les types SOUMIS restent lisibles, mais aucun nouveau signal ne les produit. */
export class NotificationAjoutEtablissement1794400000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "TypeNotification" ADD VALUE IF NOT EXISTS 'DONNEE_ETABLISSEMENT_AJOUTEE'`,
    );
  }
  async down(): Promise<void> {
    // PostgreSQL ne retire pas une valeur d'enum sans recréer le type et migrer
    // les notifications déjà enregistrées. Ne pas détruire cet historique.
  }
}
