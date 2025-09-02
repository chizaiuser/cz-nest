import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { Blog } from '../entity/blog.entity';
import { UserArticleAction } from '../entity/user-article-action.entity';
import { Tag } from '../entity/tag.entity';

@Injectable()
export class BlogService {
  constructor(
    @InjectRepository(Blog)
    private readonly blogRepository: Repository<Blog>,
    @InjectRepository(UserArticleAction)
    private readonly userArticleActionRepository: Repository<UserArticleAction>,
    @InjectRepository(Tag)
    private readonly tagRepository: Repository<Tag>
  ) {}
  async createArticle(articleData: {
    title: string;
    content: string;
    summary: string;
    category: string;
    author: string;
    tags: string[];
    toc?: Array<{ id: string; title: string; level: number }>;
  }) {
    try {
      const newArticle = new Blog();
      newArticle.title = articleData.title;
      newArticle.content = articleData.content;
      newArticle.summary = articleData.summary;
      newArticle.category = articleData.category;
      newArticle.author = articleData.author || 'Admin';
      newArticle.date = new Date().toISOString();
      newArticle.excerpt = articleData.summary || '';
      newArticle.image = ''; // 可以根据实际情况设置默认图片
      newArticle.shares = 0;
      newArticle.viewerNum = 0;
      newArticle.viewCount = 0;
      newArticle.collectCount = 0;
      newArticle.likeCount = 0;
      newArticle.toc = articleData.toc || [];
      newArticle.tags = []; // 这个字段可能是冗余的，使用tagEntities即可
      
      // 处理标签关联
      newArticle.tagEntities = [];
      if (articleData.tags && articleData.tags.length > 0) {
        for (const tagName of articleData.tags) {
          // 查找或创建标签
          let tag = await this.tagRepository.findOneBy({ name: tagName });
          if (!tag) {
            tag = new Tag();
            tag.name = tagName;
            tag.color = this.generateRandomColor(); // 生成随机颜色
            await this.tagRepository.save(tag);
          }
          newArticle.tagEntities.push(tag);
        }
      }
      
      const savedArticle = await this.blogRepository.save(newArticle);
      
      return {
        code: 0,
        data: { id: savedArticle.id },
        message: '创建成功'
      };
    } catch (error) {
      console.error('创建文章失败:', error);
      return {
        code: -1,
        data: null,
        message: '创建失败: ' + error.message
      };
    }
  }

