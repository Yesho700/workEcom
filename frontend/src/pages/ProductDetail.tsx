import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api/index.js';
import { MOCK_PRODUCTS } from '../mock/products.js';
import CheckoutModal from '../components/CheckoutModal.js';
import { motion, AnimatePresence } from 'framer-motion';
import { FiArrowLeft, FiShoppingCart, FiHeart, FiShare2, FiTruck, FiShield, FiCheckCircle, FiStar, FiChevronLeft, FiChevronRight, FiPlay } from 'react-icons/fi';
import { HiFire, HiTag } from 'react-icons/hi';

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
  reviews?: number;
  features?: string[];
  dimensions?: string;
  weight?: string;
  warranty?: string;
};

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [open, setOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showFeatures, setShowFeatures] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get<Product>(`/products/${id}`);
        const productData = res.data;
        setProduct(productData);
        
        // Load related products
        const relatedRes = await api.get<Product[]>('/products', {
          params: { category: productData.category, limit: 4 }
        });
        setRelatedProducts(relatedRes.data.filter(p => p._id !== id));
      } catch {
        const fallback = MOCK_PRODUCTS.find(p => p._id === id) ?? MOCK_PRODUCTS[0];
        setProduct(fallback);
        setRelatedProducts(MOCK_PRODUCTS.filter(p => p._id !== id).slice(0, 4));
      }
    }
    load();
  }, [id]);

  const primaryMedia = useMemo(() => {
    if (product?.videos?.[0]) return { type: 'video', src: product.videos[0] };
    if (product?.images?.[0]) return { type: 'image', src: product.images[0] };
    return null;
  }, [product]);

  const gallery = useMemo(() => 
    (product?.images || []).slice(0, 8), [product]
  );

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !isPlaying) return;
    
    const observer = new IntersectionObserver((entries) => {
      const e = entries[0];
      if (e.isIntersecting) {
        el.play().catch(() => {});
      } else {
        el.pause();
      }
    }, { threshold: 0.5 });
    
    observer.observe(el);
    return () => observer.disconnect();
  }, [isPlaying]);

  const toggleVideo = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(() => {});
    }
    setIsPlaying(!isPlaying);
  };

  const handleShare = async () => {
    if (navigator.share && product) {
      try {
        await navigator.share({
          title: product.name,
          text: product.description,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      // Show toast notification
      alert('Link copied to clipboard!');
    }
  };

  const handleAddToCart = () => {
    // Add to cart logic here
    setOpen(true);
  };

  const nextImage = () => {
    if (gallery.length > 0) {
      setSelectedImage((prev) => (prev + 1) % gallery.length);
    }
  };

  const prevImage = () => {
    if (gallery.length > 0) {
      setSelectedImage((prev) => (prev - 1 + gallery.length) % gallery.length);
    }
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        <div className="container py-20">
          <div className="max-w-4xl mx-auto">
            <div className="space-y-8">
              <div className="h-8 w-48 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg animate-pulse" />
              <div className="grid lg:grid-cols-2 gap-12">
                <div className="space-y-4">
                  <div className="h-[400px] bg-gradient-to-r from-gray-200 to-gray-300 rounded-3xl animate-pulse" />
                  <div className="grid grid-cols-4 gap-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="h-20 bg-gradient-to-r from-gray-200 to-gray-300 rounded-xl animate-pulse" />
                    ))}
                  </div>
                </div>
                <div className="space-y-6">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded animate-pulse" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isLowStock = product.stock < 10;
  const discountPercentage = product.price > 100 ? 15 : 0;
  const discountedPrice = discountPercentage ? product.price * (1 - discountPercentage / 100) : product.price;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Navigation Bar */}
      <motion.nav 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100"
      >
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors group"
            >
              <FiArrowLeft className="group-hover:-translate-x-1 transition-transform" />
              Back to Shop
            </button>
            
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsWishlisted(!isWishlisted)}
                className={`p-2 rounded-full transition-all ${
                  isWishlisted 
                    ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <FiHeart className={`${isWishlisted ? 'fill-current' : ''}`} />
              </button>
              
              <button
                onClick={handleShare}
                className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all"
              >
                <FiShare2 />
              </button>
            </div>
          </div>
        </div>
      </motion.nav>

      <main className="container py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto"
        >
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-8">
            <button onClick={() => navigate('/')} className="hover:text-purple-600 transition-colors">
              Home
            </button>
            <span>/</span>
            <span className="text-gray-700 font-medium">{product.category || 'Product'}</span>
            <span>/</span>
            <span className="text-gray-900 font-semibold truncate">{product.name}</span>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Media Gallery */}
            <div className="space-y-6">
              {/* Main Media */}
              <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-50">
                {primaryMedia?.type === 'video' ? (
                  <div className="relative">
                    <video
                      ref={videoRef}
                      src={primaryMedia.src}
                      muted
                      loop
                      playsInline
                      className="w-full h-[400px] object-cover"
                      onClick={toggleVideo}
                    />
                    <button
                      onClick={toggleVideo}
                      className="absolute inset-0 flex items-center justify-center group"
                    >
                      <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center group-hover:bg-white/30 transition-all">
                        <FiPlay className="text-white text-2xl ml-1" />
                      </div>
                    </button>
                  </div>
                ) : (
                  <div className="relative">
                    <img 
                      src={gallery[selectedImage] || '/placeholder.jpg'} 
                      alt={product.name}
                      className="w-full h-[400px] object-cover"
                    />
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 backdrop-blur-sm rounded-full hover:bg-white transition-all"
                    >
                      <FiChevronLeft className="text-gray-800" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 backdrop-blur-sm rounded-full hover:bg-white transition-all"
                    >
                      <FiChevronRight className="text-gray-800" />
                    </button>
                  </div>
                )}
                
                {/* Badges */}
                {discountPercentage > 0 && (
                  <div className="absolute top-4 left-4 bg-gradient-to-r from-rose-500 to-orange-500 text-white px-4 py-2 rounded-full font-bold shadow-lg">
                    -{discountPercentage}% OFF
                  </div>
                )}
                {isLowStock && (
                  <div className="absolute top-4 right-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-2 rounded-full font-bold shadow-lg">
                    <HiFire className="inline mr-1" />
                    Low Stock
                  </div>
                )}
              </div>

              {/* Thumbnail Gallery */}
              {gallery.length > 1 && (
                <div className="grid grid-cols-4 gap-3">
                  {gallery.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`relative rounded-xl overflow-hidden transition-all ${
                        selectedImage === index 
                          ? 'ring-3 ring-purple-500 scale-105 shadow-lg' 
                          : 'hover:scale-105'
                      }`}
                    >
                      <img 
                        src={img} 
                        alt={`View ${index + 1}`}
                        className="w-full h-20 object-cover"
                      />
                      {selectedImage === index && (
                        <div className="absolute inset-0 bg-purple-500/20" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-8">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">{product.name}</h1>
                
                {/* Rating */}
                {product.rating && (
                  <div className="flex items-center gap-3 mb-6">
                    <div className="flex items-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <FiStar 
                          key={star}
                          className={`w-5 h-5 ${
                            star <= Math.floor(product.rating!) 
                              ? 'text-yellow-400 fill-current' 
                              : star <= product.rating! 
                              ? 'text-yellow-400' 
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-gray-700 font-semibold">{product.rating.toFixed(1)}</span>
                    {product.reviews && (
                      <span className="text-gray-500">({product.reviews} reviews)</span>
                    )}
                  </div>
                )}
                
                <p className="text-gray-600 text-lg leading-relaxed">{product.description}</p>
              </div>

              {/* Price Section */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6">
                <div className="flex items-center gap-4">
                  {discountPercentage > 0 ? (
                    <>
                      <span className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                        ${discountedPrice.toFixed(2)}
                      </span>
                      <span className="text-2xl text-gray-400 line-through">${product.price.toFixed(2)}</span>
                      <span className="px-3 py-1 bg-gradient-to-r from-rose-500 to-orange-500 text-white rounded-full font-bold">
                        Save ${(product.price - discountedPrice).toFixed(2)}
                      </span>
                    </>
                  ) : (
                    <span className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                      ${product.price.toFixed(2)}
                    </span>
                  )}
                </div>
                
                {/* Stock Status */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-700 font-medium">Availability</span>
                    <span className={`font-semibold ${isLowStock ? 'text-amber-600' : 'text-green-600'}`}>
                      {isLowStock ? `${product.stock} left in stock` : 'In Stock'}
                    </span>
                  </div>
                  {isLowStock && (
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-amber-500 to-orange-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${(product.stock / 10) * 100}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Quantity & Actions */}
              <div className="space-y-6">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-4 bg-gray-100 rounded-xl p-2">
                    <button 
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-lg transition-all"
                    >
                      -
                    </button>
                    <span className="text-xl font-bold w-8 text-center">{quantity}</span>
                    <button 
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-10 h-10 flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-lg transition-all"
                    >
                      +
                    </button>
                  </div>
                  
                  <div className="text-lg font-semibold text-gray-700">
                    Total: <span className="text-purple-600">${(discountedPrice * quantity).toFixed(2)}</span>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleAddToCart}
                    className="flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all"
                  >
                    <FiShoppingCart />
                    Add to Cart
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setOpen(true)}
                    className="flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-gray-900 to-gray-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all"
                  >
                    Buy Now
                  </motion.button>
                </div>
              </div>

              {/* Features & Details */}
              <div className="border-t border-gray-100 pt-8">
                <button
                  onClick={() => setShowFeatures(!showFeatures)}
                  className="flex items-center justify-between w-full text-left"
                >
                  <h3 className="text-xl font-bold text-gray-900">Features & Specifications</h3>
                  <div className="transform transition-transform">
                    {showFeatures ? '−' : '+'}
                  </div>
                </button>
                
                <AnimatePresence>
                  {showFeatures && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 space-y-4">
                        {product.features?.map((feature, index) => (
                          <div key={index} className="flex items-center gap-3">
                            <FiCheckCircle className="text-green-500 flex-shrink-0" />
                            <span className="text-gray-700">{feature}</span>
                          </div>
                        ))}
                        
                        {product.dimensions && (
                          <div className="flex items-center gap-3">
                            <HiTag className="text-purple-500" />
                            <span className="text-gray-700">Dimensions: {product.dimensions}</span>
                          </div>
                        )}
                        
                        {product.weight && (
                          <div className="flex items-center gap-3">
                            <HiTag className="text-purple-500" />
                            <span className="text-gray-700">Weight: {product.weight}</span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
                  <FiTruck className="text-2xl text-purple-600" />
                  <div>
                    <div className="font-semibold text-gray-900">Free Shipping</div>
                    <div className="text-sm text-gray-500">Over $50</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
                  <FiShield className="text-2xl text-purple-600" />
                  <div>
                    <div className="font-semibold text-gray-900">{product.warranty || '2-Year Warranty'}</div>
                    <div className="text-sm text-gray-500">Quality Guarantee</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <section className="mt-20">
              <h2 className="text-2xl font-bold text-gray-900 mb-8">You May Also Like</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.map((relatedProduct) => (
                  <motion.div
                    key={relatedProduct._id}
                    whileHover={{ y: -8 }}
                    className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-purple-200 hover:shadow-xl transition-all duration-300 cursor-pointer"
                    onClick={() => navigate(`/products/${relatedProduct._id}`)}
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img 
                        src={relatedProduct.images?.[0]} 
                        alt={relatedProduct.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 truncate">{relatedProduct.name}</h3>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-lg font-bold text-purple-600">${relatedProduct.price}</span>
                        {relatedProduct.rating && (
                          <div className="flex items-center gap-1 text-sm text-gray-500">
                            <FiStar className="text-yellow-400 fill-current" />
                            {relatedProduct.rating.toFixed(1)}
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>
          )}
        </motion.div>
      </main>

      {/* Checkout Modal */}
      <CheckoutModal 
        open={open} 
        onClose={() => setOpen(false)} 
        product={{
          _id: product._id, 
          name: product.name, 
          price: discountedPrice,
          originalPrice: discountPercentage > 0 ? product.price : undefined,
          images: product.images,
          quantity: quantity
        }} 
      />
    </div>
  );
}