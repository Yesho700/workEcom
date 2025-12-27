import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Admin } from '../auth/admin.schema';
import bcrypt from 'bcryptjs';
import { Product } from '../products/product.schema';

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    @InjectModel(Admin.name) private adminModel: Model<Admin>,
    @InjectModel(Product.name) private productModel: Model<Product>
  ) {}

  async onModuleInit() {
    await this.ensureAdmin();
    const loadMocks = process.env.LOAD_MOCK_PRODUCTS === 'true';
    if (loadMocks) {
      await this.seedMockProducts();
    }
  }

  private async ensureAdmin() {
    const count = await this.adminModel.countDocuments();
    if (count > 0) return;
    const email = process.env.ADMIN_EMAIL!;
    const password = process.env.ADMIN_PASSWORD!;
    const hash = await bcrypt.hash(password, 10);
    await this.adminModel.create({ email, password: hash, role: 'admin' });
    console.log('Admin user seeded:', email);
  }

  private async seedMockProducts() {
    const existing = await this.productModel.countDocuments();
    if (existing > 0) return;
    const mocks: Partial<Product>[] = [
      {
        name: 'Aurora Leather Backpack',
        description: 'Premium full-grain leather backpack with padded laptop sleeve and minimal design.',
        price: 189,
        stock: 25,
        isActive: true,
        images: [
          'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&q=80'
        ],
        videos: [
          'https://res.cloudinary.com/demo/video/upload/w_1200/dog.mp4'
        ]
      },
      {
        name: 'Nimbus Wireless Earbuds',
        description: 'Hi-fi wireless earbuds with ANC, 32-hour battery, and sweat-resistant coating.',
        price: 129,
        stock: 100,
        isActive: true,
        images: [
          'https://images.unsplash.com/photo-1518443897886-0741c1f72bca?w=1200&q=80'
        ],
        videos: [
          'https://res.cloudinary.com/demo/video/upload/w_1200/cars.mp4'
        ]
      },
      {
        name: 'Solstice Ceramic Mug',
        description: 'Hand-glazed ceramic mug with matte finish and ergonomic handle.',
        price: 24,
        stock: 200,
        isActive: true,
        images: [
          'https://images.unsplash.com/photo-1514432324607-a09d9b4e1805?w=1200&q=80'
        ],
        videos: []
      },
      {
        name: 'Pulse Smartwatch',
        description: 'AMOLED smartwatch with heart-rate monitoring, GPS, and 5-day battery life.',
        price: 229,
        stock: 50,
        isActive: true,
        images: [
          'https://images.unsplash.com/photo-1517433456452-f9633a875f6f?w=1200&q=80'
        ],
        videos: [
          'https://res.cloudinary.com/demo/video/upload/w_1200/sea_turtle.mp4'
        ]
      }
    ];
    await this.productModel.insertMany(mocks);
    console.log('Mock products seeded');
  }
}
