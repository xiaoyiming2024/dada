import { Body, Controller, Post } from '@nestjs/common';
import { IsOptional, IsString } from 'class-validator';
import { AuthService } from './auth.service';

class WxLoginDto {
  @IsOptional() @IsString() code?: string;
  @IsOptional() @IsString() nickname?: string;
  @IsOptional() @IsString() avatar?: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  async login(@Body() dto: WxLoginDto) {
    return this.auth.loginWithWx(dto);
  }
}
