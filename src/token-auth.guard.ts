import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Observable } from 'rxjs';
import { AuthService } from './service/auth.service';

@Injectable()
export class TokenAuthGuard implements CanActivate {
  constructor(private authService: AuthService) {}
  
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const token = request.headers.authorization?.replace('Bearer ', '');

    // 检查token是否存在
    if (!token) {
      response.status(401).json({
        code: -100,
        data: null,
        message: '登录超时，请重新登录'
      });
      return false;
    }

    try {
      // 使用AuthService验证token
      const userInfo = this.authService.validateToken(token);
      
      if (!userInfo) {
        throw new UnauthorizedException();
      }
      
      // 将用户信息附加到请求对象上，以便后续处理使用
      request.user = userInfo;
      return true;
    } catch {
      response.status(401).json({
        code: -100,
        data: null,
        message: '登录超时，请重新登录'
      });
      return false;
    }
  }
}