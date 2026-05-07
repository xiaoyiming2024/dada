import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';

@Entity('favorites')
@Unique(['userId', 'outfitId'])
export class FavoriteEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ length: 64 })
  userId!: string;

  @Column({ length: 64 })
  outfitId!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
