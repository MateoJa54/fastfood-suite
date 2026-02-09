import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { RecommendationsService } from './recommendations.service';

@UseGuards(FirebaseAuthGuard)
@Controller('recommendations')
export class RecommendationsController {
  constructor(private readonly service: RecommendationsService) {}

  @Get('me')
  async me(@Req() req: Request & { user?: any }) {
    const uid = req.user?.uid;
    return this.service.getForUser(uid);
  }
}
