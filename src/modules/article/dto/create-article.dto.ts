import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateArticleDto {
  @ApiProperty({
    example: 'NestJS bilan REST API yaratish',
    description: 'Maqola sarlavhasi',
    minLength: 3,
    maxLength: 200,
  })
  @IsString({ message: 'Sarlavha string bo\'lishi kerak' })
  @IsNotEmpty({ message: 'Sarlavha bo\'sh bo\'lmasligi kerak' })
  @MinLength(3, { message: 'Sarlavha kamida 3 ta belgidan iborat bo\'lishi kerak' })
  @MaxLength(200, { message: 'Sarlavha 200 ta belgidan oshmasligi kerak' })
  title: string;

  @ApiProperty({
    example: 'Bu maqolada NestJS frameworki bilan REST API yaratishni o\'rganamiz...',
    description: 'Maqola matni',
    minLength: 10,
  })
  @IsString({ message: 'Maqola matni string bo\'lishi kerak' })
  @IsNotEmpty({ message: 'Maqola matni bo\'sh bo\'lmasligi kerak' })
  @MinLength(10, { message: 'Maqola matni kamida 10 ta belgidan iborat bo\'lishi kerak' })
  content: string;

  @ApiProperty({
    example: [1, 2, 3],
    description: 'Teg ID lari ro\'yxati',
    type: [Number],
    required: false,
  })
  @IsOptional()
  @IsArray({ message: 'Teglar array ko\'rinishida bo\'lishi kerak' })
  @IsNumber({}, { each: true, message: 'Har bir teg ID si raqam bo\'lishi kerak' })
  @Type(() => Number)
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map(Number);
    }
    return value;
  })
  tags?: number[];
}

export class ArticleFileDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Maqola fon rasmi (jpeg, png, webp - max 5MB)',
    required: false,
  })
  backgroundImage?: Express.Multer.File;
}