  private generateRandomColor(): string {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  async updateArticle(id: number, articleData: {
    title?: string;
    content?: string;
    summary?: string;
    category?: string;
    author?: string;
    tags?: string[];
    toc?: Array<{ id: string; title: string; level: number }>;
  }) {
    try {
      const article = await this.blogRepository.findOne({
        where: { id },
        relations: ['tagEntities']
      });
      
      if (!article) {
        return {
          code: -1,
          data: null,
          message: '文章不存在'
        };
      }
      
      // 更新文章基本信息
      if (articleData.title !== undefined) article.title = articleData.title;
      if (articleData.content !== undefined) article.content = articleData.content;
      if (articleData.summary !== undefined) article.summary = articleData.summary;
      if (articleData.category !== undefined) article.category = articleData.category;
      if (articleData.author !== undefined) article.author = articleData.author;
      if (articleData.toc !== undefined) article.toc = articleData.toc;
      
      // 更新标签关联
      if (articleData.tags !== undefined) {
        article.tagEntities = [];
        for (const tagName of articleData.tags) {
          let tag = await this.tagRepository.findOneBy({ name: tagName });
          if (!tag) {
            tag = new Tag();
            tag.name = tagName;
            tag.color = this.generateRandomColor();
            await this.tagRepository.save(tag);
          }
          article.tagEntities.push(tag);
        }
      }
      
      await this.blogRepository.save(article);
      
      return {
        code: 0,
        data: { id: article.id },
        message: '更新成功'
      };
    } catch (error) {
      console.error('更新文章失败:', error);
      return {
        code: -1,
        data: null,
        message: '更新失败: ' + error.message
      };
    }
  }
  // 删除文章
  async deleteArticle(id: number) {
    try {
      const article = await this.blogRepository.findOneBy({ id });
      
      if (!article) {
        return {
          code: -1,
          data: null,
          message: '文章不存在'
        };
      }
      
      await this.blogRepository.remove(article);
      
      // 同时删除相关的用户操作记录
      await this.userArticleActionRepository.delete({ articleId: id });
      
      return {
        code: 0,
        data: null,
        message: '删除成功'
      };
    } catch (error) {
      console.error('删除文章失败:', error);
      return {
        code: -1,
        data: null,
        message: '删除失败: ' + error.message
      };
    }
  }
  // 获取博客文章列表（优化版）
  async getBlogPosts() {
    try {
      // 使用relations选项一次性加载关联的排行榜数据
      const blogPosts = await this.blogRepository.find({
        relations: ['list', 'tagEntities'],
        order: {
          id: 'ASC',
        },
      });

      // 返回统一格式，code为0表示成功
      return {
        code: 0,
        data: blogPosts,
        message: '获取成功'
      };
    } catch (error) {
      console.error('获取博客文章失败:', error);
      // 发生错误时返回错误信息
      return {
        code: -1,
        data: [],
        message: '获取失败: ' + error.message
      };
    }
  }

  // 获取文章详情
  async getArticleDetail(id: number) {
    try {
      const article = await this.blogRepository.findOne({
        where: { id },
        relations: ['tagEntities']
      });

      if (!article) {
        return {
          code: -1,
          data: null,
          message: '文章不存在'
        };
      }

      // 增加浏览量
      article.viewCount += 1;
      await this.blogRepository.save(article);

      // 转换格式以匹配前台接口
      const formattedArticle = {
        id: article.id.toString(),
        title: article.title,
        author: article.author,
        publishTime: article.date,
        viewCount: article.viewCount,
        collectCount: article.collectCount,
        likeCount: article.likeCount,
        tags: article.tagEntities.map(tag => ({
          id: tag.id.toString(),
          name: tag.name,
          color: tag.color
        })),
        toc: article.toc || [],
        content: article.content,
        summary: article.summary
      };

      return {
        code: 0,
        data: formattedArticle,
        message: '获取成功'
      };
    } catch (error) {
      console.error('获取文章详情失败:', error);
      return {
        code: -1,
        data: null,
        message: '获取失败: ' + error.message
      };
    }
  }

  // 点赞文章
  async likeArticle(articleId: number, userId: string = 'anonymous') {
    try {
      // 检查用户是否已点赞
      let action = await this.userArticleActionRepository.findOne({
        where: { userId, articleId }
      });

      if (!action) {
        action = new UserArticleAction();
        action.userId = userId;
        action.articleId = articleId;
      }

      // 如果已经点赞，则取消点赞；否则点赞
      const isLiked = !action.liked;
      action.liked = isLiked;
      action.likeTime = isLiked ? new Date().toISOString() : '';
      
      await this.userArticleActionRepository.save(action);

      // 更新文章点赞数
      const article = await this.blogRepository.findOneBy({ id: articleId });
      if (article) {
        article.likeCount += isLiked ? 1 : -1;
        await this.blogRepository.save(article);
      }

      return {
        code: 0,
        data: { isLiked },
        message: isLiked ? '点赞成功' : '取消点赞成功'
      };
    } catch (error) {
      console.error('点赞操作失败:', error);
      return {
        code: -1,
        data: null,
        message: '操作失败: ' + error.message
      };
    }
  }

  // 收藏文章
  async collectArticle(articleId: number, userId: string = 'anonymous') {
    try {
      // 检查用户是否已收藏
      let action = await this.userArticleActionRepository.findOne({
        where: { userId, articleId }
      });

      if (!action) {
        action = new UserArticleAction();
        action.userId = userId;
        action.articleId = articleId;
      }

      // 如果已经收藏，则取消收藏；否则收藏
      const isCollected = !action.collected;
      action.collected = isCollected;
      action.collectTime = isCollected ? new Date().toISOString() : '';
      
      await this.userArticleActionRepository.save(action);

      // 更新文章收藏数
      const article = await this.blogRepository.findOneBy({ id: articleId });
      if (article) {
        article.collectCount += isCollected ? 1 : -1;
        await this.blogRepository.save(article);
      }

      return {
        code: 0,
        data: { isCollected },
        message: isCollected ? '收藏成功' : '取消收藏成功'
      };
    } catch (error) {
      console.error('收藏操作失败:', error);
      return {
        code: -1,
        data: null,
        message: '操作失败: ' + error.message
      };
    }
  }
}