import 'dotenv/config';
import { ExtractJwt, Strategy, StrategyOptionsWithoutRequest } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../../user/user.service';
import { JwtPayload } from '@auth/interfaces';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
	private readonly logger = new Logger(JwtStrategy.name);
	constructor(
		private readonly configService: ConfigService,
		private readonly userService: UserService,
	) {
		super(<StrategyOptionsWithoutRequest>{
			jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
			ignoreExpiration: false,
			secretOrKey: configService.get<string>('JWT_SECRET'),
		});
	}

	async validate(payload: JwtPayload) {
		const user = await this.userService.findOne(payload.id).catch(err => {
			this.logger.error(err);
			return null;
		});
		if (!user) {
			throw new UnauthorizedException("Не авторизований");
		}
		return payload;

	}
}