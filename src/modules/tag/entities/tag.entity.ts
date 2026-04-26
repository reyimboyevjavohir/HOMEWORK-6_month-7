import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Article } from '../../article/entities/article.entity';

@Entity('tags')
export class Tag {
  @ApiProperty({ example: 1, description: 'Tag ID si' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'NestJS', description: 'Tag nomi' })
  @Column({ unique: true })
  name: string;

  @ApiProperty({
    example: '#3498db',
    description: 'Tag rangi (hex kod)',
    nullable: true,
  })
  @Column({ nullable: true })
  color: string;

  @ManyToMany(() => Article, (article) => article.tags)
  articles: Article[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
