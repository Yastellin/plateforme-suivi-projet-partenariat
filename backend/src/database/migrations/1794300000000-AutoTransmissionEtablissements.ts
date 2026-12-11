import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Transmission des anciennes données sans validation ni publication implicite. */
export class AutoTransmissionEtablissements1794300000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    for (const table of ['Projet', 'Partenaire', 'Partenariat']) {
      await queryRunner.query(`
        UPDATE "${table}" SET soumis_le = COALESCE(created_at, CURRENT_TIMESTAMP)
        WHERE cree_par_role = 'ETABLISSEMENT' AND soumis_le IS NULL
      `);
    }
  }

  async down(): Promise<void> {
    // Ne pas effacer les transmissions existantes : impossible de distinguer
    // une transmission automatique d'une ancienne soumission manuelle.
  }
}
