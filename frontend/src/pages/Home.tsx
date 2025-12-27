import { useEffect, useState } from 'react';
import { api } from '../api/index.js';
import { MOCK_PRODUCTS } from '../mock/products.js';
import ProductCard from '../components/ProductCard.js';
import { motion, AnimatePresence } from 'framer-motion';
import { FiFilter, FiGrid, FiList, FiSearch, FiTrendingUp, FiShield, FiTruck, FiRefreshCw } from 'react-icons/fi';
import { HiSparkles } from 'react-icons/hi';

type Product = {
  _id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  videos: string[];
  stock: number;
  isActive: boolean;
  category?: string;
  rating?: number;
};

type SortOption = 'default' | 'price-low' | 'price-high' | 'rating';

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [showFilters, setShowFilters] = useState(false);
  const [featuredProduct, setFeaturedProduct] = useState<Product | null>(null);

  // Extract unique categories
  const categories = ['all', ...new Set(products.map(p => p.category || 'uncategorized'))];

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get<Product[]>('/products');
        const data = res.data;
        setProducts(data);
        setFilteredProducts(data);
        
        // Set featured product (could be based on rating, newness, etc.)
        if (data.length > 0) {
          const featured = data.find(p => p.rating && p.rating >= 4.5) || data[0];
          setFeaturedProduct(featured);
        }
      } catch {
        const data = MOCK_PRODUCTS;
        setProducts(data);
        setFilteredProducts(data);
        if (data.length > 0) {
          setFeaturedProduct(data[0]);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Filter and sort products
  useEffect(() => {
    let result = [...products];

    // Search filter
    if (searchTerm) {
      result = result.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (activeCategory !== 'all') {
      result = result.filter(p => p.category === activeCategory);
    }

    // Price range filter
    result = result.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);

    // Sorting
    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
    }

    setFilteredProducts(result);
  }, [products, searchTerm, sortBy, activeCategory, priceRange]);

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 800);
  };

  const maxPrice = Math.max(...products.map(p => p.price), 1000);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Hero Section with Enhanced Design */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-500 to-rose-500 opacity-10" />
        <div className="container relative py-16 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 rounded-full bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 text-sm font-medium">
              <HiSparkles className="text-yellow-500" />
              Premium Collection 2024
            </div>
            
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Elevate Your
              </span>
              <br />
              <span className="text-gray-900">Everyday Experience</span>
            </h1>
            
            <p className="mt-6 text-lg md:text-xl text-gray-600 leading-relaxed">
              Discover premium essentials crafted with innovation, 
              designed for modern living and exceptional performance.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center">
              <motion.a
                href="#products"
                className="group relative px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="relative z-10">Shop Collection</span>
                <div className="absolute inset-0 bg-gradient-to-r from-purple-700 to-pink-700 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
              </motion.a>
              
              <motion.button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-6 py-4 bg-white text-gray-700 font-medium rounded-xl border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all duration-300"
                whileHover={{ x: 4 }}
              >
                <FiFilter />
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </motion.button>
            </div>
          </motion.div>

          {/* Trust Badges */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
          >
            {[
              { icon: <FiShield />, text: '2-Year Warranty' },
              { icon: <FiTruck />, text: 'Free Shipping' },
              { icon: <FiRefreshCw />, text: '30-Day Returns' },
              { icon: <FiTrendingUp />, text: 'Premium Quality' }
            ].map((item, idx) => (
              <div key={idx} className="flex items-center justify-center gap-3 p-4 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm">
                <div className="text-purple-600 text-xl">{item.icon}</div>
                <span className="text-sm font-medium text-gray-700">{item.text}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Featured Product Highlight */}
      {featuredProduct && (
        <section className="container py-12">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100"
          >
            <div className="absolute top-4 right-4 bg-gradient-to-r from-rose-500 to-orange-500 text-white px-4 py-1 rounded-full text-sm font-semibold shadow-lg">
              Featured
            </div>
            
            <div className="grid md:grid-cols-2 gap-8 p-8">
              <div className="flex items-center justify-center">
                <div className="relative w-full max-w-md">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-400 blur-2xl opacity-30" />
                  <img 
                    src={featuredProduct.images?.[0]} 
                    alt={featuredProduct.name}
                    className="relative rounded-2xl shadow-2xl transform hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
              
              <div className="flex flex-col justify-center space-y-6">
                <h3 className="text-3xl font-bold text-gray-900">{featuredProduct.name}</h3>
                <p className="text-gray-600 text-lg leading-relaxed">{featuredProduct.description}</p>
                
                <div className="flex items-center gap-4">
                  <span className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    ${featuredProduct.price}
                  </span>
                  {featuredProduct.rating && (
                    <div className="flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full text-white font-semibold">
                      ⭐ {featuredProduct.rating.toFixed(1)}
                    </div>
                  )}
                </div>
                
                <button className="self-start px-8 py-3 bg-gradient-to-r from-gray-900 to-gray-700 text-white font-semibold rounded-xl hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                  View Details
                </button>
              </div>
            </div>
          </motion.div>
        </section>
      )}

      {/* Filter & Search Section */}
      <AnimatePresence>
        {showFilters && (
          <motion.section
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="container py-6"
          >
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <div className="grid md:grid-cols-4 gap-6">
                {/* Search */}
                <div className="relative">
                  <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                  />
                </div>

                {/* Category Filter */}
                <div className="flex flex-wrap gap-2">
                  {categories.map(category => (
                    <button
                      key={category}
                      onClick={() => setActiveCategory(category)}
                      className={`px-4 py-2 rounded-full transition-all ${
                        activeCategory === category
                          ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                {/* Sort Dropdown */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                >
                  <option value="default">Sort by: Featured</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Rating</option>
                </select>

                {/* View Toggle */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-3 rounded-lg transition-all ${
                      viewMode === 'grid'
                        ? 'bg-purple-100 text-purple-600'
                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    <FiGrid size={20} />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-3 rounded-lg transition-all ${
                      viewMode === 'list'
                        ? 'bg-purple-100 text-purple-600'
                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    <FiList size={20} />
                  </button>
                  <button
                    onClick={handleRefresh}
                    className="ml-auto p-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all"
                  >
                    <FiRefreshCw size={20} />
                  </button>
                </div>
              </div>

              {/* Price Range Slider */}
              <div className="mt-6 pt-6 border-t border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-700 font-medium">Price Range</span>
                  <span className="text-purple-600 font-bold">
                    ${priceRange[0]} - ${priceRange[1]}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={maxPrice}
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                  className="w-full h-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Products Section */}
      <section id="products" className="container py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Our Collection</h2>
            <p className="text-gray-600 mt-2">
              Showing {filteredProducts.length} products
              {searchTerm && ` for "${searchTerm}"`}
            </p>
          </div>
          
          <motion.div
            className="flex items-center gap-2 text-sm text-gray-500"
            animate={{ opacity: filteredProducts.length === 0 ? 0.5 : 1 }}
          >
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            {filteredProducts.length} items available
          </motion.div>
        </div>

        {/* Products Grid/List */}
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-4">
                  <div className="h-64 rounded-2xl bg-gradient-to-r from-gray-100 to-gray-200 animate-pulse" />
                  <div className="h-4 rounded-lg bg-gray-200 animate-pulse" />
                  <div className="h-4 w-3/4 rounded-lg bg-gray-200 animate-pulse" />
                </div>
              ))}
            </motion.div>
          ) : filteredProducts.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-16"
            >
              <div className="text-6xl mb-4">😕</div>
              <h3 className="text-2xl font-bold text-gray-700 mb-2">No products found</h3>
              <p className="text-gray-500 mb-6">Try adjusting your search or filter criteria</p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setActiveCategory('all');
                  setPriceRange([0, maxPrice]);
                }}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-xl hover:shadow-lg transition-all"
              >
                Clear All Filters
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="products"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={viewMode === 'grid' 
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
                : "space-y-6"
              }
            >
              {filteredProducts.map((p, index) => (
                <motion.div
                  key={p._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  layoutId={p._id}
                >
                  <ProductCard
                    id={p._id}
                    name={p.name}
                    price={p.price}
                    image={p.images?.[0]}
                    description={p.description}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Call to Action */}
      <section className="container py-16">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center bg-gradient-to-r from-purple-900 via-purple-800 to-pink-800 rounded-3xl p-12"
        >
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Elevate Your Lifestyle?
          </h2>
          <p className="text-purple-100 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of satisfied customers who have transformed their daily experiences with our premium collection.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-8 py-4 bg-white text-purple-900 font-bold rounded-xl hover:bg-gray-100 transform hover:-translate-y-1 transition-all duration-300 shadow-2xl">
              Browse All Products
            </button>
            <button className="px-8 py-4 bg-transparent border-2 border-white text-white font-bold rounded-xl hover:bg-white/10 transform hover:-translate-y-1 transition-all duration-300">
              Sign Up for Exclusive Offers
            </button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}