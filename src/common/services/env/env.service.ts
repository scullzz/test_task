import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IsBooleanString, IsIn, IsNotEmpty, IsOptional, IsPort, IsString } from 'class-validator';
import { validate } from './env.validator';
import { Type } from 'class-transformer';

@Injectable()
export class EnvService {
  @IsOptional()
  @Type(() => Number)
  PORT: number = 5001;

  @IsIn(['development', 'production', 'test'])
  @IsNotEmpty()
  NODE_ENV: string = 'development';

  @IsNotEmpty()
  @IsString()
  DATABASE_URL: string;

  @IsNotEmpty()
  @IsString()
  JWT_ACCESS_TOKEN_SECRET: string;

  @IsNotEmpty()
  @IsString()
  JWT_REFRESH_TOKEN_SECRET: string;

  @IsNotEmpty()
  @IsString()
  JWT_ACCESS_TOKEN_EXPIRATION: string;

  @IsNotEmpty()
  @IsString()
  JWT_REFRESH_TOKEN_EXPIRATION: string;

  @IsNotEmpty()
  @IsString()
  MINIO_ENDPOINT: string;

  @IsNotEmpty()
  @IsPort()
  MINIO_PORT: string;

  @IsNotEmpty()
  @IsString()
  MINIO_ACCESS_KEY: string;

  @IsNotEmpty()
  @IsString()
  MINIO_SECRET_KEY: string;

  @IsNotEmpty()
  @IsString()
  MINIO_BUCKET: string;

  @IsBooleanString()
  MINIO_USE_SSL: string;

  constructor(private readonly config: ConfigService) {}

  get<T extends keyof EnvService>(key: T): EnvService[T] {
    return this.config.get(key);
  }
}

validate(process.env);
