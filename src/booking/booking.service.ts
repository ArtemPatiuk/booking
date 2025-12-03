import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '@prisma/prisma.service';
import { CreateBookingDto } from './dto';
import { JwtPayload } from '@auth/interfaces';

@Injectable()
export class BookingService {
	constructor(private prismaService: PrismaService) { }

	async create(dto: CreateBookingDto, user: JwtPayload) {
		const startTime = new Date(dto.startTime);
		const endTime = new Date(dto.endTime);

		const IsBooked = await this.prismaService.booking.findFirst({
			where: {
				roomId: dto.roomId,
				userId:user.id,
				AND: [
					{ startTime: { lt: endTime } },
					{ endTime: { gt: startTime } },
				],
			},
		});

		if (IsBooked) {
			throw new ForbiddenException('Кімната в даний проміжок часу заброньована');
		}

		return this.prismaService.booking.create({
			data: {
				roomId: dto.roomId,
				userId: user.id,
				startTime,
				endTime,
			},
		});
	}
}
