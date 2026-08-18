import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

import { RedisService } from './redis.service';

export const REDIS_CLIENT = Symbol('REDIS_CLIENT');

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      inject: [ConfigService],
      useFactory: (configService: ConfigService): Redis => {
        const redis = new Redis(configService.getOrThrow<string>('redis.url'), {
          retryStrategy: (times) => Math.min(times * 100, 2_000),
          reconnectOnError: () => true,
          maxRetriesPerRequest: 3,
          enableReadyCheck: true
        });

        redis.on('connect', () => {
          console.info('[Redis] Connected');
        });

        redis.on('reconnecting', () => {
          console.warn('[Redis] Reconnecting');
        });

        redis.on('error', (error) => {
          console.error('[Redis] Error', error);
        });

        return redis;
      }
    },
    RedisService
  ],
  exports: [RedisService]
})
export class RedisModule {}
