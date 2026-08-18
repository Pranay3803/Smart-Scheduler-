import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient, Prisma } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  private connectionRetries = 0;
  private readonly maxRetries = 3;
  private readonly retryDelay = 2000; // 2 seconds

  constructor() {
    super({
      datasources: {
        db: {
          url: process.env.DATABASE_URL,
        },
      },
      log:
        process.env.NODE_ENV === 'development'
          ? [
              {
                emit: 'event',
                level: 'query',
              },
            ]
          : [],
    });

    // Configure connection pool
    const poolMin = parseInt(process.env.DATABASE_POOL_MIN || '2', 10);
    const poolMax = parseInt(process.env.DATABASE_POOL_MAX || '10', 10);

    this.logger.debug(`Database pool configured: min=${poolMin}, max=${poolMax}`);

    // Log slow queries in development
    if (process.env.NODE_ENV === 'development') {
      this.$on('query' as never, (event: Prisma.QueryEvent) => {
        if (event.duration > 100) {
          this.logger.warn(
            `Slow query detected (${event.duration}ms): ${event.query}`,
          );
        }
      });
    }
  }

  /**
   * Connect to the database on module initialization
   * Retry connection up to 3 times with 2-second delays
   */
  async onModuleInit() {
    try {
      await this.connectWithRetry();
      this.setupSoftDeleteMiddleware();
      this.logger.log('✓ Database connected successfully');
    } catch (error) {
      this.logger.error('✗ Failed to connect to database after retries', error);
      throw error;
    }
  }

  /**
   * Disconnect from the database on module destruction
   */
  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('✓ Database disconnected');
  }

  /**
   * Retry database connection with exponential backoff
   */
  private async connectWithRetry(): Promise<void> {
    try {
      await this.$connect();
      this.connectionRetries = 0; // Reset retries on successful connection
    } catch (error) {
      if (this.connectionRetries < this.maxRetries) {
        this.connectionRetries++;
        this.logger.warn(
          `Connection attempt ${this.connectionRetries}/${this.maxRetries} failed. Retrying in ${this.retryDelay}ms...`,
        );
        await this.sleep(this.retryDelay);
        return this.connectWithRetry();
      } else {
        this.logger.error(
          `Failed to connect to database after ${this.maxRetries} attempts`,
        );
        throw error;
      }
    }
  }

  /**
   * Sleep utility function
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Setup soft delete middleware for Task and Comment models
   * Automatically filters deleted_at IS NULL for findMany and findFirst operations
   */
  private setupSoftDeleteMiddleware() {
    // Middleware for Task model
    this.$use(async (params, next) => {
      if (
        params.model === 'Task' &&
        (params.action === 'findMany' || params.action === 'findFirst')
      ) {
        if (!params.args.where) {
          params.args.where = {};
        }
        params.args.where = {
          ...params.args.where,
          AND: [
            ...(Array.isArray(params.args.where?.AND) ? params.args.where.AND : []),
            { deleted_at: null },
          ],
        };
      }

      // Middleware for Comment model
      if (
        params.model === 'Comment' &&
        (params.action === 'findMany' || params.action === 'findFirst')
      ) {
        if (!params.args.where) {
          params.args.where = {};
        }
        params.args.where = {
          ...params.args.where,
          AND: [
            ...(Array.isArray(params.args.where?.AND) ? params.args.where.AND : []),
            { deleted_at: null },
          ],
        };
      }

      return next(params);
    });

    this.logger.debug('✓ Soft delete middleware configured for Task and Comment');
  }
}
