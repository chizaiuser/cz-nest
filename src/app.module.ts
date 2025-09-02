import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as dotenv from 'dotenv';
import { Blog } from './entity/blog.entity';
import { Rank } from './entity/rank.entity';
import { BlogService } from './service/blog.service';
import { BlogController, ArticleController } from './controller/blog.controller';
import { Tag } from './entity/tag.entity';
import { UserArticleAction } from './entity/user-article-action.entity';
import { User } from './entity/user.entity';
import { AuthService } from './service/auth.service';
import { AuthController } from './controller/auth.controller';
dotenv.config();
console.log(process.env.DB_USERNAME,process.env.DB_PASSWORD, '密码');
@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: '',
      password: '',
      database: '',
      entities: [],
      synchronize: true, // 仅在开发环境使用，生产环境请设置为false
      autoLoadEntities: true,
    }),
    TypeOrmModule.forFeature([Blog, Rank, Tag, UserArticleAction, User]),
  ],
  controllers: [AppController,BlogController,ArticleController, AuthController],
  providers: [AppService, BlogService, AuthService],
})
export class AppModule {}
