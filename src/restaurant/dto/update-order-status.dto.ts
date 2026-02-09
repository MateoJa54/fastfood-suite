import { IsIn, IsOptional, IsString } from 'class-validator';

export class UpdateOrderStatusDto {
  @IsString()
  @IsIn(['PREPARING', 'READY', 'ON_THE_WAY', 'DELIVERED', 'CANCELLED', 'PAID'])
  status!: string;

  @IsOptional()
  @IsString()
  message?: string;
}
