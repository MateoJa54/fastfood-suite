import { IsNumber, IsString } from 'class-validator';

export class PayCashSimulateDto {
  @IsString()
  orderId!: string;

  @IsNumber()
  paidWith!: number; // >= total
}
