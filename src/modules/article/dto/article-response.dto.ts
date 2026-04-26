import { ApiProperty } from '@nestjs/swagger';

export class ArticleResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'NestJS bilan REST API yaratish' })
  title: string;

  @ApiProperty({ example: 'Maqola matni...' })
  content: string;

  @ApiProperty({
    example: 'http://localhost:4001/uploads/image.jpg',
    nullable: true,
  })
  backgroundImage: string | null;

  @ApiProperty()
  author: {
    id: number;
    email: string;
    username: string;
  };

  @ApiProperty({ type: [Object] })
  tags: Array<{ id: number; name: string; color: string }>;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
