import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product } from './product.schema';
import { CreateProductDto, UpdateProductDto } from './dto';

@Injectable()
export class ProductsService {
  constructor(@InjectModel(Product.name) private productModel: Model<Product>) {}

  async listPublic() {
    return this.productModel.find({ isActive: true }).sort({ createdAt: -1 }).lean();
  }

  async listAdmin() {
    return this.productModel.find().sort({ createdAt: -1 }).lean();
  }

  async getById(id: string) {
    const p = await this.productModel.findById(id).lean();
    if (!p) throw new NotFoundException('Product not found');
    return p;
  }

  async create(data: CreateProductDto) {
    const p = new this.productModel(data);
    return p.save();
  }

  async update(id: string, data: UpdateProductDto) {
    const p = await this.productModel.findByIdAndUpdate(id, data, { new: true }).lean();
    if (!p) throw new NotFoundException('Product not found');
    return p;
  }

  async remove(id: string) {
    const p = await this.productModel.findByIdAndDelete(id).lean();
    if (!p) throw new NotFoundException('Product not found');
    return { ok: true };
  }
}
