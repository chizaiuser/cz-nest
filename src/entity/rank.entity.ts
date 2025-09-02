import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { Blog } from './blog.entity';

@Entity()
export class Rank {
  @PrimaryGeneratedColumn()
  rankId: number;

  @Column()
  title: string;

  @Column()
  createTime: string;

  @Column()
  isHot: boolean;

  @ManyToOne(() => Blog, blog => blog.list)
  blog: Blog;
}