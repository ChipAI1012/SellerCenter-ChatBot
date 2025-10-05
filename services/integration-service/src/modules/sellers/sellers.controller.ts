import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { SellersService } from './sellers.service';

@ApiTags('sellers')
@Controller('api/v1/sellers')
export class SellersController {
  constructor(private readonly sellersService: SellersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all sellers' })
  findAll() {
    return this.sellersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get seller by ID' })
  @ApiParam({ name: 'id' })
  findOne(@Param('id') id: string) {
    return this.sellersService.findOne(id);
  }

  @Get(':id/info')
  @ApiOperation({ summary: 'Get seller information' })
  @ApiParam({ name: 'id' })
  getInfo(@Param('id') id: string) {
    return this.sellersService.getInfo(id);
  }
}
