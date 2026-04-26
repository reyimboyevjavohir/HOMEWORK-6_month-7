import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ArticleService } from './article.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { Article } from './entities/article.entity';
import { JwtGuard, JwtPayload } from '../../common/guards/jwt.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ParsePositiveIntPipe } from '../../common/pipes/parse-positive-int.pipe';
import { FileSizeValidationPipe } from '../../common/pipes/file-size-validation.pipe';
import { multerConfig } from '../../common/config/multer.config';

@ApiTags('Articles')
@Controller('article')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  @Post()
  @UseGuards(JwtGuard)
  @ApiBearerAuth('JWT-auth')
  @UseInterceptors(FileInterceptor('backgroundImage', multerConfig))
  @ApiOperation({ summary: 'Yangi maqola yaratish (fayl yuklash bilan)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Maqola ma\'lumotlari va fon rasmi',
    schema: {
      type: 'object',
      required: ['title', 'content'],
      properties: {
        title: {
          type: 'string',
          example: 'NestJS bilan REST API',
          description: 'Maqola sarlavhasi',
        },
        content: {
          type: 'string',
          example: 'Maqola matni bu yerda...',
          description: 'Maqola matni',
        },
        tags: {
          type: 'array',
          items: { type: 'number' },
          example: [1, 2],
          description: 'Teg ID lari (ixtiyoriy)',
        },
        backgroundImage: {
          type: 'string',
          format: 'binary',
          description: 'Fon rasmi (jpeg, png, webp - max 5MB)',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Maqola yaratildi', type: Article })
  @ApiResponse({ status: 400, description: "Noto'g'ri ma'lumot" })
  @ApiResponse({ status: 401, description: 'Token yo\'q yoki yaroqsiz' })
  create(
    @Body() createArticleDto: CreateArticleDto,
    @UploadedFile(new FileSizeValidationPipe(5, ['image/jpeg', 'image/png', 'image/webp']))
    file: Express.Multer.File,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.articleService.create(createArticleDto, file, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Barcha maqolalarni olish' })
  @ApiResponse({
    status: 200,
    description: "Maqolalar ro'yxati (author va tags bilan)",
    type: [Article],
  })
  findAll() {
    return this.articleService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Bitta maqolani ID orqali olish' })
  @ApiParam({ name: 'id', example: 1, description: 'Maqola ID si' })
  @ApiResponse({ status: 200, description: 'Maqola topildi', type: Article })
  @ApiResponse({ status: 404, description: 'Maqola topilmadi' })
  findOne(@Param('id', ParsePositiveIntPipe) id: number) {
    return this.articleService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtGuard)
  @ApiBearerAuth('JWT-auth')
  @UseInterceptors(FileInterceptor('backgroundImage', multerConfig))
  @ApiOperation({ summary: 'Maqolani yangilash (faqat muallif)' })
  @ApiConsumes('multipart/form-data')
  @ApiParam({ name: 'id', example: 1, description: 'Maqola ID si' })
  @ApiBody({
    description: 'Yangilanuvchi maqola ma\'lumotlari',
    schema: {
      type: 'object',
      properties: {
        title: { type: 'string', example: 'Yangilangan sarlavha' },
        content: { type: 'string', example: 'Yangilangan matn' },
        tags: {
          type: 'array',
          items: { type: 'number' },
          example: [1, 3],
        },
        backgroundImage: {
          type: 'string',
          format: 'binary',
          description: 'Yangi fon rasmi (ixtiyoriy)',
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Maqola yangilandi' })
  @ApiResponse({ status: 401, description: 'Token yo\'q yoki yaroqsiz' })
  @ApiResponse({ status: 403, description: 'Siz bu maqolani o\'zgartira olmaysiz' })
  @ApiResponse({ status: 404, description: 'Maqola topilmadi' })
  update(
    @Param('id', ParsePositiveIntPipe) id: number,
    @Body() updateArticleDto: UpdateArticleDto,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.articleService.update(id, updateArticleDto, file, user.id);
  }

  @Delete(':id')
  @UseGuards(JwtGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: "Maqolani o'chirish - Soft Delete (faqat muallif)" })
  @ApiParam({ name: 'id', example: 1, description: 'Maqola ID si' })
  @ApiResponse({ status: 200, description: "Maqola o'chirildi (soft delete)" })
  @ApiResponse({ status: 401, description: 'Token yo\'q yoki yaroqsiz' })
  @ApiResponse({ status: 403, description: 'Siz bu maqolani o\'chira olmaysiz' })
  @ApiResponse({ status: 404, description: 'Maqola topilmadi' })
  remove(
    @Param('id', ParsePositiveIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.articleService.remove(id, user.id);
  }

  @Post(':id/restore')
  @UseGuards(JwtGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: "O'chirilgan maqolani tiklash (faqat muallif)" })
  @ApiParam({ name: 'id', example: 1, description: 'Maqola ID si' })
  @ApiResponse({ status: 200, description: 'Maqola tiklandi' })
  @ApiResponse({ status: 401, description: 'Token yo\'q yoki yaroqsiz' })
  @ApiResponse({ status: 403, description: 'Huquq yo\'q' })
  restore(
    @Param('id', ParsePositiveIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.articleService.restore(id, user.id);
  }
}
