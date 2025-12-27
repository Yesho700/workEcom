import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

type Props = {
  id: string;
  name: string;
  price: number;
  image?: string;
  description?: string;
};

export default function ProductCard({ id, name, price, image, description }: Props) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="card group"
    >
      <Link to={`/product/${id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden">
          {image && (
            <img
              src={image}
              alt={name}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">{name}</h3>
            <span className="font-bold text-brand-700">${price}</span>
          </div>
          {description && (
            <p className="mt-1 text-sm text-gray-600 line-clamp-2">{description}</p>
          )}
        </div>
      </Link>
    </motion.div>
  );
}

