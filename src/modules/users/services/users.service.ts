import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { IPagination } from '@common/interfaces/pagination.interface';
import { PrismaService } from '@common/services/prisma/prisma.service';
import { IUserSession } from '@modules/auth/interfaces/auth.interface';
import { Prisma } from '@prisma/client';
import { ICreateUserDto, IUpdateUserDto } from '../interfaces/user.interface';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(payload: IPagination) {
    const { limit = 10, page = 1, search, sortBy, order = 'asc' } = payload;

    const select = {
      id: true,
      login: true,
      role: true,
      createdAt: true,
    };

    const where: Prisma.UsersWhereInput = search
      ? {
        isDeleted: false,
        OR: [
          { login: { contains: search } },
          { role: { contains: search } },
        ],
      }
      : { isDeleted: false };

    const allowedSort = ['id', 'login', 'role', 'createdAt'] as const;
    const sortField = sortBy && allowedSort.includes(sortBy as (typeof allowedSort)[number])
      ? sortBy
      : 'createdAt';
    const sort = { [sortField]: order };

    const [users, total] = await Promise.all([
      this.prisma.users.findMany({
        take: limit,
        skip: limit * (page - 1),
        where,
        select,
        orderBy: sort,
      }),
      this.prisma.users.count({ where }),
    ]);

    return {
      data: users,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string) {
    const user = await this.prisma.users.findFirst({
      where: { id, isDeleted: false },
      select: {
        id: true,
        login: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  async create(data: ICreateUserDto) {
    const login = data.login.trim().toLowerCase();
    const existingUser = await this.prisma.users.findFirst({
      where: { login, isDeleted: false },
    });

    if (existingUser) {
      throw new BadRequestException('id/login already exists');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const user = await this.prisma.users.create({
      data: {
        login,
        password: passwordHash,
        role: data.role || 'user',
      },
    });
    return {
      id: user.id,
      login: user.login,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  async update(id: string, data: IUpdateUserDto, createUser: IUserSession) {
    const existingUser = await this.prisma.users.findFirst({
      where: { id, isDeleted: false },
    });

    if (!existingUser) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    if (data.login) {
      const loginUser = await this.prisma.users.findFirst({
        where: { login: data.login.toLowerCase(), isDeleted: false },
      });

      if (loginUser && loginUser.id !== id) {
        throw new BadRequestException('id/login already exists');
      }
    }

    const updateData: Prisma.UsersUpdateInput = {
      updatedAt: new Date(),
    };

    if (data.login) {
      updateData.login = data.login.toLowerCase();
    }
    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 10);
    }
    if (data.role) {
      updateData.role = data.role;
    }

    const user = await this.prisma.users.update({
      where: { id },
      data: updateData,
    });

    return {
      id: user.id,
      login: user.login,
      role: user.role,
      updatedAt: user.updatedAt,
      updatedBy: createUser.userId,
    };
  }

  async delete(id: string, user: IUserSession): Promise<{ message: string }> {
    const exists = await this.prisma.users.findFirst({
      where: { id, isDeleted: false },
    });
    if (!exists) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    await this.prisma.users.update({
      where: { id },
      data: {
        isDeleted: true,
        updatedAt: new Date(),
      },
    });
    return { message: `User ${id} deleted by ${user.userId}` };
  }
}
