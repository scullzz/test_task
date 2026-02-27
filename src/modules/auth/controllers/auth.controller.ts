import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { User } from '@common/decorators/user.decorator';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import {
  InfoResponseDto,
  RefreshTokenDto,
  SigninDto,
  SignupDto,
  SuccessResponseDto,
  TokensResponseDto,
} from '../dto/auth.dto';
import { IUserSession } from '../interfaces/auth.interface';
import { AuthService } from '../services/auth.service';

@ApiTags('Auth')
@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/signup')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({ type: SignupDto })
  @ApiOkResponse({ type: TokensResponseDto })
  signup(@Body() payload: SignupDto) {
    return this.authService.signup(payload);
  }

  @Post('/signin')
  @ApiOperation({ summary: 'Sign in and get token pair' })
  @ApiBody({ type: SigninDto })
  @ApiOkResponse({ type: TokensResponseDto })
  signin(@Body() payload: SigninDto) {
    return this.authService.signin(payload);
  }

  @Post('/signin/new_token')
  @ApiOperation({ summary: 'Refresh access token by refresh token' })
  @ApiBody({ type: RefreshTokenDto })
  @ApiOkResponse({ type: TokensResponseDto })
  newToken(@Body() payload: RefreshTokenDto) {
    return this.authService.refreshTokens(payload.refreshToken);
  }

  @Get('/info')
  @ApiOperation({ summary: 'Get current user id' })
  @ApiBearerAuth()
  @ApiOkResponse({ type: InfoResponseDto })
  @UseGuards(JwtAuthGuard)
  info(@User() user: IUserSession) {
    return this.authService.info(user.userId);
  }

  @Get('/logout')
  @ApiOperation({ summary: 'Logout current device/session' })
  @ApiBearerAuth()
  @ApiOkResponse({ type: SuccessResponseDto })
  @UseGuards(JwtAuthGuard)
  logout(@User() user: IUserSession) {
    return this.authService.logout(user.userId, user.sessionId);
  }
}
