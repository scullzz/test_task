import { AuthModule } from '@modules/auth/auth.module';
import { FilesModule } from '@modules/files/files.module';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EnvModule } from './common/services/env/env.module';
import { PrismaModule } from './common/services/prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    EnvModule,
    PrismaModule,
    AuthModule,
    FilesModule,
  ],
})
export class AppModule { }
