import { Controller, Get, Query, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiParam } from '@nestjs/swagger';
import { OrdersService } from './orders.service';

@ApiTags('orders')
@Controller('api/v1/orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all orders' })
  @ApiQuery({ name: 'customerId', required: false })
  @ApiQuery({ name: 'sellerId', required: false })
  findAll(@Query('customerId') customerId?: string, @Query('sellerId') sellerId?: string) {
    return this.ordersService.findAll(customerId, sellerId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order by ID' })
  @ApiParam({ name: 'id' })
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Get(':id/status')
  @ApiOperation({ summary: 'Get order status' })
  @ApiParam({ name: 'id' })
  getStatus(@Param('id') id: string) {
    return this.ordersService.getStatus(id);
  }

  @Get(':id/tracking')
  @ApiOperation({ summary: 'Get order tracking information' })
  @ApiParam({ name: 'id' })
  getTracking(@Param('id') id: string) {
    return this.ordersService.getTracking(id);
  }
}
