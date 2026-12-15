import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Lien optionnel entre un message de contact et l'appel à collaboration
 * publié auquel il répond. Supprimer l'appel retire seulement le lien.
 */
export class AddAppelReponseMessageContact1794400000000 implements MigrationInterface {
  name = 'AddAppelReponseMessageContact1794400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "MessageContact" ADD "appel_collaboration_id" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "MessageContact" ADD CONSTRAINT "fk_message_contact_appel_collaboration" FOREIGN KEY ("appel_collaboration_id") REFERENCES "AppelCollaboration"("id") ON DELETE SET NULL`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_message_contact_appel_collaboration" ON "MessageContact" ("appel_collaboration_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "idx_message_contact_appel_collaboration"`,
    );
    await queryRunner.query(
      `ALTER TABLE "MessageContact" DROP CONSTRAINT "fk_message_contact_appel_collaboration"`,
    );
    await queryRunner.query(
      `ALTER TABLE "MessageContact" DROP COLUMN "appel_collaboration_id"`,
    );
  }
}
