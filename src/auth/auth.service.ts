import { Injectable } from '@nestjs/common';
import { UserService } from 'src/user/user.service';
import { RegisterDto } from './dto/registerUser.dto';
import { loginUserDto } from './dto/loginUser.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async registerUser(registerUserDto: RegisterDto) {
    console.log('registerDto', registerUserDto);
    const saltRounts = 10;
    const hash = await bcrypt.hash(registerUserDto.password, saltRounts);

    const user = await this.userService.createUser({
      ...registerUserDto,
      password: hash,
    });
    const payload = { sub: user._id, role: user.role };
    const token = await this.jwtService.signAsync(payload);
    console.log('token', token);
    return { access_token: token };
  }

  async loginUser(loginUserDto: loginUserDto) {
    const user = await this.userService.loginUser(loginUserDto);
    if (!user) {
      throw new Error('User not found');
    }
    const isPasswordValid = await bcrypt.compare(
      loginUserDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new Error('Invalid password');
    }
    const payload = { sub: user._id, role: user.role };
    const token = await this.jwtService.signAsync(payload);
    return { access_token: token };
  }
}
