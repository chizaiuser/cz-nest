import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { Rank } from './rank.entity';
import { Tag } from './tag.entity';

@Entity()
export class Blog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column()
  date: string;

  @Column()
  category: string;

  @Column()
  excerpt: string;

  @Column()
  image: string;

  @Column()
  shares: number;

  @Column()
  viewerNum: number;

  // 添加新字段
  @Column()
  author: string;

  @Column({ default: 0 })
  viewCount: number;

  @Column({ default: 0 })
  collectCount: number;

  @Column({ default: 0 })
  likeCount: number;

  @Column('text')
  content: string;

  @Column()
  summary: string;

  @Column('simple-json', { nullable: true })
  toc: Array<{ id: string; title: string; level: number }>;

  @Column('simple-array')
  tags: string[];

  @OneToMany(() => Rank, (rank: Rank) => rank.blog, { cascade: true })
  list: Rank[];

  @ManyToMany(() => Tag)
  @JoinTable()
  tagEntities: Tag[];
}