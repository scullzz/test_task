import {
  ForbiddenException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { extname } from 'path';
import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '@common/services/prisma/prisma.service';
import { MinioClientService } from '@common/services/minio/minio.service';
import { MINIO_BUCKET } from '@common/env';
import { BufferedFile } from './interfaces';
import { IUserSession } from '@modules/auth/interfaces/auth.interface';

@Injectable()
export class FilesService implements OnModuleInit {
  @Inject()
  private readonly minioClientService: MinioClientService;

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.minioClientService.makeBucket(MINIO_BUCKET || 'files');
  }

  async upload(file: BufferedFile, user: IUserSession) {
    if (!file) {
      throw new ForbiddenException('File is required');
    }

    if (file.buffer.length / 1_000_000 > 40) {
      throw new ForbiddenException('File size exceeds 40MB');
    }

    const originalName = file.originalname;
    const extension = extname(originalName).replace('.', '').toLowerCase() || 'unknown';
    const objectName = `${uuidv4()}-${originalName}`;

    try {
      await this.minioClientService.upload(MINIO_BUCKET || 'files', objectName, file.buffer);

      return this.prisma.files.create({
        data: {
          name: originalName,
          extension,
          mimeType: file.mimetype,
          size: file.buffer.length,
          bucketName: MINIO_BUCKET || 'files',
          objectName,
          createdById: user.userId,
        },
      });
    } catch (error) {
      throw new InternalServerErrorException('File upload failed', error?.message);
    }
  }

  async list(listSize?: string, page?: string) {
    const take = Number(listSize) > 0 ? Number(listSize) : 10;
    const pageNum = Number(page) > 0 ? Number(page) : 1;

    const [items, total] = await Promise.all([
      this.prisma.files.findMany({
        where: { isDeleted: false },
        orderBy: { createdAt: 'desc' },
        take,
        skip: (pageNum - 1) * take,
      }),
      this.prisma.files.count({ where: { isDeleted: false } }),
    ]);

    return {
      page: pageNum,
      list_size: take,
      total,
      items,
    };
  }

  async getById(id: string) {
    const file = await this.prisma.files.findFirst({ where: { id, isDeleted: false } });
    if (!file) {
      throw new NotFoundException('File not found');
    }

    return file;
  }

  async download(id: string, response: Response): Promise<void> {
    const file = await this.prisma.files.findFirst({ where: { id, isDeleted: false } });

    if (!file) {
      throw new NotFoundException('File not found');
    }

    const stream = await this.minioClientService.client.getObject(file.bucketName, file.objectName);

    response
      .status(200)
      .header('Content-Type', file.mimeType)
      .header('Content-Length', `${file.size}`)
      .header('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`);

    stream.pipe(response);
  }

  async delete(id: string) {
    const file = await this.prisma.files.findFirst({ where: { id, isDeleted: false } });

    if (!file) {
      throw new NotFoundException('File not found');
    }

    await this.minioClientService.delete(file.objectName, file.bucketName);

    await this.prisma.files.update({
      where: { id: file.id },
      data: { isDeleted: true },
    });

    return { success: true };
  }

  async update(id: string, file: BufferedFile, user: IUserSession) {
    const current = await this.prisma.files.findFirst({ where: { id, isDeleted: false } });

    if (!current) {
      throw new NotFoundException('File not found');
    }

    await this.minioClientService.delete(current.objectName, current.bucketName);

    const originalName = file.originalname;
    const extension = extname(originalName).replace('.', '').toLowerCase() || 'unknown';
    const objectName = `${uuidv4()}-${originalName}`;

    await this.minioClientService.upload(MINIO_BUCKET || 'files', objectName, file.buffer);

    return this.prisma.files.update({
      where: { id: current.id },
      data: {
        name: originalName,
        extension,
        mimeType: file.mimetype,
        size: file.buffer.length,
        bucketName: MINIO_BUCKET || 'files',
        objectName,
        createdById: user.userId,
      },
    });
  }
}
