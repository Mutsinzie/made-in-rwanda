import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { handleImageError } from '../utils/imageUtils';
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Phone,
  MapPin,
  Building2,
  Package,
  CreditCard,
  Smartphone,
  Wallet,
  Truck,
  FileCheck,
  Eye,
  X,
  ShieldCheck,
  Lock
} from 'lucide-react';

interface OrdersPageProps {
  setCurrentView: (view: string) => void;
}

export const OrdersPage: React.FC<OrdersPageProps> = ({ setCurrentView }) => {
  const { orders, formatPrice, t, openProductDetails, currentUser, allUsers, switchUserRole } = useApp();
  const [previewScreenshot, setPreviewScreenshot] = useState<string | null>(null);

  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
      case 'delivered':
        return { label: 'Completed / Delivered', color: 'bg-emerald-100 text-emerald-800 border-emerald-300', icon: CheckCircle2 };
      case 'confirmed':
        return { label: 'Confirmed by Seller', color: 'bg-sky-100 text-sky-800 border-sky-300', icon: CheckCircle2 };
      case 'processing':
        return { label: 'In Preparation / Packaging', color: 'bg-amber-100 text-amber-800 border-amber-300', icon: Clock };
      case 'shipped':
        return { label: 'In Transit / Out for Delivery', color: 'bg-indigo-100 text-indigo-800 border-indigo-300', icon: Package };
      case 'cancelled':
        return { label: 'Cancelled', color: 'bg-rose-100 text-rose-800 border-rose-300', icon: AlertCircle };
      default:
        return { label: 'Pending Seller Confirmation', color: 'bg-slate-100 text-slate-800 border-slate-300', icon: Clock };
    }
  };

  const getPaymentBadge = (method?: string, status?: string) => {
    switch (method) {
      case 'mtn_momo':
        return { label: 'MTN MoMo', color: 'bg-amber-100 text-amber-900 border-amber-300', icon: '🟡' };
      case 'airtel_money':
        return { label: 'Airtel Money', color: 'bg-rose-100 text-rose-900 border-rose-300', icon: '🔴' };
      case 'bk_quick':
        return { label: 'Bank of Kigali', color: 'bg-sky-100 text-sky-900 border-sky-300', icon: '🔵' };
      case 'card':
        return { label: 'Card (Visa/MC)', color: 'bg-slate-100 text-slate-900 border-slate-300', icon: '💳' };
      case 'cash_on_delivery':
        return { label: 'Pay on Delivery', color: 'bg-indigo-100 text-indigo-900 border-indigo-300', icon: '💵' };
      default:
        return { label: 'Mobile Money', color: 'bg-emerald-100 text-emerald-900 border-emerald-300', icon: '📱' };
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <ShoppingBag className="w-4 h-4" />
              <span>Customer Activity</span>
            </div>
            {isAdmin ? (
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                <span>Administrator Mode (Full System Access)</span>
              </span>
            ) : (
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 flex items-center gap-1">
                <Lock className="w-3 h-3 text-emerald-400" />
                <span>Private & Encrypted Order History</span>
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            {isAdmin ? 'Marketplace Order Records' : 'My Marketplace Orders'}
          </h1>
          <p className="text-slate-300 text-sm mt-1 max-w-xl">
            {isAdmin
              ? 'Administrator overview of all customer purchase requests, verified Mobile Money screenshot receipts, and fulfillment status across all Rwandan sellers.'
              : 'Track your personal order requests, verified payment receipts, delivery dispatches, and direct communication with Rwandan makers.'}
          </p>
        </div>

        <div className="flex flex-col items-start md:items-end shrink-0">
          <div className="text-3xl font-black text-emerald-400">{orders.length}</div>
          <div className="text-xs text-slate-400 font-semibold">
            {isAdmin ? 'System Orders' : 'Your Orders Placed'}
          </div>
        </div>
      </div>

      {/* Orders List */}
      {orders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 p-8 space-y-4">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">No order requests yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Browse our catalog of authentic Made in Rwanda goods and place orders with instant Mobile Money or cash payment.
          </p>
          <button
            onClick={() => setCurrentView('products')}
            className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs transition-colors shadow-sm inline-flex items-center gap-2"
          >
            <span>Browse Products</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => {
            const badge = getStatusBadge(order.status);
            const BadgeIcon = badge.icon;
            const payBadge = getPaymentBadge(order.paymentMethod, order.paymentStatus);
            const firstItem = order.items?.[0];
            const productName = firstItem?.name || 'Made in Rwanda Item';
            const productImage = firstItem?.image || 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=400&q=80';
            const quantity = firstItem?.quantity || 1;

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs hover:border-emerald-300 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                {/* Product & Order info */}
                <div className="flex items-start gap-4 flex-1">
                  <img
                    src={productImage}
                    alt={productName}
                    className="w-20 h-20 rounded-2xl object-cover border shrink-0 shadow-xs"
                    referrerPolicy="no-referrer"
                    onError={e => handleImageError(e, 'default')}
                  />

                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-500">{order.orderNumber}</span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${badge.color}`}>
                        <BadgeIcon className="w-3 h-3" />
                        <span>{badge.label}</span>
                      </span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${payBadge.color}`}>
                        <span>{payBadge.icon}</span>
                        <span>{payBadge.label}</span>
                        {order.paymentStatus === 'paid' && <span className="text-emerald-700 font-black">✓ Paid</span>}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-base leading-snug">{productName}</h3>

                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="flex items-center gap-1 text-emerald-800 font-semibold">
                        <Building2 className="w-3.5 h-3.5" />
                        {order.businessName}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {order.deliveryDistrict}
                      </span>
                      <span>•</span>
                      <span>Qty: <strong>{quantity}</strong></span>
                      {order.transactionRef && (
                        <>
                          <span>•</span>
                          <span className="font-mono text-[11px] text-slate-600 font-semibold">Ref: {order.transactionRef}</span>
                        </>
                      )}
                    </div>

                    {/* Payment Proof Button */}
                    {order.paymentScreenshot && (
                      <div className="pt-1 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewScreenshot(order.paymentScreenshot || null)}
                          className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-xs font-bold text-emerald-800 transition-colors"
                        >
                          <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>View Payment Proof Screenshot</span>
                          <Eye className="w-3 h-3 text-emerald-600" />
                        </button>
                      </div>
                    )}

                    {firstItem?.selectedVariants && Object.keys(firstItem.selectedVariants).length > 0 && (
                      <div className="text-[11px] text-slate-500 pt-0.5">
                        Selected: {Object.entries(firstItem.selectedVariants).map(([k, v]) => `${k}: ${v}`).join(', ')}
                      </div>
                    )}
                  </div>
                </div>

                {/* Pricing & Date */}
                <div className="text-right shrink-0 border-t md:border-t-0 pt-3 md:pt-0 w-full md:w-auto flex md:flex-col justify-between items-center md:items-end">
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase font-semibold">Total Paid</div>
                    <div className="text-xl font-black text-slate-900 text-emerald-950">
                      {formatPrice(order.totalAmount)}
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    {new Date(order.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Screenshot Lightbox Modal */}
      {previewScreenshot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in"
          onClick={() => setPreviewScreenshot(null)}
        >
          <div
            className="bg-white rounded-3xl p-5 max-w-lg w-full shadow-2xl border border-slate-200 relative overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">Verified Payment Proof Screenshot</h3>
              </div>
              <button
                onClick={() => setPreviewScreenshot(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-slate-100 rounded-2xl p-2 flex items-center justify-center max-h-[70vh] overflow-auto">
              <img
                src={previewScreenshot}
                alt="Payment Screenshot Proof"
                className="max-h-[60vh] rounded-xl object-contain shadow-sm"
              />
            </div>
            <div className="mt-3 text-right">
              <button
                onClick={() => setPreviewScreenshot(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
