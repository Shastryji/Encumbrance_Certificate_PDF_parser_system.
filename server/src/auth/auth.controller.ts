import { Body, Controller, Post, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

class LoginDto {
  username: string;
  password: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  login(@Body() dto: LoginDto) {
    if (!this.auth.validateUser(dto.username, dto.password)) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.auth.login(dto.username);
  }
}
