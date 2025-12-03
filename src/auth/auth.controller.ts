import { BadRequestException, Body, Controller, Get, HttpStatus, Post, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './dto';
import * as interfaces from './interfaces';
import express from 'express';
import { ConfigService } from '@nestjs/config';
import { Cookie } from '@common/decorators/cookies-decorators';
import { Public } from '@common/decorators';
import { UserResponse } from '@user/response';

const REFRESH_TOKEN = 'refreshtoken'


@Public()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService

  ) { }

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    const user = await this.authService.register(dto)
    if (!user) {
      throw new BadRequestException("Не вдалось створити користувача")
    }
    return new UserResponse(user);
  }

  @Post('login')
  async login(@Body() dto: LoginDto, @Res() res: express.Response) {
    const tokens = await this.authService.login(dto);
    if (!tokens) {
      throw new BadRequestException("Не вдалось увійти з вказаними даними")
    }
    this.setRefreshTokenToCookies(tokens, res)
    //return { accessToken: tokens.accessToken }
    return tokens;
  }


  @Get('logout')
  async logout(@Cookie(REFRESH_TOKEN) refreshToken: string, @Res() res: express.Response) {
    if (!refreshToken) {
      res.send(HttpStatus.OK);
      return;
    }
    await this.authService.deleteRefreshToken(refreshToken);
    res.cookie(REFRESH_TOKEN, '', { httpOnly: true, secure: true, expires: new Date() });
    res.send(HttpStatus.OK);
  }


  @Get('refresh-token')
  async refreshTokens(@Cookie(REFRESH_TOKEN) refreshToken: string, @Res() res: express.Response) {
    if (!refreshToken) {
      throw new UnauthorizedException("Не авторизований");
    }
    const tokens = await this.authService.refreshTokens(refreshToken);
    if (!tokens) {
      throw new UnauthorizedException();
    }
    this.setRefreshTokenToCookies(tokens, res);
  }


  private setRefreshTokenToCookies(tokens: interfaces.Tokens, res: express.Response) {
    if (!tokens) {
      throw new UnauthorizedException();
    }
    res.cookie(REFRESH_TOKEN, tokens.refreshToken.token, {
      httpOnly: true,
      sameSite: 'lax',
      expires: new Date(tokens.refreshToken.exp),
      secure: this.configService.get('NODE_ENV', 'development') === 'production',
      path: '/',
    });
    res.status(HttpStatus.CREATED).json({ accessToken: tokens.accessToken });
  }
}