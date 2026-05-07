import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../../entities/user.entity';

interface WxLoginInput {
  code?: string;
  nickname?: string;
  avatar?: string;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    private readonly jwt: JwtService,
  ) {}

  /**
   * Mock：基于 code 生成稳定 openid；真实环境调用 jscode2session。
   */
  async loginWithWx(input: WxLoginInput) {
    const code = input.code || `dev_${Date.now()}`;
    const openid = `mock_openid_${hash(code)}`;

    let user = await this.users.findOne({ where: { openid } });
    if (!user) {
      user = this.users.create({
        openid,
        nickname: input.nickname || '搭搭用户',
        avatar: input.avatar || '',
      });
      await this.users.save(user);
    } else if (input.nickname || input.avatar) {
      user.nickname = input.nickname || user.nickname;
      user.avatar = input.avatar || user.avatar;
      await this.users.save(user);
    }

    const token = await this.jwt.signAsync({
      sub: user.id,
      openid: user.openid,
      nickname: user.nickname,
    });

    return {
      token,
      user: {
        id: user.id,
        nickname: user.nickname,
        avatar: user.avatar,
        bodyType: user.bodyType,
      },
    };
  }
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h).toString(36);
}
