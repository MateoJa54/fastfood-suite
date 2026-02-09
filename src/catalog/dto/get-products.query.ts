import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { Transform } from 'class-transformer';

export class GetProductsQueryDto {
  @ApiPropertyOptional({ example: 'combos', description: 'Filtrar por categoría' })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional({ example: 'krunch', description: 'Búsqueda por nombre (simple)' })
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional({ example: 50, description: 'Límite de resultados (1-100)' })
  @IsOptional()
  @Transform(({ value }) => (value !== undefined ? Number(value) : undefined))
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
