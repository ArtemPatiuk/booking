import { JwtPayload } from '@auth/interfaces';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@prisma/prisma.service';
import { CreateRoomDTO } from './dto/create-room.dto';
import { FindRoomsDto } from './dto';

@Injectable()
export class RoomService {
	constructor(private readonly prismaService: PrismaService) { }

	createRoom(dto: CreateRoomDTO, user: JwtPayload) {
		return this.prismaService.room.create({
			data: {
				name: dto.name,
				capacity: dto.capacity
			}
		});
	}

}
