import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

/**
 * Stub authentication: accept admin/admin and issue JWT.
 * Do not use for production.
 */
@Injectable()
export class AuthService {
  constructor(private readonly jwt: JwtService) {}

  validateUser(username: string, password: string): boolean {
    return username === 'admin' && password === 'admin';
  }

  login(username: string): { access_token: string } {
    const payload = { sub: username };
    const access_token = this.jwt.sign(payload);
    return { access_token };
  }
}
