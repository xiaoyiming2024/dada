import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import Redis from 'ioredis';
import { REDIS } from './redis.module';

export interface RateLimitOptions {
  keyPrefix: string;
  limit: number;
  windowSec: number;
}

export const RATE_LIMIT_KEY = 'RATE_LIMIT_KEY';
export const RateLimit = (options: RateLimitOptions) => SetMetadata(RATE_LIMIT_KEY, options);

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(REDIS) private readonly redis: Redis,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const opts = this.reflector.get<RateLimitOptions>(RATE_LIMIT_KEY, context.getHandler());
    if (!opts) return true;

    const req = context.switchToHttp().getRequest();
    const userKey = req.user?.userId || req.ip;
    const key = `rl:${opts.keyPrefix}:${userKey}`;

    const count = await this.redis.incr(key);
    if (count === 1) await this.redis.expire(key, opts.windowSec);
    if (count > opts.limit) {
      throw new HttpException(
        { code: 42900, message: '请求过于频繁，请稍后再试' },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    return true;
  }
}
