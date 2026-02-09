import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { RewardsService } from './rewards.service';

@UseGuards(FirebaseAuthGuard)
@Controller('rewards')
export class RewardsController {
  constructor(private readonly rewards: RewardsService) {}

  @Get('me')
  async me(@Req() req: Request & { user?: any }) {
    const uid = req.user?.uid;
    return this.rewards.getForUser(uid);
  }
}
