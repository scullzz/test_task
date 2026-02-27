import { Controller, Delete, Get, Param, Post, Put, Query, Res, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { User } from '@common/decorators/user.decorator';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { IUserSession } from '@modules/auth/interfaces/auth.interface';
import { FilesService } from './files.service';
import { BufferedFile } from './interfaces';
import { FileListQueryDto, FileUploadBodyDto, SuccessFileResponseDto } from './dto/files.dto';

@ApiTags('Files')
@ApiBearerAuth()
@Controller('file')
@UseGuards(JwtAuthGuard)
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload new file' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: FileUploadBodyDto })
  @UseInterceptors(FileInterceptor('file'))
  upload(@UploadedFile() file: BufferedFile, @User() user: IUserSession) {
    return this.filesService.upload(file, user);
  }

  @Get('list')
  @ApiOperation({ summary: 'List files with pagination' })
  @ApiQuery({ name: 'list_size', required: false, type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  list(@Query() query: FileListQueryDto) {
    const listSize = query.list_size ? String(query.list_size) : undefined;
    const page = query.page ? String(query.page) : undefined;
    return this.filesService.list(listSize, page);
  }

  @Delete('delete/:id')
  @ApiOperation({ summary: 'Delete file by id' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ type: SuccessFileResponseDto })
  remove(@Param('id') id: string) {
    return this.filesService.delete(id);
  }

  @Get('download/:id')
  @ApiOperation({ summary: 'Download file by id' })
  @ApiParam({ name: 'id', type: String })
  download(@Param('id') id: string, @Res() response: Response) {
    return this.filesService.download(id, response);
  }

  @Put('update/:id')
  @ApiOperation({ summary: 'Replace existing file by id' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: FileUploadBodyDto })
  @ApiParam({ name: 'id', type: String })
  @UseInterceptors(FileInterceptor('file'))
  update(@Param('id') id: string, @UploadedFile() file: BufferedFile, @User() user: IUserSession) {
    return this.filesService.update(id, file, user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get file metadata by id' })
  @ApiParam({ name: 'id', type: String })
  byId(@Param('id') id: string) {
    return this.filesService.getById(id);
  }
}
