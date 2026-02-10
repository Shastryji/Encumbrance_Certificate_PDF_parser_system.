import { JwtService } from '@nestjs/jwt';
export declare class AuthService {
    private readonly jwt;
    constructor(jwt: JwtService);
    validateUser(username: string, password: string): boolean;
    login(username: string): {
        access_token: string;
    };
}
