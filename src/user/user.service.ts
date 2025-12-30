import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { RegisterDto } from 'src/auth/dto/registerUser.dto';
import { loginUserDto } from 'src/auth/dto/loginUser.dto';

import { User } from './schemas/user.schema';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(@InjectModel('User') private userModel: Model<User>) {}

  async createUser(registerUserDto: RegisterDto) {
    try {
      const createdUser = await this.userModel.create({
        fname: registerUserDto.fname,
        lname: registerUserDto.lname,
        email: registerUserDto.email,
        password: registerUserDto.password,
      });
      return createdUser;
    } catch (err: unknown) {
      console.log(err);
      const e = err as { code?: number };
      const DUPLICATE_KEY_CODE = 11000;
      if (e.code === DUPLICATE_KEY_CODE) {
        throw new ConflictException('Email already Taken');
      }
      throw new Error('Failed to create user');
    }
  }

  async loginUser(loginUserDto: loginUserDto) {
    const user = await this.userModel.findOne({
      email: loginUserDto.email,
    });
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
    return user;
  }

  async getUserByID(id: string) {
    return await this.userModel.findOne({ _id: id });
  }
}
