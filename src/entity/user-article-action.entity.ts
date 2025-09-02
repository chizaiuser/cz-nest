import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class UserArticleAction {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: string; // 这里简化为string，实际项目中可能需要关联User实体

  @Column()
  articleId: number;

  @Column({ default: false })
  liked: boolean;

  @Column({ default: false })
  collected: boolean;

  @Column({ nullable: true })
  likeTime: string;

  @Column({ nullable: true })
  collectTime: string;
}