import { UserEntity } from './user.entity';
import { OutfitEntity } from './outfit.entity';
import { ProductEntity } from './product.entity';
import { MemberEntity } from './member.entity';
import { ShareEntity } from './share.entity';
import { FavoriteEntity } from './favorite.entity';

export * from './user.entity';
export * from './outfit.entity';
export * from './product.entity';
export * from './member.entity';
export * from './share.entity';
export * from './favorite.entity';

export const entities = [
  UserEntity,
  OutfitEntity,
  ProductEntity,
  MemberEntity,
  ShareEntity,
  FavoriteEntity,
];
