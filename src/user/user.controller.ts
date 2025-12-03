import { Body, ClassSerializerInterceptor, Controller, Delete, Get, NotFoundException, Param, ParseUUIDPipe, Post, UseInterceptors } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto';
import { UserResponse } from './response';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) { }
  
  @UseInterceptors(ClassSerializerInterceptor)
  @Post()
  async createUser(@Body() dto: CreateUserDto): Promise<UserResponse> {
    const user = await this.userService.save(dto);

    return new UserResponse(user);
  }
  
  @UseInterceptors(ClassSerializerInterceptor)
  @Get(":idOrEmail")
  async findOneUser(@Param('idOrEmail') idOrEmail: string): Promise<UserResponse> {
    const user = await this.userService.findOne(idOrEmail);

    if (!user) {
      throw new NotFoundException('Користувача не знайдено');
    }

    return new UserResponse(user);
  }

  @Delete(':id')
  async deleteUser(@Param('id', ParseUUIDPipe) id: string) {
    return this.userService.delete(id)
  }
}
