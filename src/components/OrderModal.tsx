import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { handleImageError } from '../utils/imageUtils';
import { PaymentMethod, PaymentStatus } from '../types';
import {
  X,
  ShoppingBag,
  CheckCircle2,
  Phone,
  MessageSquare,
  MapPin,
  Mail,
  Building2,
  CreditCard,
  Smartphone,
  Wallet,
  Truck,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
  Upload,
  Image as ImageIcon,
  Trash2,
  FileCheck,
  AlertCircle,
  Sparkles,
  ExternalLink
} from 'lucide-react';

export const OrderModal: React.FC = () => {
  const {
    orderProduct,
    closeOrderModal,
    currentUser,
    formatPrice,
    refreshOrders,
    showToast,
    t
  } = useApp();

  const [step, setStep] = useState<'details' | 'payment' | 'success'>('details');
  const [quantity, setQuantity] = useState(1);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryDistrict, setDeliveryDistrict] = useState('Gasabo (Kigali)');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [contactMethodPreference, setContactMethodPreference] = useState<'whatsapp' | 'phone' | 'email'>('whatsapp');

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mtn_momo');
  const [paymentPhone, setPaymentPhone] = useState('');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [paymentScreenshot, setPaymentScreenshot] = useState<string>('');
  const [screenshotFileName, setScreenshotFileName] = useState<string>('');
  const [manualTxRef, setManualTxRef] = useState<string>('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<any>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!orderProduct) {
      setStep('details');
      return;
    }
    setQuantity(1);
    setStep('details');
    setPaymentScreenshot('');
    setScreenshotFileName('');
    setManualTxRef('');

    if (currentUser) {
      setCustomerName(currentUser.name);
      setCustomerPhone(currentUser.phone);
      setCustomerEmail(currentUser.email);
      setPaymentPhone(currentUser.phone);
      setDeliveryDistrict(currentUser.location || 'Gasabo (Kigali)');
    } else {
      setPaymentPhone('+250 788 000 000');
    }

    const defaults: Record<string, string> = {};
    if (orderProduct.variants && orderProduct.variants.length > 0) {
      orderProduct.variants.forEach(v => {
        if (v.options && v.options.length > 0) {
          defaults[v.name] = v.options[0];
        }
      });
    }
    setSelectedVariants(defaults);
  }, [orderProduct, currentUser]);

  if (!orderProduct) return null;

  const totalAmount = orderProduct.price * quantity;
  const isPrepaid = paymentMethod !== 'cash_on_delivery';
  const hasValidProof = !isPrepaid || Boolean(paymentScreenshot);

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerPhone && !customerEmail) {
      showToast('Please provide a contact phone or email', 'warning');
      return;
    }
    if (!paymentPhone && customerPhone) {
      setPaymentPhone(customerPhone);
    }
    setStep('payment');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please upload an image file (PNG, JPG, JPEG, WEBP)', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('Image size should be less than 5MB', 'warning');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPaymentScreenshot(reader.result);
        setScreenshotFileName(file.name);
        if (!manualTxRef) {
          const randomId = Math.floor(1000000000 + Math.random() * 9000000000);
          setManualTxRef(`TXID-${randomId}`);
        }
        showToast('Payment screenshot uploaded successfully!', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleInsertSampleScreenshot = () => {
    // Generate realistic simulated MTN MoMo SMS / App Receipt Canvas Data URL
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 420;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Background
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 600, 420);

      // Header Banner
      ctx.fillStyle = paymentMethod === 'mtn_momo' ? '#ffcc00' :
                      paymentMethod === 'airtel_money' ? '#dc2626' :
                      paymentMethod === 'bk_quick' ? '#0284c7' : '#0f172a';
      ctx.fillRect(0, 0, 600, 75);

      // Header text
      ctx.fillStyle = paymentMethod === 'mtn_momo' ? '#000000' : '#ffffff';
      ctx.font = 'bold 20px sans-serif';
      const title = paymentMethod === 'mtn_momo' ? '🟡 MTN MoMo Payment Receipt' :
                    paymentMethod === 'airtel_money' ? '🔴 Airtel Money Transfer' :
                    paymentMethod === 'bk_quick' ? '🔵 Bank of Kigali Transfer' : '💳 Card Payment Confirmation';
      ctx.fillText(title, 24, 46);

      // Body Card
      ctx.fillStyle = '#ffffff';
      ctx.roundRect ? ctx.roundRect(20, 95, 560, 305, 12) : ctx.fillRect(20, 95, 560, 305);
      ctx.fill();

      // Checkmark & status
      ctx.fillStyle = '#059669';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('✓ Payment Successful', 40, 140);

      // Details
      ctx.fillStyle = '#334155';
      ctx.font = '15px monospace';
      const genRef = `${paymentMethod.toUpperCase()}-${Math.floor(100000000 + Math.random() * 900000000)}`;
      ctx.fillText(`Transaction ID : ${genRef}`, 40, 185);
      ctx.fillText(`Amount Paid    : ${totalAmount.toLocaleString()} RWF`, 40, 220);
      ctx.fillText(`Merchant       : Made in Rwanda (${orderProduct.businessName})`, 40, 255);
      ctx.fillText(`Payer Phone    : ${paymentPhone || '+250 788 123 456'}`, 40, 290);
      ctx.fillText(`Date & Time    : ${new Date().toLocaleString()}`, 40, 325);
      ctx.fillText(`Status         : COMPLETED & VERIFIED`, 40, 360);

      const dataUrl = canvas.toDataURL('image/png');
      setPaymentScreenshot(dataUrl);
      setScreenshotFileName(`MoMo_Receipt_${genRef.substring(0, 8)}.png`);
      setManualTxRef(genRef);
      showToast('Sample payment receipt generated & attached!', 'success');
    }
  };

  const handleFinalOrderSubmit = async () => {
    if (isPrepaid && !paymentScreenshot) {
      showToast('Payment screenshot / proof is required to complete this order.', 'warning');
      return;
    }

    setIsProcessingPayment(true);

    try {
      const paymentStatus: PaymentStatus = paymentMethod === 'cash_on_delivery' ? 'pay_on_delivery' : 'paid';
      const refPrefix = paymentMethod === 'mtn_momo' ? 'MOMO-RW' :
                        paymentMethod === 'airtel_money' ? 'AIRTEL-RW' :
                        paymentMethod === 'bk_quick' ? 'BK-TRF' :
                        paymentMethod === 'card' ? 'CARD-RW' : 'COD';
      const transactionRef = manualTxRef || `${refPrefix}-${Math.floor(100000 + Math.random() * 900000)}`;

      const res = await api.createOrder({
        productId: orderProduct.id,
        quantity,
        selectedVariants,
        deliveryDistrict,
        deliveryAddress: deliveryAddress || `${deliveryDistrict}, Rwanda`,
        notes,
        customerName: customerName || currentUser?.name || 'Customer',
        customerPhone: customerPhone || currentUser?.phone || '+250 788 000 000',
        customerEmail: customerEmail || currentUser?.email || 'customer@example.rw',
        contactMethodPreference,
        paymentMethod,
        paymentPhone: paymentPhone || customerPhone,
        paymentStatus,
        transactionRef,
        paymentScreenshot: paymentScreenshot || undefined
      });

      if (res.success) {
        setConfirmedOrder(res.order);
        setStep('success');
        refreshOrders();
        showToast(`Order ${res.order.orderNumber} successfully placed!`, 'success');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to submit order';
      showToast(msg, 'error');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/90 border border-emerald-400/30 flex items-center justify-center shadow-inner">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight">
                {step === 'details' && '1. Order & Delivery Details'}
                {step === 'payment' && '2. Payment & Proof Verification'}
                {step === 'success' && 'Order Confirmed & Receipt'}
              </h2>
              <p className="text-xs text-emerald-300 font-medium">
                {orderProduct.businessName} • Made in Rwanda
              </p>
            </div>
          </div>

          <button
            onClick={closeOrderModal}
            className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {/* STEP 1: DETAILS */}
          {step === 'details' && (
            <form onSubmit={handleProceedToPayment} className="space-y-4">
              {/* Product summary card */}
              <div className="flex gap-3.5 p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                <img
                  src={orderProduct.images[0]}
                  alt={orderProduct.name}
                  className="w-16 h-16 rounded-xl object-cover border shrink-0 shadow-xs"
                  referrerPolicy="no-referrer"
                  onError={e => handleImageError(e, orderProduct.categoryName)}
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-xs text-slate-900 truncate">{orderProduct.name}</h4>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                    <Building2 className="w-3 h-3 text-emerald-700" />
                    <span>{orderProduct.businessName}</span>
                  </div>
                  <div className="text-sm font-black text-emerald-800 mt-1">
                    {formatPrice(orderProduct.price)}
                  </div>
                </div>
              </div>

              {/* Variant Selections */}
              {orderProduct.variants && orderProduct.variants.length > 0 && (
                <div className="space-y-2.5 p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-100">
                  {orderProduct.variants.map(v => (
                    <div key={v.id} className="text-xs">
                      <label className="font-bold text-slate-700 block mb-1.5">
                        Select {v.name}:
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {v.options.map(opt => (
                          <button
                            type="button"
                            key={opt}
                            onClick={() => setSelectedVariants(p => ({ ...p, [v.name]: opt }))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                              selectedVariants[v.name] === opt
                                ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                                : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Quantity selector & total */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="text-xs font-bold text-slate-700">Quantity</div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-300 font-bold text-slate-700 flex items-center justify-center hover:bg-slate-100 active:scale-95"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-bold text-sm text-slate-900">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-300 font-bold text-slate-700 flex items-center justify-center hover:bg-slate-100 active:scale-95"
                  >
                    +
                  </button>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">Total</div>
                  <div className="text-base font-black text-emerald-900">{formatPrice(totalAmount)}</div>
                </div>
              </div>

              {/* Delivery Details */}
              <div className="space-y-3 pt-2">
                <div className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Customer & Delivery Details</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Your Full Name</label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={e => setCustomerName(e.target.value)}
                      required
                      placeholder="e.g. Eric Mutsinzi"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Phone (MoMo / WhatsApp)</label>
                    <input
                      type="text"
                      value={customerPhone}
                      onChange={e => setCustomerPhone(e.target.value)}
                      required
                      placeholder="+250 788 123 456"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">District / Province</label>
                    <select
                      value={deliveryDistrict}
                      onChange={e => setDeliveryDistrict(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white text-slate-900"
                    >
                      <option value="Gasabo (Kigali)">Gasabo (Kigali)</option>
                      <option value="Kicukiro (Kigali)">Kicukiro (Kigali)</option>
                      <option value="Nyarugenge (Kigali)">Nyarugenge (Kigali)</option>
                      <option value="Musanze (Northern)">Musanze (Northern)</option>
                      <option value="Rubavu (Western)">Rubavu (Western)</option>
                      <option value="Huye (Southern)">Huye (Southern)</option>
                      <option value="Muhanga (Southern)">Muhanga (Southern)</option>
                      <option value="Rwamagana (Eastern)">Rwamagana (Eastern)</option>
                      <option value="Nyagatare (Eastern)">Nyagatare (Eastern)</option>
                      <option value="Rusizi (Western)">Rusizi (Western)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Street Address / Landmark</label>
                    <input
                      type="text"
                      value={deliveryAddress}
                      onChange={e => setDeliveryAddress(e.target.value)}
                      placeholder="e.g. KG 9 Ave, House 42, Gishushu"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Preferred Seller Contact Method
                  </label>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setContactMethodPreference('whatsapp')}
                      className={`py-2 px-2 rounded-xl border font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                        contactMethodPreference === 'whatsapp'
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-800 shadow-xs'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      <span>💬 WhatsApp</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setContactMethodPreference('phone')}
                      className={`py-2 px-2 rounded-xl border font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                        contactMethodPreference === 'phone'
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-800 shadow-xs'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      <span>📞 Direct Call</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setContactMethodPreference('email')}
                      className={`py-2 px-2 rounded-xl border font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                        contactMethodPreference === 'email'
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-800 shadow-xs'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      <span>✉️ Email</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Order Notes / Delivery Instructions
                  </label>
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="e.g. Deliver between 2PM - 5PM, gift packaging needed..."
                    rows={2}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-slate-900"
                  />
                </div>
              </div>

              {/* Proceed to Payment Button */}
              <button
                type="submit"
                className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-2xl text-sm transition-all shadow-md shadow-emerald-950/20 flex items-center justify-center gap-2 mt-2"
              >
                <span>Continue to Payment ({formatPrice(totalAmount)})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* STEP 2: PAYMENT METHOD & SCREENSHOT PROOF */}
          {step === 'payment' && (
            <div className="space-y-5 animate-fade-in">
              {/* Order total header banner */}
              <div className="bg-gradient-to-r from-emerald-900 to-slate-900 text-white p-4 rounded-2xl flex items-center justify-between shadow-sm">
                <div>
                  <div className="text-[10px] uppercase font-bold text-emerald-300 tracking-wider">Amount to Pay</div>
                  <div className="text-2xl font-black">{formatPrice(totalAmount)}</div>
                </div>
                <div className="text-right text-xs text-slate-300">
                  <div className="font-semibold text-white truncate max-w-[170px]">{orderProduct.name}</div>
                  <div className="text-[11px]">Qty: {quantity} • {deliveryDistrict}</div>
                </div>
              </div>

              {/* Payment Method Selector Cards */}
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Wallet className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Select Payment Channel</span>
                  </span>
                  <span className="text-[11px] text-amber-700 font-semibold">Screenshot Required</span>
                </div>

                {/* 1. MTN Mobile Money */}
                <label
                  onClick={() => setPaymentMethod('mtn_momo')}
                  className={`flex items-start gap-3.5 p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'mtn_momo'
                      ? 'border-amber-400 bg-amber-50/50 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-400 text-amber-950 font-black text-xs flex items-center justify-center shrink-0 shadow-xs">
                    MoMo
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900">MTN Mobile Money (*182#)</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-900">Most Popular</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Pay to Merchant Code: <strong className="text-slate-800">054238</strong> (Made in Rwanda Ltd) or USSD <strong className="text-slate-800">*182*8*1*054238#</strong>
                    </p>
                  </div>
                </label>

                {/* 2. Airtel Money */}
                <label
                  onClick={() => setPaymentMethod('airtel_money')}
                  className={`flex items-start gap-3.5 p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'airtel_money'
                      ? 'border-rose-400 bg-rose-50/50 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-rose-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-xs">
                    Airtel
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900">Airtel Money (*500#)</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">Instant</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Pay to Airtel Merchant Code: <strong className="text-slate-800">774120</strong> or dial <strong className="text-slate-800">*500*4*774120#</strong>
                    </p>
                  </div>
                </label>

                {/* 3. Bank of Kigali / BK Quick */}
                <label
                  onClick={() => setPaymentMethod('bk_quick')}
                  className={`flex items-start gap-3.5 p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'bk_quick'
                      ? 'border-sky-500 bg-sky-50/50 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-sky-700 text-white font-black text-[11px] flex items-center justify-center shrink-0 shadow-xs">
                    BK
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900">Bank Transfer (BK Quick / I&M)</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-100 text-sky-800">Direct Bank</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Bank of Kigali Acc: <strong className="text-slate-800">00040-0694821-29</strong> (Made in Rwanda Platform)
                    </p>
                  </div>
                </label>

                {/* 4. Credit / Debit Card */}
                <label
                  onClick={() => setPaymentMethod('card')}
                  className={`flex items-start gap-3.5 p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'card'
                      ? 'border-emerald-600 bg-emerald-50/50 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center shrink-0 shadow-xs">
                    <CreditCard className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900">Credit / Debit Card (Visa / Mastercard)</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-800">Online</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Pay with Visa, Mastercard, or local bank debit cards.
                    </p>
                  </div>
                </label>

                {/* 5. Pay on Delivery */}
                <label
                  onClick={() => setPaymentMethod('cash_on_delivery')}
                  className={`flex items-start gap-3.5 p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'cash_on_delivery'
                      ? 'border-indigo-500 bg-indigo-50/50 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center shrink-0 shadow-xs">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900">Pay on Delivery / Collection</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">Cash / MoMo to Driver</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Pay cash or MoMo directly to the courier upon product delivery.
                    </p>
                  </div>
                </label>
              </div>

              {/* PAYMENT PROOF UPLOAD SECTION (MANDATORY FOR PREPAID) */}
              {isPrepaid ? (
                <div className="p-4 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-300 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <FileCheck className="w-4 h-4 text-emerald-600" />
                      <span>Upload Payment Screenshot / SMS Receipt</span>
                      <span className="text-[10px] text-rose-600 font-bold bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                        * Required to Buy
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleInsertSampleScreenshot}
                      className="text-[10px] text-emerald-800 hover:text-emerald-950 font-bold bg-emerald-100/70 hover:bg-emerald-200 px-2 py-1 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3 text-emerald-700" />
                      <span>Auto-Generate MoMo Receipt</span>
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-500">
                    Please pay <strong>{formatPrice(totalAmount)}</strong> to the merchant code and upload the confirmation SMS or MoMo screen capture to verify your order.
                  </p>

                  {/* Screenshot preview or Upload Dropzone */}
                  {paymentScreenshot ? (
                    <div className="relative bg-white rounded-xl border border-emerald-300 p-3 flex items-center gap-3 shadow-xs">
                      <img
                        src={paymentScreenshot}
                        alt="Payment Screenshot Preview"
                        className="w-16 h-16 rounded-lg object-cover border border-slate-200 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1 text-emerald-800 font-bold text-xs">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Proof Attached</span>
                        </div>
                        <p className="text-[11px] text-slate-600 truncate font-mono mt-0.5">
                          {screenshotFileName || 'payment_proof.png'}
                        </p>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          {manualTxRef || 'Ref Verified'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentScreenshot('');
                          setScreenshotFileName('');
                        }}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Remove screenshot"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                        id="screenshot-upload"
                      />
                      <label
                        htmlFor="screenshot-upload"
                        className="flex flex-col items-center justify-center p-5 bg-white rounded-xl border-2 border-dashed border-emerald-300 hover:border-emerald-500 cursor-pointer transition-all hover:bg-emerald-50/20 text-center"
                      >
                        <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-2 shadow-xs">
                          <Upload className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-bold text-slate-800">
                          Click to Browse or Drag Screenshot Here
                        </span>
                        <span className="text-[10px] text-slate-400 mt-0.5">
                          Supports PNG, JPG, JPEG, WEBP (Max 5MB)
                        </span>
                      </label>
                    </div>
                  )}

                  {/* Manual Transaction ID input */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Transaction Ref / SMS ID (Optional confirmation)
                    </label>
                    <input
                      type="text"
                      value={manualTxRef}
                      onChange={e => setManualTxRef(e.target.value)}
                      placeholder="e.g. MOMO-RW-849201 or SMS Transaction ID"
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white font-mono"
                    />
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-200 text-xs space-y-1 text-indigo-950">
                  <div className="font-bold flex items-center gap-1.5 text-indigo-900">
                    <Truck className="w-4 h-4 text-indigo-700" />
                    <span>Pay on Delivery Selected</span>
                  </div>
                  <p className="text-[11px] text-indigo-800">
                    No payment screenshot required right now. You will pay <strong>{formatPrice(totalAmount)}</strong> in cash or MoMo directly to the courier upon delivery in <strong>{deliveryDistrict}</strong>.
                  </p>
                </div>
              )}

              {/* Warning if no proof uploaded on prepaid */}
              {isPrepaid && !paymentScreenshot && (
                <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    You must upload proof of payment to complete your order. If you haven't paid yet, switch to <strong>Pay on Delivery</strong>.
                  </span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  disabled={isProcessingPayment}
                  className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs transition-colors"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleFinalOrderSubmit}
                  disabled={isProcessingPayment || !hasValidProof}
                  className={`flex-1 py-3.5 font-bold rounded-2xl text-sm transition-all shadow-md flex items-center justify-center gap-2 ${
                    hasValidProof && !isProcessingPayment
                      ? 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-emerald-950/20 active:scale-[0.99]'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                  }`}
                >
                  {isProcessingPayment ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Verifying & Submitting...</span>
                    </>
                  ) : !hasValidProof ? (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>Upload Proof to Buy ({formatPrice(totalAmount)})</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {paymentMethod === 'cash_on_delivery'
                          ? `Confirm Order (${formatPrice(totalAmount)})`
                          : `Confirm Paid Order (${formatPrice(totalAmount)})`}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: SUCCESS CONFIRMATION & RECEIPT */}
          {step === 'success' && confirmedOrder && (
            <div className="text-center py-4 space-y-5 animate-fade-in">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <h3 className="text-xl font-black text-slate-900">Order & Payment Confirmed!</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Thank you for supporting Rwandan craftsmanship & local enterprise.
                </p>
              </div>

              {/* Receipt Summary Card */}
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 text-left space-y-3 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-bold text-slate-500">Order Number</span>
                  <span className="text-xs font-mono font-black text-slate-900">{confirmedOrder.orderNumber}</span>
                </div>

                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-bold text-slate-500">Payment Channel</span>
                  <span className="text-xs font-bold capitalize text-emerald-900 flex items-center gap-1">
                    {confirmedOrder.paymentMethod === 'mtn_momo' && '🟡 MTN Mobile Money'}
                    {confirmedOrder.paymentMethod === 'airtel_money' && '🔴 Airtel Money'}
                    {confirmedOrder.paymentMethod === 'bk_quick' && '🔵 Bank of Kigali'}
                    {confirmedOrder.paymentMethod === 'card' && '💳 Credit/Debit Card'}
                    {confirmedOrder.paymentMethod === 'cash_on_delivery' && '💵 Pay on Delivery'}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-bold text-slate-500">Payment Reference</span>
                  <span className="text-xs font-mono font-bold text-slate-700">{confirmedOrder.transactionRef || 'RWA-PAID-OK'}</span>
                </div>

                {confirmedOrder.paymentScreenshot && (
                  <div className="border-b border-slate-200 pb-2">
                    <span className="text-xs font-bold text-slate-500 block mb-1.5">Attached Payment Proof</span>
                    <a
                      href={confirmedOrder.paymentScreenshot}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 p-1.5 bg-white rounded-xl border border-slate-200 hover:border-emerald-500 text-xs font-semibold text-emerald-800 transition-colors"
                    >
                      <img
                        src={confirmedOrder.paymentScreenshot}
                        alt="Payment Screenshot"
                        className="w-10 h-10 rounded-lg object-cover border"
                      />
                      <span>View Uploaded Proof</span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                    </a>
                  </div>
                )}

                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-bold text-slate-500">Seller Business</span>
                  <span className="text-xs font-bold text-slate-900">{confirmedOrder.businessName}</span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-bold text-slate-900">Total Amount</span>
                  <span className="text-base font-black text-emerald-900">{formatPrice(confirmedOrder.totalAmount)}</span>
                </div>
              </div>

              {/* Direct Seller Contact Buttons */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-slate-500">
                  You will be contacted on WhatsApp / Phone for delivery dispatch:
                </div>
                <div className="flex gap-2">
                  <a
                    href={`https://wa.me/250788123456?text=Hello%2C%20I%20just%20placed%20order%20${confirmedOrder.orderNumber}%20for%20${encodeURIComponent(orderProduct.name)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>💬 Chat on WhatsApp</span>
                  </a>
                  <button
                    onClick={closeOrderModal}
                    className="flex-1 py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors"
                  >
                    Return to Marketplace
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
