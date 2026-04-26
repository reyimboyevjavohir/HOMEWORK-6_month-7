import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { TagService } from './tag.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { Tag } from './entities/tag.entity';
import { JwtGuard } from '../../common/guards/jwt.guard';
import { ParsePositiveIntPipe } from '../../common/pipes/parse-positive-int.pipe';

@ApiTags('Tags')
@Controller('tag')
export class TagController {
  constructor(private readonly tagService: TagService) {}

  @Post()
  @UseGuards(JwtGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Yangi teg yaratish' })
  @ApiResponse({ status: 201, description: 'Teg yaratildi', type: Tag })
  @ApiResponse({ status: 409, description: 'Bu nomli teg allaqachon mavjud' })
  @ApiResponse({ status: 401, description: 'Token yo\'q yoki yaroqsiz' })
  create(@Body() createTagDto: CreateTagDto) {
    return this.tagService.create(createTagDto);
  }

  @Get()
  @ApiOperation({ summary: 'Barcha teglarni olish' })
  @ApiResponse({ status: 200, description: "Teglar ro'yxati", type: [Tag] })
  findAll() {
    return this.tagService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Bitta tegni ID orqali olish' })
  @ApiParam({ name: 'id', example: 1, description: 'Teg ID si' })
  @ApiResponse({ status: 200, description: 'Teg topildi', type: Tag })
  @ApiResponse({ status: 404, description: 'Teg topilmadi' })
  findOne(@Param('id', ParsePositiveIntPipe) id: number) {
    return this.tagService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Tegni yangilash' })
  @ApiParam({ name: 'id', example: 1, description: 'Teg ID si' })
  @ApiResponse({ status: 200, description: 'Teg yangilandi', type: Tag })
  @ApiResponse({ status: 401, description: 'Token yo\'q yoki yaroqsiz' })
  @ApiResponse({ status: 404, description: 'Teg topilmadi' })
  update(
    @Param('id', ParsePositiveIntPipe) id: number,
    @Body() updateTagDto: UpdateTagDto,
  ) {
    return this.tagService.update(id, updateTagDto);
  }

  @Delete(':id')
  @UseGuards(JwtGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: "Tegni o'chirish" })
  @ApiParam({ name: 'id', example: 1, description: 'Teg ID si' })
  @ApiResponse({ status: 200, description: "Teg o'chirildi" })
  @ApiResponse({ status: 401, description: 'Token yo\'q yoki yaroqsiz' })
  @ApiResponse({ status: 404, description: 'Teg topilmadi' })
  remove(@Param('id', ParsePositiveIntPipe) id: number) {
    return this.tagService.remove(id);
  }
}
