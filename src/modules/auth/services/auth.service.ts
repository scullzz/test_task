import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { JWT_CONSTANTS } from '@common/constants';
import { PrismaService } from '@common/services/prisma/prisma.service';
import { ISigninDto, ISignupDto, ITokenPayload, ITokens } from '../interfaces/auth.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async signup(payload: ISignupDto): Promise<ITokens> {
    const login = payload.id.trim().toLowerCase();

    const exists = await this.prisma.users.findFirst({ where: { login, isDeleted: false } });
    if (exists) {
      throw new UnauthorizedException('User already exists');
    }

    const passwordHash = await bcrypt.hash(payload.password, 10);
    const user = await this.prisma.users.create({
      data: {
        login,
        password: passwordHash,
        role: 'user',
      },
    });

    return this.generateTokens(user.id, user.login, user.role);
  }

  async signin(payload: ISigninDto): Promise<ITokens> {
    const login = payload.id.trim().toLowerCase();

    const user = await this.prisma.users.findFirst({ where: { login, isDeleted: false } });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(payload.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.generateTokens(user.id, user.login, user.role);
  }

  async refreshTokens(refreshToken: string): Promise<ITokens> {
    let payload: ITokenPayload;

    try {
      payload = await this.jwtService.verifyAsync<ITokenPayload>(refreshToken, {
        secret: JWT_CONSTANTS.REFRESH_TOKEN_SECRET,
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (payload.tokenType !== 'refresh') {
      throw new UnauthorizedException('Invalid refresh token type');
    }

    const tokenInDb = await this.prisma.refreshToken.findFirst({
      where: {
        token: refreshToken,
        sessionId: payload.sessionId,
        userId: payload.userId,
        isDeleted: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (!tokenInDb) {
      throw new UnauthorizedException('Refresh token is expired or revoked');
    }

    const session = await this.prisma.userSessions.findFirst({
      where: {
        sessionId: payload.sessionId,
        userId: payload.userId,
        isActive: true,
        isDeleted: false,
      },
    });

    if (!session) {
      throw new UnauthorizedException('Session is not active');
    }

    await this.prisma.refreshToken.update({
      where: { id: tokenInDb.id },
      data: { isDeleted: true },
    });

    return this.generateTokens(payload.userId, payload.login, payload.role, payload.sessionId);
  }

  async logout(userId: string, sessionId: string): Promise<{ success: boolean }> {
    await this.prisma.$transaction(async (trx) => {
      await trx.userSessions.updateMany({
        where: { userId, sessionId, isDeleted: false },
        data: {
          isActive: false,
          isDeleted: true,
          lastActivity: new Date(),
        },
      });

      await trx.refreshToken.updateMany({
        where: { userId, sessionId, isDeleted: false },
        data: {
          isDeleted: true,
        },
      });
    });

    return { success: true };
  }

  async info(userId: string): Promise<{ id: string; login: string }> {
    const user = await this.prisma.users.findFirst({
      where: { id: userId, isDeleted: false },
      select: { id: true, login: true },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return { id: user.id, login: user.login };
  }

  async validateSession(sessionId: string): Promise<boolean> {
    const session = await this.prisma.userSessions.findFirst({
      where: { sessionId, isActive: true, isDeleted: false },
    });

    return Boolean(session);
  }

  private async generateTokens(
    userId: string,
    login: string,
    role: string,
    existingSessionId?: string,
  ): Promise<ITokens> {
    const sessionId = existingSessionId || uuidv4();
    const payloadBase = { userId, login, role, sessionId };

    if (!existingSessionId) {
      await this.prisma.userSessions.create({
        data: {
          userId,
          sessionId,
          isActive: true,
          lastActivity: new Date(),
        },
      });
    } else {
      await this.prisma.userSessions.updateMany({
        where: { userId, sessionId, isDeleted: false },
        data: { isActive: true, lastActivity: new Date() },
      });
    }

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { ...payloadBase, tokenType: 'access' },
        {
          secret: JWT_CONSTANTS.ACCESS_TOKEN_SECRET,
          expiresIn: JWT_CONSTANTS.ACCESS_TOKEN_EXPIRATION as any,
        },
      ),
      this.jwtService.signAsync(
        { ...payloadBase, tokenType: 'refresh' },
        {
          secret: JWT_CONSTANTS.REFRESH_TOKEN_SECRET,
          expiresIn: JWT_CONSTANTS.REFRESH_TOKEN_EXPIRATION as any,
        },
      ),
    ]);

    await this.prisma.refreshToken.create({
      data: {
        userId,
        sessionId,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return {
      accessToken,
      refreshToken,
    };
  }
}
