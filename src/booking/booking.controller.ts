import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common';
import { BookingService } from './booking.service';
import { CreateBookingDto } from './dto';
import { CurrentUser, Roles } from '@common/decorators';
import * as interfaces from '@auth/interfaces';
import { RolesGuard } from '@auth/guards/roles.guard';
import { Role } from '@prisma/client';

@Controller('bookings')
export class BookingController {
  constructor(private readonly bookingService: BookingService) { }


  @Post()
  create(@Body() dto: CreateBookingDto, @CurrentUser() user: interfaces.JwtPayload) {
    return this.bookingService.create(dto, user);
  }
  @Delete(':id')
  delete(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: interfaces.JwtPayload) {
    return this.bookingService.delete(id, user);
  }

  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Get()
  getAllBooking() {
    return this.bookingService.allBooking();
  }
}
