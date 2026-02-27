import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';

export class FileListQueryDto {
  @ApiPropertyOptional({
    example: 10,
    description: 'Items per page (default 10)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  list_size?: number;

  @ApiPropertyOptional({
    example: 1,
    description: 'Page number (default 1)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;
}

export class FileUploadBodyDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
  })
  file: any;
}

export class SuccessFileResponseDto {
  @ApiProperty({ example: true })
  success: boolean;
}
