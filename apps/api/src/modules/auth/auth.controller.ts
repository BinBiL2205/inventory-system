import { Body, Controller, Get, HttpCode, Post, Res, UseGuards } from '@nestjs/common';
import { loginRequestSchema, type AuthUser, type LoginRequest, type LoginResponse } from '@repo/contracts';
import type { Response } from 'express';
import { CurrentUser, type AuthenticatedUser } from '../../shared/http/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../shared/http/zod-validation.pipe';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { SessionService } from './session.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly sessionService: SessionService,
  ) {}

  @Post('login')
  @HttpCode(200)
  async login(
    @Body(new ZodValidationPipe(loginRequestSchema)) body: LoginRequest,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LoginResponse> {
    const { user, token } = await this.authService.login(body);
    this.sessionService.setSessionCookies(res, token);
    return { user };
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) res: Response): void {
    this.sessionService.clearSessionCookies(res);
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async me(@CurrentUser() user: AuthenticatedUser): Promise<{ user: AuthUser }> {
    const current = await this.authService.getMe(user.id);
    return { user: current };
  }
}
