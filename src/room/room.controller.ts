import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { RoomService } from './room.service';
import { Roles } from '@common/decorators';
import { RolesGuard } from '@auth/guards/roles.guard';
import { Role } from '@prisma/client';
import { CreateRoomDTO, FindRoomsDto } from './dto';


@Controller('rooms')
export class RoomController {
  constructor(private readonly roomService: RoomService) { }


  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  createRoom(@Body() dto: CreateRoomDTO) {
    return this.roomService.createRoom(dto);
  }

  @Get('available')
  findAvailable(@Query() query: FindRoomsDto) {
    return this.roomService.getAvailableRooms(query);
  }


}
