import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Renouvellement annuel des projets, partenariats et conventions.
 *
 * - Compteur de renouvellements sur les trois tables.
 * - Nouvelle valeur RENOUVELLEMENT dans l'énumération action_historique.
 *
 * La valeur ajoutée à l'énumération PostgreSQL ne peut pas être retirée
 * simplement : la méthode down() supprime les colonnes mais conserve la valeur.
 */
export class AddRenouvellementAnnuel1794100000000 implements MigrationInterface {
  name = 'AddRenouvellementAnnuel1794100000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "Projet" ADD COLUMN IF NOT EXISTS "nombre_renouvellements" integer NOT NULL DEFAULT 0',
    );
    await queryRunner.query(
      'ALTER TABLE "Partenariat" ADD COLUMN IF NOT EXISTS "nombre_renouvellements" integer NOT NULL DEFAULT 0',
    );
    await queryRunner.query(
      'ALTER TABLE "Convention" ADD COLUMN IF NOT EXISTS "nombre_renouvellements" integer NOT NULL DEFAULT 0',
    );
    await queryRunner.query(
      `ALTER TYPE "action_historique" ADD VALUE IF NOT EXISTS 'RENOUVELLEMENT'`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "Convention" DROP COLUMN IF EXISTS "nombre_renouvellements"',
    );
    await queryRunner.query(
      'ALTER TABLE "Partenariat" DROP COLUMN IF EXISTS "nombre_renouvellements"',
    );
    await queryRunner.query(
      'ALTER TABLE "Projet" DROP COLUMN IF EXISTS "nombre_renouvellements"',
    );
  }
}
