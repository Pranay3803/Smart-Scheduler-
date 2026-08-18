import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

import { REDIS_CLIENT } from './redis.module';

type CacheValue = Record<string, unknown>;

@Injectable()
export class RedisService implements OnModuleDestroy {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async onModuleDestroy(): Promise<void> {
    await this.redis.quit();
  }

  async getUserProfile<T extends CacheValue = CacheValue>(
    userId: string
  ): Promise<T | null> {
    return this.getJson<T>(`user:profile:${userId}`);
  }

  async setUserProfile(
    userId: string,
    data: CacheValue,
    ttl = 600
  ): Promise<void> {
    await this.setJson(`user:profile:${userId}`, data, ttl);
  }

  async invalidateUserProfile(userId: string): Promise<void> {
    await this.redis.del(`user:profile:${userId}`);
  }

  async getTask<T extends CacheValue = CacheValue>(
    id: string
  ): Promise<T | null> {
    return this.getJson<T>(`task:${id}`);
  }

  async setTask(id: string, data: CacheValue, ttl = 300): Promise<void> {
    await this.setJson(`task:${id}`, data, ttl);
  }

  async invalidateTask(id: string): Promise<void> {
    await this.redis.del(`task:${id}`);
  }

  async invalidateUserTaskList(userId: string): Promise<void> {
    await this.deleteByPattern(`tasks:user:${userId}:*`);
  }

  async getUnreadCount(userId: string): Promise<number> {
    const value = await this.redis.get(`notif:unread:${userId}`);

    if (value === null) {
      return -1;
    }

    return Number(value);
  }

  async setUnreadCount(userId: string, count: number, ttl = 30): Promise<void> {
    await this.redis.set(`notif:unread:${userId}`, String(count), 'EX', ttl);
  }

  async invalidateUnreadCount(userId: string): Promise<void> {
    await this.redis.del(`notif:unread:${userId}`);
  }

  async blacklistToken(hash: string, ttl: number): Promise<void> {
    await this.redis.set(`blacklist:token:${hash}`, '1', 'EX', ttl);
  }

  async isTokenBlacklisted(hash: string): Promise<boolean> {
    const exists = await this.redis.exists(`blacklist:token:${hash}`);
    return exists === 1;
  }

  async acquireRefreshLock(userId: string): Promise<boolean> {
    const result = await this.redis.set(
      `lock:token-refresh:${userId}`,
      '1',
      'EX',
      10,
      'NX'
    );

    return result === 'OK';
  }

  async releaseRefreshLock(userId: string): Promise<void> {
    await this.redis.del(`lock:token-refresh:${userId}`);
  }

  async getAdminStats<T extends CacheValue = CacheValue>(): Promise<T | null> {
    return this.getJson<T>('admin:stats');
  }

  async setAdminStats(data: CacheValue, ttl = 300): Promise<void> {
    await this.setJson('admin:stats', data, ttl);
  }

  async invalidateAdminStats(): Promise<void> {
    await this.redis.del('admin:stats');
  }

  private async getJson<T>(key: string): Promise<T | null> {
    const value = await this.redis.get(key);

    if (value === null) {
      return null;
    }

    return JSON.parse(value) as T;
  }

  private async setJson(
    key: string,
    value: CacheValue,
    ttl: number
  ): Promise<void> {
    await this.redis.set(key, JSON.stringify(value), 'EX', ttl);
  }

  private async deleteByPattern(pattern: string): Promise<void> {
    let cursor = '0';
    const batchSize = 100;

    do {
      const [nextCursor, keys] = await this.redis.scan(
        cursor,
        'MATCH',
        pattern,
        'COUNT',
        batchSize
      );

      cursor = nextCursor;

      for (let index = 0; index < keys.length; index += batchSize) {
        const batch = keys.slice(index, index + batchSize);
        await this.redis.del(...batch);
      }
    } while (cursor !== '0');
  }
}
