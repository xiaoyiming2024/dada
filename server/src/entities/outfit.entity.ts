import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export type OutfitScene = 'commute' | 'date' | 'casual' | 'sport' | 'business' | 'other';

export interface OutfitItem {
  category: 'top' | 'bottom' | 'shoes' | 'accessory';
  description: string;
  color: string;
  material?: string;
  keyword: string;
}

export interface OutfitPlan {
  id: string;
  name: string;
  styleTags: string[];
  items: {
    top: OutfitItem;
    bottom: OutfitItem;
    shoes: OutfitItem;
    accessories: OutfitItem[];
  };
  colorScheme: string;
  reason: string;
  suitabilityScore: number;
  imageUrl: string;
  qualityScore: number;
}

@Entity('outfits')
export class OutfitEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ length: 64 })
  userId!: string;

  @Column({ length: 16 })
  scene!: OutfitScene;

  @Column({ type: 'json' })
  weather!: { temp: number; condition: string; city?: string };

  @Column({ type: 'json' })
  bodyAnalysis!: Record<string, any>;

  @Column({ type: 'json' })
  plans!: OutfitPlan[];

  @Column({ type: 'int' })
  costMs!: number;

  @Column({ default: false })
  saved!: boolean;

  @Column({ length: 16, nullable: true })
  savedDate?: string; // YYYY-MM-DD

  @Column({ default: 0 })
  shareCount!: number;

  @Column({ default: 0 })
  favoriteCount!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
