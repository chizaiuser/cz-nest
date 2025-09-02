import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entity/user.entity';
import * as crypto from 'crypto'; // 导入crypto模块

// ... existing code ...
const tokenStore = new Map<string, { userId: number; username: string; expiresAt: number }>();
@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>
  ) {
    // 初始化时检查是否存在admin用户，如果不存在则创建
    this.initAdminUser();
  }

  // 密码加密方法
  private encryptPassword(password: string): string {
    const md5 = crypto.createHash('md5');
    return md5.update(password).digest('hex');
  }
  // 生成hash形式的token
  private generateToken(userId: number, username: string): string {
    // 组合用户信息和时间戳生成token
    const tokenData = `${userId}:${username}:${Date.now()}`;
    const hash = crypto.createHash('md5');
    const token = hash.update(tokenData).digest('hex');
    
    // 存储token，设置过期时间为24小时
    tokenStore.set(token, {
      userId,
      username,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000
    });
    
    return token;
  }
  // 验证token
  validateToken(token: string): { userId: number; username: string } | null {
    const tokenInfo = tokenStore.get(token);
    
    // 检查token是否存在且未过期
    if (!tokenInfo || tokenInfo.expiresAt < Date.now()) {
      if (tokenInfo) {
        tokenStore.delete(token); // 删除过期token
      }
      return null;
    }
    
    return {
      userId: tokenInfo.userId,
      username: tokenInfo.username
    };
  }
  // 初始化admin用户
  private async initAdminUser() {
    // ... existing code ...
  }

  // 登录方法
  async login(username: string, password: string) {
    try {
      // 查找用户
      const user = await this.userRepository.findOneBy({ username });
      
      // 验证用户是否存在且密码正确
      if (!user || user.password !== this.encryptPassword(password)) {
        return {
          code: -1,
          data: null,
          message: '用户名或密码错误'
        };
      }

      // 登录成功，返回用户信息和token
      const userInfo = {
        id: user.id,
        username: user.username,
        token: this.generateToken(user.id, user.username) // 添加hash形式的token
      };

      return {
        code: 0,
        data: userInfo,
        message: '登录成功'
      };
    } catch (error) {
      console.error('Login error:', error);
      return {
        code: -1,
        data: null,
        message: '登录失败: ' + error.message
      };
    }
  }
}