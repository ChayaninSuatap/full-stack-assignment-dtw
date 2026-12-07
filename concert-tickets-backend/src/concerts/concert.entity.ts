import {
  Check,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('concerts')
@Check('CHK_concerts_total_seats', '"total_seats" > 0')
@Index('IDX_concerts_active_created_at', ['createdAt'], {
  where: '"deleted_at" IS NULL',
})
export class Concert {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 1000 })
  description: string;

  @Column({ name: 'total_seats', type: 'integer' })
  totalSeats: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  /** Soft delete: set by `softDelete`, and TypeORM's find methods skip these rows. */
  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz' })
  deletedAt: Date | null;
}

/** What the API returns for a concert. */
export type ConcertResponse = Pick<
  Concert,
  'id' | 'name' | 'description' | 'totalSeats' | 'createdAt'
>;

export const toConcertResponse = (concert: Concert): ConcertResponse => {
  return {
    id: concert.id,
    name: concert.name,
    description: concert.description,
    totalSeats: concert.totalSeats,
    createdAt: concert.createdAt,
  };
};

/** A concert in the list, with whether the caller holds a seat at it. */
export type ConcertListItem = ConcertResponse & { isReservedByMe: boolean };
