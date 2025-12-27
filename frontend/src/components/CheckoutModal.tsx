import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShoppingBag,
  Phone,
  MapPin,
  User,
  Package,
  CheckCircle,
  Loader2,
  AlertCircle,
} from 'lucide-react';

type Props = {
  open: boolean;
  onClose: () => void;
  product: {
    _id: string;
    name: string;
    price: number;
    images: string[];
    originalPrice?: number;
    quantity?: number;
  };
};

export default function CheckoutModal({ open, onClose, product }: Props) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) {
      setTimeout(() => {
        setName('');
        setPhone('');
        setAddress('');
        setQuantity(1);
        setNotes('');
        setSuccess(false);
        setErrors({});
      }, 300);
    } else if (product.quantity) {
      setQuantity(product.quantity);
    }
  }, [open, product.quantity]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) newErrors.name = 'Name is required';
    if (!phone.trim()) newErrors.phone = 'Phone is required';
    else if (!/^[0-9+\-\s]{10,}$/.test(phone))
      newErrors.phone = 'Enter a valid phone number';
    if (!address.trim()) newErrors.address = 'Address is required';
    if (quantity < 1) newErrors.quantity = 'Quantity must be at least 1';
    if (quantity > 99) newErrors.quantity = 'Maximum quantity is 99';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const whatsappNumber =
    import.meta.env.VITE_WHATSAPP_NUMBER || '7007503441';

  const totalPrice = product.price * quantity;
  const discount = product.originalPrice
    ? (product.originalPrice - product.price) * quantity
    : 0;

  const openWhatsApp = () => {
    if (!validateForm()) return;

    setLoading(true);

    const site = window.location.origin;
    const link = `${site}/product/${product._id}`;
    const image = product.images?.[0] ?? '';

    const message =
      `🛍️ *New Order Request*\n\n` +
      `*Product:* ${product.name}\n` +
      `💰 *Price:* $${product.price}\n` +
      `📦 *Quantity:* ${quantity}\n` +
      `💳 *Total:* $${totalPrice.toFixed(2)}\n` +
      `${discount > 0 ? `🎯 *Discount:* $${discount.toFixed(2)}\n` : ''}\n` +
      `👤 *Name:* ${name}\n` +
      `📱 *Phone:* ${phone}\n` +
      `📍 *Address:* ${address}\n` +
      `${notes ? `📝 *Notes:* ${notes}\n` : ''}\n` +
      `🔗 *Product Link:* ${link}\n` +
      `${image ? `🖼️ *Image:* ${image}\n` : ''}\n\n` +
      `— Order placed via Premium Shop`;

    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
      message
    )}`;

    setTimeout(() => {
      window.open(url, '_blank');
      setLoading(false);
      setSuccess(true);

      setTimeout(onClose, 2000);
    }, 1000);
  };

  const handleClose = () => {
    if (!loading) onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-[101] flex items-center justify-center p-3 sm:p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-2xl max-h-[90vh] flex flex-col"
            >
              <div className="bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col h-full">
                {/* Header */}
                <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <ShoppingBag className="w-5 h-5 text-white" />
                      <h2 className="text-lg font-bold text-white">
                        {success ? 'Order Confirmed' : 'Complete Order'}
                      </h2>
                    </div>
                    {!success && (
                      <button onClick={handleClose}>
                        <X className="w-5 h-5 text-white" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Scrollable Content */}
                {success ? (
                  <div className="p-6 text-center">
                    <CheckCircle className="w-16 h-16 mx-auto text-green-600 mb-4" />
                    <h3 className="text-xl font-bold">Order Placed!</h3>
                    <p className="text-gray-600 mt-2">
                      We will contact you on WhatsApp shortly.
                    </p>
                  </div>
                ) : (
                  <div className="p-4 sm:p-6 overflow-y-auto flex-1">
                    {/* Product Summary */}
                    <div className="flex gap-3 mb-4">
                      {product.images?.[0] && (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg object-cover"
                        />
                      )}
                      <div>
                        <p className="font-semibold">{product.name}</p>
                        <p className="text-purple-600 font-bold">
                          ${product.price}
                        </p>
                      </div>
                    </div>

                    {/* Quantity */}
                    <div className="flex items-center justify-between mb-4">
                      <span>Quantity</span>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className="w-7 h-7 bg-gray-200 rounded"
                        >
                          -
                        </button>
                        <span className="font-bold">{quantity}</span>
                        <button
                          onClick={() => setQuantity(quantity + 1)}
                          className="w-7 h-7 bg-gray-200 rounded"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Inputs */}
                    {[
                      {
                        label: 'Full Name',
                        icon: <User className="w-4 h-4" />,
                        value: name,
                        set: setName,
                        error: errors.name,
                      },
                      {
                        label: 'Phone',
                        icon: <Phone className="w-4 h-4" />,
                        value: phone,
                        set: setPhone,
                        error: errors.phone,
                      },
                    ].map((f, i) => (
                      <div key={i} className="mb-3">
                        <label className="flex items-center gap-2 text-sm font-medium">
                          {f.icon} {f.label}
                        </label>
                        <input
                          value={f.value}
                          onChange={(e) => f.set(e.target.value)}
                          className="input"
                        />
                        {f.error && (
                          <p className="text-sm text-red-600">{f.error}</p>
                        )}
                      </div>
                    ))}

                    <label className="flex items-center gap-2 text-sm font-medium">
                      <MapPin className="w-4 h-4" /> Address
                    </label>
                    <textarea
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="textarea mb-4"
                      rows={3}
                    />

                    <label className="flex items-center gap-2 text-sm font-medium">
                      <Package className="w-4 h-4" /> Notes
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="textarea"
                      rows={2}
                    />
                  </div>
                )}

                {/* Footer */}
                {!success && (
                  <div className="p-4 border-t flex gap-3">
                    <button
                      onClick={handleClose}
                      className="btn btn-outline flex-1"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={openWhatsApp}
                      className="btn btn-primary flex-1"
                      disabled={loading}
                    >
                      {loading ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        'Order via WhatsApp'
                      )}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
