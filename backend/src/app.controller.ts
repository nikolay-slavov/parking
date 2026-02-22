import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { AppService } from './app.service';
import { RequireAuth } from './auth/require-auth.decorator';
import { Roles } from './auth/roles.decorator';
import { RolesGuard } from './auth/roles.guard';
import { UserRole } from './users/user-role.enum';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('me')
  @RequireAuth()
  getMe(@Req() req: Request) {
    return req.user;
  }

  @Get('host-only')
  @RequireAuth()
  @UseGuards(RolesGuard)
  @Roles(UserRole.HOST)
  getHostOnly() {
    return { message: 'Host role confirmed' };
  }
}
