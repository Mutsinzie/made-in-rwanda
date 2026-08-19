import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Product, Business, Review } from '../types';
import { api } from '../services/api';
import { handleImageError } from '../utils/imageUtils';
import {
  X,
  Heart,
  Share2,
  Phone,
  MessageSquare,
  ShoppingBag,
  Building2,
  MapPin,
  CheckCircle,
  ShieldCheck,
  Star,
  Clock,
  Sparkles,
  ChevronRight,
  ExternalLink,
  ThumbsUp,
  Tag,
  Info
} from 'lucide-react';

export const ProductDetailsModal: React.FC = () => {
  const {
    selectedProduct,
    closeProductDetails,
    formatPrice,
    favoriteIds,
    toggleFavorite,
    openOrderModal,
    openContactModal,
    t,
    showToast
  } = useApp();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [business, setBusiness] = useState<Business | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Review Form
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!selectedProduct) return;
    setActiveImageIndex(0);
    
    // Set default variants
    const defaults: Record<string, string> = {};
    if (selectedProduct.variants && selectedProduct.variants.length > 0) {
      selectedProduct.variants.forEach(v => {
        if (v.options && v.options.length > 0) {
          defaults[v.name] = v.options[0];
        }
      });
    }
    setSelectedVariants(defaults);

    // Fetch full product details (seller, reviews, related)
    const fetchDetails = async () => {
      try {
        setLoadingDetails(true);
        const res = await api.getProductById(selectedProduct.id);
        setBusiness(res.business);
        setReviews(res.reviews || []);
        setRelatedProducts(res.relatedProducts || []);
      } catch (err) {
        console.error('Failed to load product details', err);
      } finally {
        setLoadingDetails(false);
      }
    };
    fetchDetails();
  }, [selectedProduct]);

  if (!selectedProduct) return null;

  const isFavorited = favoriteIds.has(selectedProduct.id);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Product link copied to clipboard!', 'info');
    }
  };

  const handleVariantSelect = (variantName: string, option: string) => {
    setSelectedVariants(prev => ({ ...prev, [variantName]: option }));
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await api.addReview(selectedProduct.id, {
        rating: newRating,
        comment: newComment
      });
      if (res.success) {
        setReviews(prev => [res.review, ...prev]);
        setNewComment('');
        showToast('Thank you for your review!', 'success');
      }
    } catch {
      showToast('Failed to post review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50 sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <span className="text-lg">🇷🇼</span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Made in Rwanda Product Showcase
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-full transition-colors"
              title="Share"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => toggleFavorite(selectedProduct)}
              className={`p-2 rounded-full transition-colors ${
                isFavorited ? 'text-rose-600 bg-rose-50' : 'text-slate-500 hover:text-rose-600 hover:bg-slate-200'
              }`}
              title="Favorite"
            >
              <Heart className="w-4 h-4 fill-current" />
            </button>
            <button
              onClick={closeProductDetails}
              className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-200 rounded-full transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-8">
          {/* Main Grid: Gallery + Core Info */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Gallery Column */}
            <div className="md:col-span-6 space-y-3">
              <div className="aspect-[4/3] rounded-2xl bg-slate-100 overflow-hidden border border-slate-200 relative group">
                <img
                  src={selectedProduct.images[activeImageIndex] || selectedProduct.images[0]}
                  alt={selectedProduct.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={e => handleImageError(e, selectedProduct.categoryName)}
                />

                {selectedProduct.verifiedMadeInRwanda && (
                  <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md text-emerald-300 text-xs font-bold py-1 px-3 rounded-full border border-emerald-500/40 flex items-center gap-1.5 shadow-lg">
                    <span>🇷🇼</span>
                    <span>Verified Made in Rwanda</span>
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {selectedProduct.images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {selectedProduct.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                        activeImageIndex === idx
                          ? 'border-emerald-600 ring-2 ring-emerald-500/30'
                          : 'border-slate-200 hover:border-slate-400 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img}
                        alt="thumb"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        onError={e => handleImageError(e, selectedProduct.categoryName)}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Core Info Column */}
            <div className="md:col-span-6 flex flex-col justify-between space-y-4">
              <div>
                {/* Brand & Category */}
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-emerald-800 tracking-wide uppercase">
                    {selectedProduct.brand}
                  </span>
                  <span className="bg-slate-100 text-slate-700 font-medium px-2.5 py-0.5 rounded-full">
                    {selectedProduct.categoryName}
                  </span>
                </div>

                {/* Title */}
                <h1 className="text-2xl font-black text-slate-900 leading-snug">
                  {selectedProduct.name}
                </h1>

                {/* Model tag */}
                {selectedProduct.model && (
                  <div className="text-xs text-slate-500 mt-1 font-medium">
                    Model: <span className="text-slate-800 font-semibold">{selectedProduct.model}</span>
                  </div>
                )}

                {/* Price Section */}
                <div className="mt-4 p-4 rounded-xl bg-emerald-50/50 border border-emerald-200/70 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-semibold text-emerald-800 uppercase">
                      Official Price
                    </div>
                    <div className="text-2xl font-black text-emerald-950 tracking-tight">
                      {formatPrice(selectedProduct.price)}
                    </div>
                    {selectedProduct.originalPrice && selectedProduct.originalPrice > selectedProduct.price && (
                      <div className="text-xs text-slate-400 line-through">
                        {formatPrice(selectedProduct.originalPrice)}
                      </div>
                    )}
                  </div>

                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-white text-emerald-800 border border-emerald-300 shadow-xs">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      {selectedProduct.availability === 'in_stock'
                        ? `${selectedProduct.stockQuantity} Units In Stock`
                        : selectedProduct.availability === 'made_to_order'
                        ? 'Made to Order'
                        : selectedProduct.availability === 'pre_order'
                        ? 'Pre-Order Available'
                        : 'Out of Stock'}
                    </span>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {selectedProduct.district || selectedProduct.location}, Rwanda
                    </div>
                  </div>
                </div>

                {/* Short Description */}
                <p className="text-sm text-slate-600 mt-4 leading-relaxed">
                  {selectedProduct.shortDescription || selectedProduct.description}
                </p>

                {/* Variants (Sizes, Colors, etc.) */}
                {selectedProduct.variants && selectedProduct.variants.length > 0 && (
                  <div className="mt-4 space-y-3 pt-3 border-t border-slate-100">
                    {selectedProduct.variants.map(v => (
                      <div key={v.id}>
                        <div className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                          {v.name}: <span className="text-emerald-700 font-semibold">{selectedVariants[v.name] || v.options[0]}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {v.options.map(opt => {
                            const isSelected = selectedVariants[v.name] === opt;
                            return (
                              <button
                                key={opt}
                                onClick={() => handleVariantSelect(v.name, opt)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                                  isSelected
                                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                                    : 'border-slate-200 text-slate-700 hover:border-slate-400 bg-white'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons: Order / Request + Contact Seller */}
              <div className="space-y-2.5 pt-4">
                <button
                  onClick={() => openOrderModal(selectedProduct)}
                  className="w-full py-3.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-emerald-950/20 flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{t('orderRequest')}</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => openContactModal(selectedProduct, business || undefined)}
                    className="py-2.5 px-3 rounded-xl border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MessageSquare className="w-4 h-4 text-emerald-600" />
                    <span>{t('contactSeller')}</span>
                  </button>

                  <button
                    onClick={() => {
                      if (business?.whatsapp || business?.phone) {
                        const num = (business.whatsapp || business.phone).replace(/[^0-9]/g, '');
                        window.open(`https://wa.me/${num}?text=Hello%20${encodeURIComponent(business.name)},%20I%20am%20interested%20in%20${encodeURIComponent(selectedProduct.name)}%20on%20Made%20in%20Rwanda.`, '_blank');
                      } else {
                        openContactModal(selectedProduct, business || undefined);
                      }
                    }}
                    className="py-2.5 px-3 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold text-emerald-800 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Phone className="w-4 h-4 text-emerald-700" />
                    <span>WhatsApp Inquiry</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Full Specifications Section */}
          {selectedProduct.specifications && Object.keys(selectedProduct.specifications).length > 0 && (
            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-3 flex items-center gap-2">
                <Info className="w-4 h-4 text-emerald-600" />
                <span>Product Specifications & Details</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {Object.entries(selectedProduct.specifications).map(([key, val]) => {
                  if (val === undefined || val === '') return null;
                  const formatKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                  return (
                    <div key={key} className="bg-white p-3 rounded-xl border border-slate-200">
                      <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-tight">
                        {formatKey}
                      </div>
                      <div className="text-xs font-bold text-slate-900 mt-0.5">
                        {String(val)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Seller / Business Card */}
          {business && (
            <div className="p-5 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
              <div className="flex items-center gap-4">
                <img
                  src={business.logo || 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=300&q=80'}
                  alt={business.name}
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-400/40 shrink-0"
                  referrerPolicy="no-referrer"
                  onError={e => handleImageError(e, 'logo')}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-base text-white">{business.name}</h4>
                    {business.verified && (
                      <span className="text-[10px] font-bold bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 px-2 py-0.5 rounded-full">
                        ✓ Verified
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 line-clamp-1 mt-0.5">{business.tagline}</p>
                  <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-emerald-400" />
                      {business.district}, {business.location}
                    </span>
                    <span>•</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Star className="w-3 h-3 text-amber-400 fill-current" />
                      {business.rating} Rating ({business.reviewsCount} reviews)
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={() => openContactModal(selectedProduct, business)}
                  className="flex-1 sm:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-colors shadow-sm"
                >
                  Contact Business
                </button>
              </div>
            </div>
          )}

          {/* Customer Reviews Section */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900">
                Customer Reviews ({reviews.length})
              </h3>
            </div>

            {/* Reviews List */}
            <div className="space-y-3">
              {reviews.length === 0 ? (
                <div className="text-xs text-slate-500 italic p-4 bg-slate-50 rounded-xl text-center">
                  No reviews yet for this product. Be the first to share your experience!
                </div>
              ) : (
                reviews.map(rev => (
                  <div key={rev.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img
                          src={rev.userAvatar}
                          alt={rev.userName}
                          className="w-7 h-7 rounded-full object-cover border"
                          referrerPolicy="no-referrer"
                          onError={e => handleImageError(e, 'avatar')}
                        />
                        <span className="text-xs font-bold text-slate-900">{rev.userName}</span>
                        {rev.verifiedPurchase && (
                          <span className="text-[10px] text-emerald-700 bg-emerald-100 font-semibold px-1.5 py-0.2 rounded">
                            Verified Buyer
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${i < rev.rating ? 'fill-current text-amber-400' : 'text-slate-300'}`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>

            {/* Write a Review Form */}
            <form onSubmit={handleReviewSubmit} className="p-4 bg-white rounded-xl border border-slate-300 space-y-3">
              <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Leave a Verified Review
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-600 font-medium">Rating:</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-5 h-5 ${star <= newRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                placeholder="Describe product quality, durability, delivery experience..."
                rows={2}
                required
                className="w-full p-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
              />

              <button
                type="submit"
                disabled={submittingReview}
                className="px-4 py-2 bg-slate-900 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors"
              >
                {submittingReview ? 'Submitting...' : 'Post Review'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
