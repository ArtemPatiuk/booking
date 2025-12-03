import { ClassSerializerInterceptor, ConflictException, Injectable, Logger, UnauthorizedException, UseInterceptors } from '@nestjs/common';
import { PrismaService } from '@prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto';
import { UserService } from '@user/user.service';
import { Tokens } from './interfaces';
import { compareSync } from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { Token, User } from '@prisma/client';
import { v4 } from 'uuid';
import { add } from 'date-fns';

@Injectable()
export class AuthService {
	private readonly logger = new Logger(AuthService.name)
	constructor(
		private readonly prismaService: PrismaService,
		private readonly userService: UserService,
		private readonly jwtService: JwtService

	) { }


	async refreshTokens(refreshToken: string): Promise<Tokens> {
		const token = await this.prismaService.token.delete({ where: { token: refreshToken } });
		if (!token || new Date(token.exp) < new Date()) {
			throw new UnauthorizedException();
		}
		const user = await this.userService.findOne(token.userId);
		if (!user) throw new UnauthorizedException('Не вірний логін чи пароль');
		return this.generatedTokens(user);
	}

	@UseInterceptors(ClassSerializerInterceptor)
	async register(dto: RegisterDto) {
		const user = await this.userService.findOne(dto.email).catch((err) => {
			this.logger.error(err);
			return null;
		});
		if (user) {
			throw new ConflictException('Користувач з даним email вже зареєстрований')
		}
		return this.userService.save(dto).catch(err => {
			this.logger.error(err);
			return null;
		})
	}
	async login(dto: LoginDto): Promise<Tokens> {
		const user = await this.userService.findOne(dto.email).catch((err) => {
			this.logger.error(err);
			return null;
		});

		if (!user || !compareSync(dto.password, user.password)) {
			throw new UnauthorizedException('Не вірний логін чи пароль');
		}
		return this.generatedTokens(user)

	}

	private async generatedTokens(user: User): Promise<Tokens> {
		const accessToken = `Bearer ` + this.jwtService.sign({
			id: user.id,
			email: user.email,
			roles: user.roles
		})
		const refreshToken = await this.getRefreshToken(user.id);
		return { accessToken, refreshToken };
	}

	private async getRefreshToken(userId: string): Promise<Token> {
		const _token = await this.prismaService.token.findFirst({
			where: {
				userId
			},
		});
		const token = _token?.token ?? null;
		return this.prismaService.token.upsert({
			where: { token: token || '' },
			update: {
				token: v4(),
				exp: add(new Date(), { months: 1 }),
			},
			create: {
				token: v4(),
				exp: add(new Date(), { months: 1 }),
				userId,
			},
		});
	}

	deleteRefreshToken(token: string) {
		return this.prismaService.token.delete({ where: { token } })
	}


}