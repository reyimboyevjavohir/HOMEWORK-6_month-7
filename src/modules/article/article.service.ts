import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { Article } from './entities/article.entity';
import { Tag } from '../tag/entities/tag.entity';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ArticleService {
  constructor(
    @InjectRepository(Article)
    private articleRepo: Repository<Article>,
    @InjectRepository(Tag)
    private tagRepo: Repository<Tag>,
    private configService: ConfigService,
  ) {}

  async create(
    createArticleDto: CreateArticleDto,
    file: Express.Multer.File,
    userId: number,
  ) {
    // Teglarni topish
    let foundedTags: Tag[] = [];
    if (createArticleDto.tags && createArticleDto.tags.length > 0) {
      foundedTags = await this.tagRepo.findBy({
        id: In(createArticleDto.tags),
      });

      if (foundedTags.length !== createArticleDto.tags.length) {
        throw new BadRequestException(
          "Bir yoki bir nechta teg topilmadi. Teglar ID larini tekshiring.",
        );
      }
    }

    const article = this.articleRepo.create({
      title: createArticleDto.title,
      content: createArticleDto.content,
      authorId: userId,
      tags: foundedTags,
    });

    // Fayl yuklash
    if (file) {
      const port = this.configService.get<number>('PORT', 4001);
      article.backgroundImage = `http://localhost:${port}/uploads/${file.filename}`;
    }

    return this.articleRepo.save(article);
  }

  async findAll(): Promise<Article[]> {
    return this.articleRepo.find({
      relations: ['author', 'tags'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Article> {
    const article = await this.articleRepo.findOne({
      where: { id },
      relations: ['author', 'tags'],
    });

    if (!article) {
      throw new NotFoundException(`ID=${id} bo'lgan maqola topilmadi`);
    }

    return article;
  }

  async update(
    id: number,
    updateArticleDto: UpdateArticleDto,
    file: Express.Multer.File,
    userId: number,
  ) {
    const article = await this.findOne(id);

    // Faqat muallif o'zgartira oladi
    if (article.authorId !== userId) {
      throw new ForbiddenException("Siz bu maqolani o'zgartira olmaysiz");
    }

    // Teglarni yangilash
    if (updateArticleDto.tags !== undefined) {
      if (updateArticleDto.tags.length > 0) {
        const foundedTags = await this.tagRepo.findBy({
          id: In(updateArticleDto.tags),
        });
        if (foundedTags.length !== updateArticleDto.tags.length) {
          throw new BadRequestException('Bir yoki bir nechta teg topilmadi');
        }
        article.tags = foundedTags;
      } else {
        article.tags = [];
      }
    }

    // Yangi fayl yuklash
    if (file) {
      // Eski faylni o'chirish
      if (article.backgroundImage) {
        const oldFilename = article.backgroundImage.split('/').pop();
        const oldFilePath = path.join('./uploads', oldFilename);
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }
      const port = this.configService.get<number>('PORT', 4001);
      article.backgroundImage = `http://localhost:${port}/uploads/${file.filename}`;
    }

    if (updateArticleDto.title) article.title = updateArticleDto.title;
    if (updateArticleDto.content) article.content = updateArticleDto.content;

    await this.articleRepo.save(article);

    return { message: 'Maqola muvaffaqiyatli yangilandi' };
  }

  async remove(id: number, userId: number) {
    const article = await this.findOne(id);

    // Faqat muallif o'chira oladi
    if (article.authorId !== userId) {
      throw new ForbiddenException("Siz bu maqolani o'chira olmaysiz");
    }

    // Soft delete - ma'lumotlar bazasida saqlanadi, lekin ko'rinmaydi
    await this.articleRepo.softDelete({ id });

    return { message: "Maqola muvaffaqiyatli o'chirildi (soft delete)" };
  }

  async restore(id: number, userId: number) {
    const article = await this.articleRepo.findOne({
      where: { id },
      withDeleted: true,
    });

    if (!article) {
      throw new NotFoundException(`ID=${id} bo'lgan maqola topilmadi`);
    }

    if (!article.deletedAt) {
      throw new BadRequestException('Bu maqola o\'chirilmagan');
    }

    if (article.authorId !== userId) {
      throw new ForbiddenException("Siz bu maqolani tiklashga huquqingiz yo'q");
    }

    await this.articleRepo.restore({ id });

    return { message: 'Maqola muvaffaqiyatli tiklandi' };
  }
}
