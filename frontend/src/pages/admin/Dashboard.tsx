import { useEffect, useState, useMemo } from 'react';
import { api } from '../../api/index.js';
import { useNavigate } from 'react-router-dom';
import {
  Upload, X, Trash2, Eye, Loader2, LogOut, Plus, Edit3, Search,
  Filter, Package, TrendingUp, Users, DollarSign, BarChart3,
  ChevronRight, EyeOff, ToggleLeft, ToggleRight, Sparkles,
  Image as ImageIcon, Video, Copy, Check, Grid, List, Calendar,
  TrendingDown, Star, ShoppingCart, AlertCircle, MoreVertical,
  Download, Settings, Bell, Home
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

type Product = {
  _id?: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  videos: string[];
  stock: number;
  isActive: boolean;
  category?: string;
  createdAt?: string;
  updatedAt?: string;
  sales?: number;
  rating?: number;
};

const emptyProduct: Product = {
  name: '',
  description: '',
  price: 0,
  images: [],
  videos: [],
  stock: 0,
  isActive: true,
  category: '',
};

export default function Dashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<'image' | 'video' | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive' | 'low-stock'>('all');
  const [showPreview, setShowPreview] = useState<{ url: string; type: 'image' | 'video' } | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month');
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const activeProducts = products.filter(p => p.isActive).length;
    const totalValue = products.reduce((sum, p) => sum + (p.price * p.stock), 0);
    const lowStock = products.filter(p => p.stock < 10).length;
    const totalSales = products.reduce((sum, p) => sum + (p.sales || 0), 0);
    const avgRating = products.length > 0
      ? products.reduce((sum, p) => sum + (p.rating || 0), 0) / products.length
      : 0;

    return { totalProducts, activeProducts, totalValue, lowStock, totalSales, avgRating };
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = activeFilter === 'all' ||
        (activeFilter === 'active' && product.isActive) ||
        (activeFilter === 'inactive' && !product.isActive) ||
        (activeFilter === 'low-stock' && product.stock < 10);
      return matchesSearch && matchesFilter;
    });
  }, [products, searchTerm, activeFilter]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/admin/login');
      return;
    }
    loadProducts();
  }, []);

  async function loadProducts() {
    try {
      const res = await api.get<Product[]>('/products');
      // Add mock sales data for demo
      const productsWithSales = res.data.map(p => ({
        ...p,
        sales: Math.floor(Math.random() * 1000),
        rating: Math.random() * 2 + 3 // Random rating between 3-5
      }));
      setProducts(productsWithSales);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  }

  // Chart Data Configurations
  const salesData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
    datasets: [
      {
        label: 'Sales',
        data: [65, 78, 66, 44, 56, 67, 75],
        borderColor: 'rgb(99, 102, 241)',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const categoryData = {
    labels: ['Electronics', 'Fashion', 'Home', 'Sports', 'Books'],
    datasets: [
      {
        label: 'Products by Category',
        data: [12, 19, 8, 15, 7],
        backgroundColor: [
          'rgba(99, 102, 241, 0.8)',
          'rgba(236, 72, 153, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const stockData = {
    labels: filteredProducts.slice(0, 5).map(p => p.name.substring(0, 15) + '...'),
    datasets: [
      {
        label: 'Current Stock',
        data: filteredProducts.slice(0, 5).map(p => p.stock),
        backgroundColor: 'rgba(99, 102, 241, 0.8)',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  async function uploadFile(file: File, type: 'image' | 'video') {
    try {
      setUploading(type);
      setUploadProgress(0);

      const { data: signedData } = await api.post('/media/cloudinary/sign', {
        folder: `products/${type}s`,
        resourceType: type,
      });
      setUploadProgress(30);

      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', signedData.apiKey);
      formData.append('timestamp', signedData.timestamp.toString());
      formData.append('signature', signedData.signature);
      formData.append('folder', signedData.folder);
      formData.append('transformation', 'q_auto,f_auto');

      setUploadProgress(50);

      const uploadUrl = `https://api.cloudinary.com/v1_1/${signedData.cloudName}/${type}/upload`;
      const response = await fetch(uploadUrl, {
        method: 'POST',
        body: formData,
      });

      setUploadProgress(80);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Upload failed');
      }

      const result = await response.json();
      setUploadProgress(100);

      return result.secure_url;
    } catch (error) {
      console.error('Upload error:', error);
      alert(`Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    } finally {
      setTimeout(() => {
        setUploading(null);
        setUploadProgress(0);
      }, 500);
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !selected) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('Image size must be less than 10MB');
      return;
    }

    try {
      const imageUrl = await uploadFile(file, 'image');
      setSelected(prev => prev ? {
        ...prev,
        images: [...prev.images, imageUrl]
      } : null);
      alert('Image uploaded successfully!');
    } catch (error) {
      console.error('Image upload failed:', error);
    } finally {
      e.target.value = '';
    }
  }

  async function handleVideoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !selected) return;

    if (!file.type.startsWith('video/')) {
      alert('Please select a video file');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      alert('Video size must be less than 50MB');
      return;
    }

    try {
      const videoUrl = await uploadFile(file, 'video');
      setSelected(prev => prev ? {
        ...prev,
        videos: [...prev.videos, videoUrl]
      } : null);
      alert('Video uploaded successfully!');
    } catch (error) {
      console.error('Video upload failed:', error);
    } finally {
      e.target.value = '';
    }
  }

  async function saveProduct() {
    if (!selected || !selected.name.trim() || selected.price <= 0) {
      alert('Please fill in required fields');
      return;
    }

    setSaving(true);
    try {
      let response;

      if (selected._id) {
        response = await api.put(`/products/${selected._id}`, {
          name: selected.name,
          description: selected.description,
          price: selected.price,
          stock: selected.stock,
          isActive: selected.isActive,
          images: selected.images,
          videos: selected.videos,
          category: selected.category,
        });
      } else {
        response = await api.post('/products', {
          name: selected.name,
          description: selected.description,
          price: selected.price,
          stock: selected.stock,
          isActive: selected.isActive,
          images: selected.images,
          videos: selected.videos,
          category: selected.category,
        });
      }

      setSelected(response.data);
      await loadProducts();
      alert(selected._id ? 'Product updated!' : 'Product created!');

      if (!selected._id) {
        setSelected(null);
        setFormOpen(false);
      }

    } catch (error: any) {
      console.error('Save error:', error);
      alert(error.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(id: string, imagesArr: string[], videosArr: string[]) {
    try {
      await batchDeleteMedia(imagesArr, videosArr);
      await api.delete(`/products/${id}`);
      await loadProducts();
      alert('Product deleted!');
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete product');
    }
  }

  async function batchDeleteMedia(imageUrls: string[] = [], videoUrls: string[] = []) {
    if ((!imageUrls || imageUrls.length === 0) && (!videoUrls || videoUrls.length === 0)) return;

    const totalCount = imageUrls.length + videoUrls.length;
    if (!confirm(`Delete ${totalCount} media files permanently?`)) return;

    try {
      // Extract public IDs from URLs
      const imagePublicIds = imageUrls.map(url => extractPublicIdFromUrl(url)).filter(id => id);
      const videoPublicIds = videoUrls.map(url => extractPublicIdFromUrl(url)).filter(id => id);

      if (imagePublicIds.length === 0 && videoPublicIds.length === 0) {
        throw new Error('No valid public IDs found');
      }

      // Call batch delete API
      const response = await api.post('/media/cloudinary/batch-delete', {
        imagePublicIds,
        videoPublicIds
      });

      if (response.data.success) {
        // Remove deleted images from local state
        if (imageUrls.length > 0 && selected) {
          setSelected(prev => prev ? {
            ...prev,
            images: prev.images.filter(img => !imageUrls.includes(img))
          } : null);
        }

        // Remove deleted videos from local state
        if (videoUrls.length > 0 && selected) {
          setSelected(prev => prev ? {
            ...prev,
            videos: prev.videos.filter(video => !videoUrls.includes(video))
          } : null);
        }

        const deleted = response.data.details.totalDeleted;
        const failed = response.data.details.totalFailed;

        if (failed > 0) {
          alert(`Deleted ${deleted} files, ${failed} failed`);
        } else {
          alert(`Deleted ${deleted} files successfully`);
        }
      }

    } catch (error: any) {
      console.error('Batch delete error:', error);
      alert('Failed to delete files');
    }
  }

  async function removeMedia(type: 'image' | 'video', index: number, url: string) {
    if (!selected || !confirm('Delete this media permanently?')) return;

    try {
      // Extract public ID from Cloudinary URL
      const publicId = extractPublicIdFromUrl(url);

      // Call delete API
      await api.post('/media/cloudinary/delete', {
        publicId,
        resourceType: type
      });

      // Remove from local state
      if (type === 'image') {
        setSelected(prev => prev ? {
          ...prev,
          images: prev.images.filter((_, i) => i !== index)
        } : null);
      } else {
        setSelected(prev => prev ? {
          ...prev,
          videos: prev.videos.filter((_, i) => i !== index)
        } : null);
      }

      alert('Media deleted successfully');

    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete media');
    }
  }

  // Simple helper to extract public ID
  function extractPublicIdFromUrl(url: string): string {
    try {
      // If URL is from Cloudinary
      if (url.includes('cloudinary.com') && url.includes('/upload/')) {
        // Get everything after /upload/
        const parts = url.split('/upload/');
        if (parts.length > 1) {
          // Remove version and file extension
          const afterUpload = parts[1];
          const withoutVersion = afterUpload.replace(/^v\d+\//, '');
          return withoutVersion.split('.')[0]; // Remove file extension
        }
      }

      // For non-Cloudinary URLs, create a simple ID
      return url.split('/').pop()?.split('.')[0] || '';
    } catch (error) {
      console.error('Failed to extract public ID:', error);
      return '';
    }
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
    setCopiedUrl(text);
    setTimeout(() => setCopiedUrl(null), 2000);
  }

  function selectForEdit(product: Product) {
    setSelected(product);
    setFormOpen(true);
  }

  function handleCreateNew() {
    setSelected({ ...emptyProduct });
    setFormOpen(true);
  }

  function handleLogout() {
    localStorage.removeItem('token');
    navigate('/admin/login');
  }

  const topProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => (b.sales || 0) - (a.sales || 0))
      .slice(0, 5);
  }, [products]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-lg border-b border-gray-200">
        <div className="px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors lg:hidden"
              >
                <Grid className="w-5 h-5 text-gray-600" />
              </button>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
                  <p className="text-xs text-gray-600">Product Management System</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative">
                <Bell className="w-5 h-5 text-gray-600" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Settings className="w-5 h-5 text-gray-600" />
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar - Product Listing */}
        <motion.aside
          initial={false}
          animate={{ width: sidebarCollapsed ? '0px' : '350px' }}
          className={`hidden lg:block bg-white border-r border-gray-200 overflow-hidden ${sidebarCollapsed ? 'lg:w-0' : 'lg:w-[350px]'}`}
        >
          <div className="h-[calc(100vh-73px)] overflow-y-auto">
            {/* Sidebar Header */}
            <div className="p-4 border-b">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Products ({filteredProducts.length})</h2>
                <button
                  onClick={handleCreateNew}
                  className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-medium rounded-lg hover:shadow-md transition-all"
                >
                  <Plus className="w-4 h-4" />
                  Create
                </button>
              </div>

              {/* Search */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
                />
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-2 mb-4">
                {(['all', 'active', 'inactive', 'low-stock'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${activeFilter === filter
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                  >
                    {filter === 'low-stock' ? 'Low Stock' : filter.charAt(0).toUpperCase() + filter.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Product List */}
            <div className="p-2">
              <AnimatePresence>
                {loading ? (
                  <div className="space-y-3 p-4">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gray-200 rounded-lg animate-pulse"></div>
                        <div className="flex-1">
                          <div className="h-3 bg-gray-200 rounded mb-2"></div>
                          <div className="h-2 bg-gray-200 rounded w-2/3"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-sm text-gray-500">No products found</p>
                  </div>
                ) : (
                  filteredProducts.map((product, index) => (
                    <motion.div
                      key={product._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => selectForEdit(product)}
                      className={`p-3 rounded-lg mb-2 cursor-pointer transition-all hover:bg-gray-50 ${selected?._id === product._id ? 'bg-blue-50 border border-blue-200' : 'hover:border hover:border-gray-200'
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative w-14 h-14 flex-shrink-0">
                          {product.images[0] ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-full h-full object-cover rounded-lg border"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg border flex items-center justify-center">
                              <Package className="w-6 h-6 text-gray-400" />
                            </div>
                          )}
                          <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${product.isActive ? 'bg-green-500' : 'bg-gray-400'
                            }`} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-1">
                            <h3 className="font-medium text-gray-900 truncate text-sm">{product.name}</h3>
                            <span className="text-xs font-bold text-gray-700">₹{product.price}</span>
                          </div>

                          <div className="flex items-center gap-2 mb-1">
                            <span className={`px-1.5 py-0.5 text-xs rounded ${product.stock < 10 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                              }`}>
                              Stock: {product.stock}
                            </span>
                            {product.category && (
                              <span className="text-xs text-gray-500">{product.category}</span>
                            )}
                          </div>

                          {product.sales && (
                            <div className="flex items-center gap-1 text-xs text-gray-500">
                              <TrendingUp className="w-3 h-3" />
                              {product.sales} sales
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.aside>

        {/* Main Content - Analytics Dashboard */}
        <main className="flex-1 overflow-auto h-[calc(100vh-73px)]">
          <div className="p-6">
            {/* Analytics Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
                <p className="text-gray-600 mt-1">Overview of your store performance</p>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  {(['week', 'month', 'year'] as const).map((range) => (
                    <button
                      key={range}
                      onClick={() => setTimeRange(range)}
                      className={`px-3 py-1.5 text-sm rounded-lg transition-all ${timeRange === range
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                      {range.charAt(0).toUpperCase() + range.slice(1)}
                    </button>
                  ))}
                </div>

                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Download className="w-4 h-4" />
                  Export
                </button>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <motion.div
                whileHover={{ y: -4 }}
                className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Total Products</p>
                    <h3 className="text-3xl font-bold text-gray-900">{stats.totalProducts}</h3>
                    <p className="text-xs text-green-600 mt-1 flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      +12% from last month
                    </p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-xl">
                    <Package className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ y: -4 }}
                className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Active Products</p>
                    <h3 className="text-3xl font-bold text-gray-900">{stats.activeProducts}</h3>
                    <p className="text-xs text-green-600 mt-1 flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      +8% from last month
                    </p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ y: -4 }}
                className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Inventory Value</p>
                    <h3 className="text-3xl font-bold text-gray-900">₹{stats.totalValue.toLocaleString()}</h3>
                    <p className="text-xs text-green-600 mt-1 flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      +15% from last month
                    </p>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-xl">
                    <DollarSign className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ y: -4 }}
                className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Low Stock</p>
                    <h3 className="text-3xl font-bold text-gray-900">{stats.lowStock}</h3>
                    <p className="text-xs text-red-600 mt-1 flex items-center">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      Needs attention
                    </p>
                  </div>
                  <div className="p-3 bg-amber-100 rounded-xl">
                    <AlertCircle className="w-6 h-6 text-amber-600" />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Sales Chart */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm"
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Sales Overview</h3>
                    <p className="text-sm text-gray-600">Monthly sales performance</p>
                  </div>
                  <div className="text-sm text-gray-500">{timeRange} view</div>
                </div>
                <div className="h-64">
                  <Line data={salesData} options={chartOptions} />
                </div>
              </motion.div>

              {/* Category Distribution */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm"
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Category Distribution</h3>
                    <p className="text-sm text-gray-600">Products by category</p>
                  </div>
                  <div className="text-sm text-gray-500">Top 5 categories</div>
                </div>
                <div className="h-64">
                  <Pie data={categoryData} options={chartOptions} />
                </div>
              </motion.div>
            </div>

            {/* Bottom Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Products */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm"
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Top Selling Products</h3>
                    <p className="text-sm text-gray-600">Best performing products</p>
                  </div>
                  <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                    View all →
                  </button>
                </div>

                <div className="space-y-4">
                  {topProducts.map((product, index) => (
                    <div key={product._id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="text-lg font-bold text-gray-300 w-8">{index + 1}</div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 truncate">{product.name}</h4>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-sm text-gray-600">₹{product.price}</span>
                          <span className="text-sm text-gray-500">•</span>
                          <span className="text-sm text-gray-600">{product.sales} sales</span>
                          {product.rating && (
                            <>
                              <span className="text-sm text-gray-500">•</span>
                              <div className="flex items-center gap-1">
                                <Star className="w-3 h-3 text-yellow-400 fill-current" />
                                <span className="text-sm text-gray-600">{product.rating.toFixed(1)}</span>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => selectForEdit(product)}
                        className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Stock Chart */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm"
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Stock Levels</h3>
                    <p className="text-sm text-gray-600">Current inventory status</p>
                  </div>
                  <button className="px-3 py-1.5 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors">
                    Reorder Low Stock
                  </button>
                </div>
                <div className="h-64">
                  <Bar data={stockData} options={chartOptions} />
                </div>
              </motion.div>
            </div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100 rounded-2xl p-6"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Need help managing your store?</h3>
                  <p className="text-gray-600 mt-1">Check out our guides and best practices</p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleCreateNew}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all"
                  >
                    Create New Product
                  </button>
                  <button className="px-6 py-3 bg-white border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all">
                    View Reports
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </main>
      </div>

      {/* Product Form Modal */}
      <AnimatePresence>
        {formOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setFormOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 bg-white border-b p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      {selected?._id ? 'Edit Product' : 'Create New Product'}
                    </h2>
                    <p className="text-gray-600 mt-1">
                      {selected?._id ? 'Update product details' : 'Add a new product to your store'}
                    </p>
                  </div>
                  <button
                    onClick={() => setFormOpen(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
                {/* Product Form Content */}
                {selected && (
                  <div className="space-y-6">
                    {/* Basic Fields */}
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Product Name *
                        </label>
                        <input
                          type="text"
                          value={selected.name}
                          onChange={(e) => setSelected({ ...selected, name: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                          placeholder="Enter product name"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Price (₹) *
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={selected.price}
                          onChange={(e) => setSelected({ ...selected, price: Number(e.target.value) })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Description
                      </label>
                      <textarea
                        value={selected.description}
                        onChange={(e) => setSelected({ ...selected, description: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        placeholder="Describe your product..."
                      />
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Stock *
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={selected.stock}
                          onChange={(e) => setSelected({ ...selected, stock: Number(e.target.value) })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Category
                        </label>
                        <input
                          type="text"
                          value={selected.category || ''}
                          onChange={(e) => setSelected({ ...selected, category: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                          placeholder="e.g., Electronics"
                        />
                      </div>

                      <div className="flex items-center justify-end">
                        <label className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selected.isActive}
                            onChange={(e) => setSelected({ ...selected, isActive: e.target.checked })}
                            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                          />
                          <span className="text-sm font-semibold text-gray-700">Active Product</span>
                        </label>
                      </div>
                    </div>

                    {/* Image Upload */}
                    <div className="border-t pt-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">Product Images</h3>
                          <p className="text-sm text-gray-500">Upload product images (Max 10MB each)</p>
                        </div>
                        <div className="relative">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                            id="image-upload-modal"
                            disabled={uploading !== null}
                          />
                          <label
                            htmlFor="image-upload-modal"
                            className={`px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-all flex items-center gap-2 cursor-pointer ${uploading === 'image' ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            {uploading === 'image' ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <ImageIcon className="w-4 h-4" />
                            )}
                            Upload Image
                          </label>
                        </div>
                      </div>

                      {selected.images.length > 0 && (
                        <div className="grid grid-cols-4 gap-3">
                          {selected.images.map((url, index) => (
                            <div key={index} className="relative group">
                              <img
                                src={url}
                                alt={`Product ${index + 1}`}
                                className="w-full h-24 object-cover rounded-lg border"
                              />
                              <div className="absolute inset-0 bg-black/50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                <button
                                  onClick={() => setShowPreview({ url, type: 'image' })}
                                  className="p-2 bg-white rounded-full hover:bg-gray-100"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => removeMedia('image', index, url)}
                                  className="p-2 bg-white rounded-full hover:bg-gray-100"
                                >
                                  <Trash2 className="w-4 h-4 text-red-600" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Video Upload Section */}
                    <div className="border-t pt-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">Product Videos (Optional)</h3>
                          <p className="text-sm text-gray-500">Upload product videos (Max 50MB each)</p>
                        </div>
                        <div className="relative">
                          <input
                            type="file"
                            accept="video/*"
                            onChange={handleVideoUpload}
                            className="hidden"
                            id="video-upload-modal"
                            disabled={uploading !== null}
                          />
                          <label
                            htmlFor="video-upload-modal"
                            className={`px-4 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-all flex items-center gap-2 cursor-pointer ${uploading === 'video' ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            {uploading === 'video' ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Video className="w-4 h-4" />
                            )}
                            Upload Video
                          </label>
                        </div>
                      </div>

                      {uploading === 'video' && (
                        <div className="mb-4">
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-green-600">Uploading video...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-green-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                        </div>
                      )}

                      {selected.videos.length > 0 && (
                        <div className="space-y-3">
                          {selected.videos.map((url, index) => (
                            <div key={index} className="relative group">
                              <video
                                src={url}
                                className="w-full h-32 object-cover rounded-lg border bg-black"
                                controls
                              />
                              <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  onClick={() => setShowPreview({ url, type: 'video' })}
                                  className="p-2 bg-white rounded-full hover:bg-gray-100"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => removeMedia('video', index, url)}
                                  className="p-2 bg-white rounded-full hover:bg-gray-100"
                                >
                                  <Trash2 className="w-4 h-4 text-red-600" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Form Actions */}
                    <div className="border-t pt-6">
                      <div className="flex items-center justify-between">
                        {/* Left side - Delete button for existing products */}
                        {selected?._id && (
                          <button
                            onClick={() => {
                              if (confirm(`Are you sure you want to delete "${selected.name}"? This action cannot be undone.`)) {
                                deleteProduct(selected._id!, selected.images, selected.videos);
                                setFormOpen(false);
                              }
                            }}
                            className="px-6 py-3 text-red-600 hover:text-red-700 font-medium flex items-center gap-2 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                            Delete Product
                          </button>
                        )}

                        {/* Right side - Cancel and Save buttons */}
                        <div className="flex items-center gap-4">
                          <button
                            onClick={() => setFormOpen(false)}
                            className="px-6 py-3 text-gray-700 hover:text-gray-900 font-medium hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={saveProduct}
                            disabled={saving || !selected?.name.trim() || selected?.price <= 0}
                            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                          >
                            {saving ? (
                              <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                {selected?._id ? 'Updating...' : 'Creating...'}
                              </>
                            ) : (
                              selected?._id ? 'Update Product' : 'Create Product'
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Media Preview Modal */}
      <AnimatePresence>
        {showPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[60] p-4"
            onClick={() => setShowPreview(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-lg font-semibold text-gray-900">
                  {showPreview.type === 'image' ? 'Image Preview' : 'Video Preview'}
                </h3>
                <button
                  onClick={() => setShowPreview(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-2 flex items-center justify-center">
                {showPreview.type === 'image' ? (
                  <img
                    src={showPreview.url}
                    alt="Preview"
                    className="max-h-[70vh] w-auto object-contain"
                  />
                ) : (
                  <video
                    src={showPreview.url}
                    controls
                    autoPlay
                    className="max-h-[70vh] w-auto"
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}