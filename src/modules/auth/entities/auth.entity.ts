import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Article } from '../../article/entities/article.entity';

@Entity('users')
export class User {
  @ApiProperty({ example: 1, description: 'Foydalanuvchi ID si' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'user@gmail.com', description: 'Email manzil' })
  @Column({ unique: true })
  email: string;

  @Column({ select: false })
  password: string;

  @ApiProperty({
    example: 'ali_karimov',
    description: 'Foydalanuvchi nomi',
    nullable: true,
  })
  @Column({ nullable: true })
  username: string;

  @ApiProperty({
    example: '1234',
    description: 'OTP tasdiqlash kodi',
    nullable: true,
  })
  @Column({ type: 'varchar', nullable: true, default: null })
  otp: string | null;

  @ApiProperty({ example: false, description: 'Akkaunt faolligi' })
  @Column({ default: false })
  isActive: boolean;

  @ApiProperty({
    description: 'Foydalanuvchi maqolalari',
    type: () => [Article],
  })
  @OneToMany(() => Article, (article) => article.author)
  articles: Article[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
