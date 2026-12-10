import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Documents rattachés aux partenaires.
 *
 * - Colonne partenaire_id (clé étrangère vers Partenaire, SET NULL).
 * - La contrainte « un seul parent » passe de quatre à cinq rattachements.
 */
export class AddDocumentPartenaire1794200000000 implements MigrationInterface {
  name = 'AddDocumentPartenaire1794200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "Document" ADD "partenaire_id" text`);
    await queryRunner.query(
      `ALTER TABLE "Document" ADD CONSTRAINT "fk_document_partenaire" FOREIGN KEY ("partenaire_id") REFERENCES "Partenaire"("id") ON DELETE SET NULL`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_document_partenaire" ON "Document" ("partenaire_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "Document" DROP CONSTRAINT "ck_document_un_parent"`,
    );
    await queryRunner.query(`
      ALTER TABLE "Document" ADD CONSTRAINT "ck_document_un_parent"
      CHECK (
        (CASE WHEN "projet_id" IS NULL THEN 0 ELSE 1 END) +
        (CASE WHEN "convention_id" IS NULL THEN 0 ELSE 1 END) +
        (CASE WHEN "cotutelle_id" IS NULL THEN 0 ELSE 1 END) +
        (CASE WHEN "partenariat_id" IS NULL THEN 0 ELSE 1 END) +
        (CASE WHEN "partenaire_id" IS NULL THEN 0 ELSE 1 END) = 1
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Refuse le retour arrière s'il reste des documents de partenaires :
    // les supprimer serait une perte de données.
    const [{ total }] = await queryRunner.query(
      `SELECT COUNT(*)::int AS total FROM "Document" WHERE "partenaire_id" IS NOT NULL`,
    );
    if (Number(total) > 0) {
      throw new Error(
        `Retour arrière impossible : ${total} document(s) rattaché(s) à un partenaire.`,
      );
    }

    await queryRunner.query(
      `ALTER TABLE "Document" DROP CONSTRAINT "ck_document_un_parent"`,
    );
    await queryRunner.query(`
      ALTER TABLE "Document" ADD CONSTRAINT "ck_document_un_parent"
      CHECK (
        (CASE WHEN "projet_id" IS NULL THEN 0 ELSE 1 END) +
        (CASE WHEN "convention_id" IS NULL THEN 0 ELSE 1 END) +
        (CASE WHEN "cotutelle_id" IS NULL THEN 0 ELSE 1 END) +
        (CASE WHEN "partenariat_id" IS NULL THEN 0 ELSE 1 END) = 1
      )
    `);
    await queryRunner.query(`DROP INDEX "idx_document_partenaire"`);
    await queryRunner.query(
      `ALTER TABLE "Document" DROP CONSTRAINT "fk_document_partenaire"`,
    );
    await queryRunner.query(
      `ALTER TABLE "Document" DROP COLUMN "partenaire_id"`,
    );
  }
}
