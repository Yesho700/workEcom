import { Body, Controller, Get, Param, Post, Put, Delete, UseGuards } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto, UpdateProductDto } from './dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list() {
    return this.products.listPublic();
  }

  @Get('admin')
  @UseGuards(AuthGuard('jwt'))
  listAdmin() {
    return this.products.listAdmin();
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.products.getById(id);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  create(@Body() body: CreateProductDto) {
    return this.products.create(body);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'))
  update(@Param('id') id: string, @Body() body: UpdateProductDto) {
    return this.products.update(id, body);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  remove(@Param('id') id: string) {
    return this.products.remove(id);
  }
}
