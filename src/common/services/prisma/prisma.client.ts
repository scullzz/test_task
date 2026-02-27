import { PrismaClient } from '@prisma/client';

export class ExtendedPrismaClient extends PrismaClient {
  public constructor(options?: ConstructorParameters<typeof PrismaClient>[0]) {
    super({
      log: ['error', 'warn'],
      errorFormat: 'minimal',
      ...options,
    });
  }
}
