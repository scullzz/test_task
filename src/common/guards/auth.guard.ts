import { ROLES_KEY } from '@common/decorators/roles.decorator';
import { IUserSession } from '@modules/auth/interfaces/auth.interface';
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesService } from '@modules/roles/services/roles.service';
import { ROLES } from '@common/constants';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly rolesService: RolesService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const request = context.switchToHttp().getRequest();
    const user: IUserSession = request.user;

    if (!user) {
      throw new UnauthorizedException('User not authenticated');
    }

    if (!user.isVerified) {
      throw new UnauthorizedException('User is not verified');
    }

    // If no roles are required, allow access
    if (!requiredRoles?.length) {
      return true;
    }

    // Get user's roles
    const userRoles = await this.rolesService.getUserRoles(user.id);
    const userRoleNames = userRoles.map((role) => role.name.toLowerCase());

    // Super admin has access to everything
    if (userRoleNames.includes(ROLES.SUPER_ADMIN)) {
      return true;
    }

    // Check if user has any of the required roles
    const hasRequiredRole = requiredRoles.some((role) =>
      userRoleNames.includes(role.toLowerCase()),
    );

    if (!hasRequiredRole) {
      throw new UnauthorizedException('Insufficient role permissions');
    }

    return true;
  }
}
