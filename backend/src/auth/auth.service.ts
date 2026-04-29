import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';

export type AuthenticatedUser = {
  id: number;
  username: string;
  displayName: string;
  department: string;
  role: string;
};

@Injectable()
export class AuthService {
  constructor(private readonly users: UsersService) {}

  async login(username: string, password: string): Promise<AuthenticatedUser> {
    const user = await this.users.findByUsername(username);
    if (!user || !user.active) {
      throw new UnauthorizedException('帳號或密碼錯誤');
    }
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      throw new UnauthorizedException('帳號或密碼錯誤');
    }
    void this.users.touchLastLogin(user.id);
    return {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      department: user.department,
      role: user.role,
    };
  }
}
