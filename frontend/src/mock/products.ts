export type MockProduct = {
  _id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  videos: string[];
  stock: number;
  isActive: boolean;
};

export const MOCK_PRODUCTS: MockProduct[] = [
  {
    _id: 'm1',
    name: 'Aurora Leather Backpack',
    description: 'Premium full-grain leather backpack with padded laptop sleeve and minimal design.',
    price: 189,
    stock: 25,
    isActive: true,
    images: ['https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&q=80'],
    videos: ['https://res.cloudinary.com/demo/video/upload/w_1200/dog.mp4']
  },
  {
    _id: 'm2',
    name: 'Nimbus Wireless Earbuds',
    description: 'Hi-fi wireless earbuds with ANC, 32-hour battery, and sweat-resistant coating.',
    price: 129,
    stock: 100,
    isActive: true,
    images: ['https://images.unsplash.com/photo-1518443897886-0741c1f72bca?w=1200&q=80'],
    videos: ['https://res.cloudinary.com/demo/video/upload/w_1200/cars.mp4']
  },
  {
    _id: 'm3',
    name: 'Solstice Ceramic Mug',
    description: 'Hand-glazed ceramic mug with matte finish and ergonomic handle.',
    price: 24,
    stock: 200,
    isActive: true,
    images: ['https://images.unsplash.com/photo-1514432324607-a09d9b4e1805?w=1200&q=80'],
    videos: []
  },
  {
    _id: 'm4',
    name: 'Pulse Smartwatch',
    description: 'AMOLED smartwatch with heart-rate monitoring, GPS, and 5-day battery life.',
    price: 229,
    stock: 50,
    isActive: true,
    images: ['https://images.unsplash.com/photo-1517433456452-f9633a875f6f?w=1200&q=80'],
    videos: ['https://res.cloudinary.com/demo/video/upload/w_1200/sea_turtle.mp4']
  }
];

