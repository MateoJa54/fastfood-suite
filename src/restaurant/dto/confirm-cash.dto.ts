import { IsBoolean } from 'class-validator';

export class ConfirmCashDto {
  @IsBoolean()
  received!: boolean;
}
