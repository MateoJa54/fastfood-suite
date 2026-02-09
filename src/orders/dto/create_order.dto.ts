import { IsArray, IsIn, IsInt, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class CreateOrderItemDto {
  @IsString()
  productId: string;

  @IsOptional()
  @IsString()
  selectedSizeId?: string;

  @IsOptional()
  @IsArray()
  selectedAddonIds?: string[];

  @IsOptional()
  @IsArray()
  removedIds?: string[];

  @IsInt()
  @Min(1)
  qty: number;
}

export class CreateOrderDto {
  @IsIn(['PICKUP', 'DELIVERY'])
  deliveryType: 'PICKUP' | 'DELIVERY';

  @IsOptional()
  @IsString()
  storeId?: string;

  @IsOptional()
  deliveryAddress?: {
    line1: string;
    reference?: string;
    city: string;
  };

  @IsOptional()
  @IsString()
  couponCode?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];
}
