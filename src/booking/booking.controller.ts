import { Body, Controller, Delete, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { BookingService } from './booking.service';
import { CreateBookingDto } from './dto';
import { CurrentUser } from '@common/decorators';
import * as interfaces from '@auth/interfaces';

@Controller('bookings')
export class BookingController {
  constructor(private readonly bookingService: BookingService) { }


  @Post()
  create(@Body() dto: CreateBookingDto, @CurrentUser() user: interfaces.JwtPayload) {
    return this.bookingService.create(dto,user);
  }
  @Delete(':id')
  delete(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: interfaces.JwtPayload) {
    return this.bookingService.delete(id, user);
  }
}
