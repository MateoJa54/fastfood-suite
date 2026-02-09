import { ApiProperty } from '@nestjs/swagger';

export class PriceOptionDto {
  @ApiProperty({ example: 'md' })
  id: string;

  @ApiProperty({ example: 'Mediano' })
  name: string;

  @ApiProperty({ example: 1.0 })
  priceDelta: number;
}

export class AddonOptionDto {
  @ApiProperty({ example: 'extra_cheese' })
  id: string;

  @ApiProperty({ example: 'Extra queso' })
  name: string;

  @ApiProperty({ example: 0.75 })
  price: number;
}

export class RemovableOptionDto {
  @ApiProperty({ example: 'onion' })
  id: string;

  @ApiProperty({ example: 'Cebolla' })
  name: string;
}

export class CustomizationDto {
  @ApiProperty({ type: [PriceOptionDto], required: false })
  sizes?: PriceOptionDto[];

  @ApiProperty({ type: [AddonOptionDto], required: false })
  addons?: AddonOptionDto[];

  @ApiProperty({ type: [RemovableOptionDto], required: false })
  removables?: RemovableOptionDto[];
}

export class ProductDto {
  @ApiProperty({ example: 'p_krunch_combo' })
  id: string;

  @ApiProperty({ example: 'Combo Krunch' })
  name: string;

  @ApiProperty({ example: 'Pollo + papas + bebida', required: false })
  description?: string | null;

  @ApiProperty({ example: 'combos' })
  categoryId: string;

  @ApiProperty({ example: 6.99 })
  basePrice: number;

  @ApiProperty({ example: 'https://...', required: false })
  imageUrl?: string | null;

  @ApiProperty({ example: true })
  isCombo: boolean;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ type: [String], required: false, example: ['top', 'spicy'] })
  tags?: string[];

  @ApiProperty({ type: CustomizationDto, required: false })
  customization?: CustomizationDto;
}
