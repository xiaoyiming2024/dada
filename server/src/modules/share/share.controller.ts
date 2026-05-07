import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { IsString } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';
import { ShareService } from './share.service';

class CreateVoteDto {
  @IsString() outfitId!: string;
}

class CreatePosterDto {
  @IsString() outfitId!: string;
}

class VoteDto {
  @IsString() shareId!: string;
  @IsString() planId!: string;
}

@Controller('share')
export class ShareController {
  constructor(private readonly share: ShareService) {}

  @UseGuards(JwtAuthGuard)
  @Post('vote')
  async createVote(@CurrentUser() user: JwtUser, @Body() dto: CreateVoteDto) {
    return this.share.createVote(user.userId, dto.outfitId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('poster')
  async createPoster(@CurrentUser() user: JwtUser, @Body() dto: CreatePosterDto) {
    return this.share.createPoster(user.userId, dto.outfitId);
  }

  @Post('vote/cast')
  async vote(@Body() dto: VoteDto) {
    return this.share.vote(dto.shareId, dto.planId);
  }
}
