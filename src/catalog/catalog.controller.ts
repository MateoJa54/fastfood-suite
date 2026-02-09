import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CatalogService } from './catalog.service';
import { CategoryDto } from './dto/category.dto';
import { GetProductsQueryDto } from './dto/get-products.query';
import { ProductDto } from './dto/product.dto';

@ApiTags('Catalog')
@Controller()
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('categories')
  @ApiOperation({ summary: 'Listar categorías del menú' })
  @ApiOkResponse({ type: [CategoryDto] })
  getCategories(): Promise<CategoryDto[]> {
    return this.catalog.getCategories();
  }

  @Get('products')
  @ApiOperation({ summary: 'Listar productos (opcional por categoryId, q)' })
  @ApiOkResponse({ type: [ProductDto] })
  getProducts(@Query() query: GetProductsQueryDto): Promise<ProductDto[]> {
    return this.catalog.getProducts(query);
  }
   @Get('products/:id')
  @ApiOperation({ summary: 'Detalle de producto por ID' })
  @ApiOkResponse({ type: ProductDto })
  getProductById(@Param('id') id: string): Promise<ProductDto> {
    return this.catalog.getProductById(id);
  }
}
