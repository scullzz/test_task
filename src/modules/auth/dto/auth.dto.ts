import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class SignupDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'User identifier (email or phone)',
  })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({
    example: 'StrongPassword123',
    description: 'User password',
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}

export class SigninDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'User identifier (email or phone)',
  })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({
    example: 'StrongPassword123',
    description: 'User password',
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}

export class RefreshTokenDto {
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description: 'Refresh token from previous signin/signup response',
  })
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}

export class TokensResponseDto {
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken: string;

  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  refreshToken: string;
}

export class InfoResponseDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'Current authorized user id (email or phone)',
  })
  id: string;
}

export class SuccessResponseDto {
  @ApiProperty({ example: true })
  success: boolean;
}
