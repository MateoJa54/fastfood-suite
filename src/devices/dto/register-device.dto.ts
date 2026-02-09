import { IsString, MinLength } from 'class-validator';

export class RegisterDeviceDto {
  @IsString()
  @MinLength(10)
  fcmToken: string;

  @IsString()
  platform: string; // android / ios / web
}
