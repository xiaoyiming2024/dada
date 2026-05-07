import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MemberEntity } from '../../entities/member.entity';
import { MemberService } from './member.service';
import { MemberController } from './member.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([MemberEntity]), AuthModule],
  providers: [MemberService],
  controllers: [MemberController],
})
export class MemberModule {}
