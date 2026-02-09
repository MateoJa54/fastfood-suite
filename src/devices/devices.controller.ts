import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { User } from '../auth/user.decorator';
import { RegisterDeviceDto } from './dto/register-device.dto';
import { DevicesService } from './devices.service';

@Controller('devices')
export class DevicesController {
  constructor(private readonly devices: DevicesService) {}

  @UseGuards(FirebaseAuthGuard)
  @Post('register')
  register(@User() user: any, @Body() dto: RegisterDeviceDto) {
    return this.devices.registerToken(user.uid, dto.fcmToken, dto.platform);
  }
}
