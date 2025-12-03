import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '@prisma/prisma.service';
import { genSaltSync, hashSync } from 'bcrypt';
import { CreateUserDto } from './dto';
import { Role, User } from '@prisma/client';


@Injectable()
export class UserService {

	constructor(private readonly prismaService: PrismaService) { }

	async save(user: CreateUserDto): Promise<User> {
		const isRegisterUser = await this.prismaService.user.findUnique({
			where: { email: user.email }
		});

		if (isRegisterUser) {
			throw new ForbiddenException('Email вже зайнятий');
		}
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
	delete(id: string) {
		return this.prismaService.user.delete({ where: { id }, select: { id: true } })
	}


	private PasswordToHash(password: string) {
		return hashSync(password, genSaltSync(10))
	}
}