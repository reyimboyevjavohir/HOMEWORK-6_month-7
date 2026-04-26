import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../auth/entities/auth.entity';
import { Tag } from '../../tag/entities/tag.entity';

@Entity('articles')
export class Article {
  @ApiProperty({ example: 1, description: 'Maqola ID si' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Mening maqolam', description: 'Maqola sarlavhasi' })
  @Column()
  title: string;

  @ApiProperty({
    example: 'Bu yerda maqola matni...',
    description: 'Maqola matni',
  })
  @Column('text')
  content: string;

  @ApiProperty({
    example: 'http://localhost:4001/uploads/image.jpg',
    description: 'Fon rasm URL manzili',
    nullable: true,
  })
  @Column({ nullable: true })
  backgroundImage: string;

  @ApiProperty({ description: 'Maqola muallifi', type: () => User })
  @ManyToOne(() => User, (user) => user.articles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'authorId' })
  author: User;

  @Column({ nullable: true })
  authorId: number;

  @ApiProperty({ description: 'Maqola teglari', type: () => [Tag] })
  @ManyToMany(() => Tag, (tag) => tag.articles, { cascade: true })
  @JoinTable({
    name: 'article_tags',
    joinColumn: { name: 'articleId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'tagId', referencedColumnName: 'id' },
  })
  tags: Tag[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Soft delete uchun
  @DeleteDateColumn()
  deletedAt: Date;
}
