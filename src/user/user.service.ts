import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '@prisma/prisma.service';
import { genSaltSync, hashSync } from 'bcrypt';
import { CreateUserDto } from './dto';
import { Role, User } from '@prisma/client';
import { JwtPayload } from '@auth/interfaces';
import { BookingService } from 'src/booking/booking.service';

@Injectable()
export class UserService {

	constructor(
		private readonly prismaService: PrismaService,
		private readonly bookingService: BookingService
	
	) { }

	save(user: CreateUserDto): Promise<User> {
		const hashedPassword = user?.password ? this.PasswordToHash(user.password) : "";

		return this.prismaService.user.create({
			data: {
				email: user.email,
				password: hashedPassword,
				roles: ['USER'],
			}
		})
	}
	findOne(idOrEmail: string) {
		return this.prismaService.user.findFirst({
			where: {
				OR: [{ id: idOrEmail }, { email: idOrEmail }]
			}
		});
	}
	delete(id: string, user: JwtPayload) {
		if (user.id !== id && !user.roles.includes(Role.ADMIN)) {
			throw new ForbiddenException('Доступ заборонений')
		}

		return this.prismaService.user.delete({ where: { id }, select: { id: true } })
	}
	private PasswordToHash(password: string) {
		return hashSync(password, genSaltSync(10))
	}
}