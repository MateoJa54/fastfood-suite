import { Controller, Get, UseGuards } from '@nestjs/common';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { User } from '../auth/user.decorator';

@Controller()
export class UsersController {
  @UseGuards(FirebaseAuthGuard)
  @Get('me')
  me(@User() user: any) {
    return {
      uid: user.uid,
      email: user.email ?? null,
      name: user.name ?? null,
    };
  }
}
