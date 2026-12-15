import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Appels à collaboration publiés depuis les fiches projet, partenariat et partenaire.
 * Exactement une cible (projet, partenariat ou partenaire) par appel.
 */
export class AddAppelCollaboration1794500000000 implements MigrationInterface {
  name = 'AddAppelCollaboration1794500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "AppelCollaboration" (
        "id" uuid NOT NULL,
        "titre" character varying NOT NULL,
        "description" text NOT NULL,
        "type_collaboration" character varying NOT NULL,
        "date_limite" TIMESTAMP(3),
        "contact_nom" character varying NOT NULL,
        "contact_email" character varying NOT NULL,
        "contact_telephone" character varying,
        "statut" character varying NOT NULL DEFAULT 'BROUILLON',
        "date_publication" TIMESTAMP(3),
        "projet_id" uuid,
        "partenariat_id" uuid,
        "partenaire_id" uuid,
        "cree_par_utilisateur_id" text,
        "created_at" TIMESTAMP(3) NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP(3) NOT NULL DEFAULT now(),
        CONSTRAINT "pk_appel_collaboration" PRIMARY KEY ("id"),
        CONSTRAINT "ck_appel_collaboration_statut" CHECK ("statut" IN ('BROUILLON', 'PUBLIEE')),
        CONSTRAINT "ck_appel_collaboration_une_cible" CHECK (
          (CASE WHEN "projet_id" IS NULL THEN 0 ELSE 1 END) +
          (CASE WHEN "partenariat_id" IS NULL THEN 0 ELSE 1 END) +
          (CASE WHEN "partenaire_id" IS NULL THEN 0 ELSE 1 END) = 1
        ),
        CONSTRAINT "fk_appel_collaboration_projet" FOREIGN KEY ("projet_id") REFERENCES "Projet"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_appel_collaboration_partenariat" FOREIGN KEY ("partenariat_id") REFERENCES "Partenariat"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_appel_collaboration_partenaire" FOREIGN KEY ("partenaire_id") REFERENCES "Partenaire"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "idx_appel_collaboration_statut" ON "AppelCollaboration" ("statut")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_appel_collaboration_projet" ON "AppelCollaboration" ("projet_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_appel_collaboration_partenariat" ON "AppelCollaboration" ("partenariat_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_appel_collaboration_partenaire" ON "AppelCollaboration" ("partenaire_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "AppelCollaboration"`);
  }
}
