import { Controller, Get, Post, Body, Query, Param } from '@nestjs/common';
import { BlogService } from '../service/blog.service';
@Controller('api/blog')
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  @Get('index')
  async getBlogIndex() {
    return this.blogService.getBlogPosts();
  }
}

// 创建新的文章控制器
@Controller('api/article')
export class ArticleController {
  constructor(private readonly blogService: BlogService) {}
  @Post('create')
  // @UseGuards(TokenAuthGuard) // 添加token验证
  async createArticle(@Body() articleData: any) {
    return this.blogService.createArticle(articleData);
  }
  @Get('detail')
  async getArticleDetail(@Query('id') id: string) {
    return this.blogService.getArticleDetail(Number(id));
  }

  // 更新文章接口
  @Post('update')
  // @UseGuards(TokenAuthGuard) // 添加token验证
  async updateArticle(@Body() updateData: { id: string } & any) {
    const id = Number(updateData.id);
    // 移除id字段，只传递需要更新的字段
    const { id: _, ...articleData } = updateData;
    return this.blogService.updateArticle(id, articleData);
  }

  // 删除文章接口
  @Post('delete')
  // @UseGuards(TokenAuthGuard) // 添加token验证
  async deleteArticle(@Body('id') id: string) {
    return this.blogService.deleteArticle(Number(id));
  }

  @Post('like')
  async likeArticle(@Body('articleId') articleId: string, @Body('userId') userId?: string) {
    return this.blogService.likeArticle(Number(articleId), userId);
  }

  @Post('collect')
  async collectArticle(@Body('articleId') articleId: string, @Body('userId') userId?: string) {
    return this.blogService.collectArticle(Number(articleId), userId);
  }
}