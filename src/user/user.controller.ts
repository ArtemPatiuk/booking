import { Body, ClassSerializerInterceptor, Controller, Delete, ForbiddenException, Get, NotFoundException, Param, ParseUUIDPipe, Post, UseGuards, UseInterceptors } from '@nestjs/common';
import { UserService } from './user.service';
import { UserResponse } from './response';
import { CreateUserDto } from './dto';
import { CurrentUser, Roles } from '@common/decorators';
import * as interfaces from '@auth/interfaces';
import { Role } from '@prisma/client';
import { RolesGuard } from '@auth/guards/roles.guard';
import { BookingService } from 'src/booking/booking.service';




@Controller('user')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly bookingService: BookingService
  ) { }

  @UseInterceptors(ClassSerializerInterceptor)
  @Post()
  async createUser(@Body() dto: CreateUserDto): Promise<UserResponse> {
    const user = await this.userService.save(dto);

    return new UserResponse(user);
  }

  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Get('admin')
  async me(@CurrentUser() user: interfaces.JwtPayload) {
    const _user = await this.userService.findOne(user.id);
    return _user;
  }

  @Get(':id/bookings')
  getAllUsersBooking(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: interfaces.JwtPayload) {
    if (!user.roles.includes(Role.ADMIN) && user.id !== id) {
      throw new ForbiddenException('Доступ заблоковано');
    }
    return this.bookingService.findFutureBookingByUser(id,user)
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
  async deleteUser(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: interfaces.JwtPayload) {
    return this.userService.delete(id, user)
  }
}