import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, IsOptional, Matches } from 'class-validator';

export class CreateTagDto {
  @ApiProperty({
    example: 'NestJS',
    description: 'Tag nomi (unikal bo\'lishi kerak)',
    maxLength: 50,
  })
  @IsString({ message: 'Tag nomi string bo\'lishi kerak' })
  @IsNotEmpty({ message: 'Tag nomi bo\'sh bo\'lmasligi kerak' })
  @MaxLength(50, { message: 'Tag nomi 50 ta belgidan oshmasligi kerak' })
  name: string;

  @ApiProperty({
    example: '#3498db',
    description: 'Tag rangi hex formatida',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, {
    message: 'Rang hex formatida bo\'lishi kerak (#fff yoki #ffffff)',
  })
  color?: string;
}
