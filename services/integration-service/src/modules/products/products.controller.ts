import { Controller, Get, Query, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiParam } from '@nestjs/swagger';
import { ProductsService } from './products.service';

@ApiTags('products')
@Controller('api/v1/products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all products' })
  @ApiQuery({ name: 'sellerId', required: false })
  findAll(@Query('sellerId') sellerId?: string) {
    return this.productsService.findAll(sellerId);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search products' })
  @ApiQuery({ name: 'q', required: true })
  @ApiQuery({ name: 'sellerId', required: false })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  search(
    @Query('q') query: string,
    @Query('sellerId') sellerId?: string,
    @Query('limit') limit?: string
  ) {
    return this.productsService.search(query, sellerId, limit ? parseInt(limit) : undefined);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product by ID' })
  @ApiParam({ name: 'id' })
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Get(':id/inventory')
  @ApiOperation({ summary: 'Check product inventory' })
  @ApiParam({ name: 'id' })
  checkInventory(@Param('id') id: string) {
    return this.productsService.checkInventory(id);
  }

  @Get(':id/similar')
  @ApiOperation({ summary: 'Get similar products' })
  @ApiParam({ name: 'id' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getSimilar(@Param('id') id: string, @Query('limit') limit?: string) {
    return this.productsService.getSimilarProducts(id, limit ? parseInt(limit) : undefined);
  }
}
