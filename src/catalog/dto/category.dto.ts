import { ApiProperty } from '@nestjs/swagger';

export class CategoryDto {
  @ApiProperty({ example: 'combos' })
  id: string;

  @ApiProperty({ example: 'Combos' })
  name: string;

  @ApiProperty({ example: 1 })
  order: number;

  @ApiProperty({ example: 'https://...' , required: false })
  imageUrl?: string | null;
}
