import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@prisma/prisma.service';
import { CreateBookingDto } from './dto';
import { JwtPayload } from '@auth/interfaces';
import { Role } from '@prisma/client';

@Injectable()
export class BookingService {
	constructor(private prismaService: PrismaService) { }

	async create(dto: CreateBookingDto, user: JwtPayload) {
		const startTime = new Date(dto.startTime);
		const endTime = new Date(dto.endTime);

		const IsBooked = await this.prismaService.booking.findFirst({
			where: {
				roomId: dto.roomId,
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

	async delete(id: string, user: JwtPayload) {
		const booking = await this.prismaService.booking.findUnique({ where: { id } });
		if (!booking) {
			throw new NotFoundException('Бронювання не знайдено');
		}
		if (booking.userId !== user.id && !user.roles.includes(Role.ADMIN)) {
			throw new ForbiddenException('Доступ заборонено');
		}
		const BookingIsFuture = booking.startTime > new Date();
		if (!BookingIsFuture) {
			throw new ForbiddenException('Можливо видалити тільки заплановані бронювання');
		}
		return this.prismaService.booking.update({ where: { id },data:{deletedAt: new Date()} })
	}

	findFutureBookingByUser(userId: string, user: JwtPayload) {
		const nowTime = new Date();

		const where: any = {
			userId,
			startTime: { gt: nowTime },
		};

		if (!user.roles.includes(Role.ADMIN)) {
			where.deletedAt = null;
		}

		return this.prismaService.booking.findMany({
			where,
			include: { room: true }
		})
	}

	allBooking() {
		const userWithNotPassword = {
			id: true,
			email: true,
			roles: true,
		}
		return this.prismaService.booking.findMany({
			include: {
				room: true,
				user: {
					select: userWithNotPassword
				},
			}
		});
	}

}
