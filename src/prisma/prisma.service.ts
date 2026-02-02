import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  private prisma: PrismaClient;

  constructor() {
    // Prisma 7 requires DATABASE_URL to be set as an environment variable
    // Set it from ConfigService before creating the client
    if (!process.env.DATABASE_URL) {
      process.env.DATABASE_URL = process.env.DATABASE_URL;
    }

    // Create base Prisma client with soft delete extension
    const basePrisma = new PrismaClient({
      log:
        process.env.NODE_ENV === 'development'
          ? ['query', 'info', 'warn', 'error']
          : ['warn', 'error'],
      errorFormat: 'pretty',
    });

    // Apply soft delete extension using Prisma Client Extensions
    this.prisma = basePrisma;
  }

  // Expose Prisma client methods
  get $connect() {
    return this.prisma.$connect.bind(this.prisma);
  }

  get $disconnect() {
    return this.prisma.$disconnect.bind(this.prisma);
  }

  get $transaction() {
    return this.prisma.$transaction.bind(this.prisma);
  }

  get $queryRaw() {
    return this.prisma.$queryRaw.bind(this.prisma);
  }

  get $executeRaw() {
    return this.prisma.$executeRaw.bind(this.prisma);
  }

  // Expose all Prisma models
  get drug() {
    return this.prisma.drug;
  }

  get drugAlias() {
    return this.prisma.drugAlias;
  }

  get inventory() {
    return this.prisma.inventory;
  }

  get pharmacy() {
    return this.prisma.pharmacy;
  }

  get user() {
    return this.prisma.user;
  }

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('Database connection established successfully');
    } catch (error) {
      this.logger.error('Failed to connect to database', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('Database connection closed');
  }
}
