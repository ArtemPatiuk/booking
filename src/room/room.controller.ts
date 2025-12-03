import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { RoomService } from './room.service';
import { CurrentUser, Roles } from '@common/decorators';
import * as interfaces from '@auth/interfaces';
import { RolesGuard } from '@auth/guards/roles.guard';
import { Role } from '@prisma/client';
import { CreateRoomDTO, FindRoomsDto } from './dto';


@Controller('rooms')
export class RoomController {
  constructor(private readonly roomService: RoomService) { }


  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  async createRoom(@Body() dto: CreateRoomDTO, @CurrentUser() user: interfaces.JwtPayload) {
    return this.roomService.createRoom(dto, user);
  }

  // @Get('available')
  // findAvailable(@Query() query: FindRoomsDto) {
  //   return this.roomService.findAvailableRooms(new Date(start), new Date(end));
  // }


}
