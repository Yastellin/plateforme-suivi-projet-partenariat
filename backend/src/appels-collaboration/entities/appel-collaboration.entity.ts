import {
  BeforeInsert,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { randomUUID } from 'crypto';
import { StatutPublication } from '../../common/enums/statut-publication.enum';

/**
 * Appel à collaboration rédigé par la Présidence sur une fiche
 * (projet, partenariat ou partenaire). Il n'est visible publiquement
 * qu'une fois publié. Exactement une cible est renseignée (contrainte en base).
 */
@Entity('AppelCollaboration')
@Index(['statut'])
export class AppelCollaboration {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  titre: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'varchar' })
  type_collaboration: string;

  @Column({ type: 'timestamp', precision: 3, nullable: true })
  date_limite: Date | null;

  @Column({ type: 'varchar' })
  contact_nom: string;

  @Column({ type: 'varchar' })
  contact_email: string;

  @Column({ type: 'varchar', nullable: true })
  contact_telephone: string | null;

  @Column({ type: 'varchar', default: StatutPublication.BROUILLON })
  statut: StatutPublication;

  @Column({ type: 'timestamp', precision: 3, nullable: true })
  date_publication: Date | null;

  @Column({ type: 'uuid', nullable: true })
  projet_id: string | null;

  @Column({ type: 'uuid', nullable: true })
  partenariat_id: string | null;

  @Column({ type: 'uuid', nullable: true })
  partenaire_id: string | null;

  @Column({ type: 'text', nullable: true })
  cree_par_utilisateur_id: string | null;

  @CreateDateColumn({ type: 'timestamp', precision: 3 })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp', precision: 3 })
  updated_at: Date;

  @BeforeInsert()
  genererId() {
    if (!this.id) this.id = randomUUID();
  }
}
