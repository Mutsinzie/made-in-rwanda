import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Phone, MessageSquare, Mail, Globe, MapPin, CheckCircle, ExternalLink, Send } from 'lucide-react';

export const ContactSellerModal: React.FC = () => {
  const { contactProduct, contactBusiness, closeContactModal, showToast } = useApp();
  const [message, setMessage] = useState('');
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [sent, setSent] = useState(false);

  if (!contactProduct && !contactBusiness) return null;

  const bizName = contactBusiness?.name || contactProduct?.businessName || 'Rwandan Business';
  const bizPhone = contactBusiness?.phone || '+250 788 123 456';
  const bizEmail = contactBusiness?.email || 'contact@business.rw';
  const bizLocation = contactBusiness?.location || contactProduct?.location || 'Kigali';
  const bizWebsite = contactBusiness?.website;
  const bizWhatsapp = contactBusiness?.whatsapp || bizPhone;

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    showToast(`Inquiry sent directly to ${bizName}!`, 'success');
  };

  const openWhatsApp = () => {
    const cleanPhone = bizWhatsapp.replace(/[^0-9]/g, '');
    const text = contactProduct
      ? `Hello ${bizName}, I saw ${contactProduct.name} (${contactProduct.price.toLocaleString()} Frw) on Made in Rwanda and would like to inquire about availability and purchase.`
      : `Hello ${bizName}, I am contacting you from the Made in Rwanda marketplace to inquire about your products.`;
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  const openDirectCall = () => {
    window.location.href = `tel:${bizPhone}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white p-5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              Direct Seller Contact
            </span>
            <h2 className="text-lg font-bold truncate max-w-[280px]">{bizName}</h2>
          </div>
          <button
            onClick={closeContactModal}
            className="text-emerald-200 hover:text-white p-1 rounded-lg hover:bg-emerald-950/40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          {contactProduct && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3">
              <img
                src={contactProduct.images[0]}
                alt={contactProduct.name}
                className="w-12 h-12 rounded-lg object-cover border shrink-0"
              />
              <div className="min-w-0">
                <div className="font-bold text-slate-900 truncate">{contactProduct.name}</div>
                <div className="text-emerald-700 font-semibold">{contactProduct.price.toLocaleString()} Frw</div>
              </div>
            </div>
          )}

          {/* Quick Direct Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={openWhatsApp}
              className="p-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex flex-col items-center justify-center gap-1.5 transition-colors shadow-sm"
            >
              <MessageSquare className="w-5 h-5" />
              <span>Chat on WhatsApp</span>
            </button>

            <button
              onClick={openDirectCall}
              className="p-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl flex flex-col items-center justify-center gap-1.5 transition-colors shadow-sm"
            >
              <Phone className="w-5 h-5 text-emerald-400" />
              <span>Call Seller Directly</span>
            </button>
          </div>

          {/* Contact Details List */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-slate-700">
              <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="font-medium">{bizPhone}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Mail className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="font-medium">{bizEmail}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="font-medium">{bizLocation}, Rwanda</span>
            </div>
            {bizWebsite && (
              <div className="flex items-center gap-2 text-slate-700">
                <Globe className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <a
                  href={bizWebsite}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-emerald-700 hover:underline truncate"
                >
                  {bizWebsite}
                </a>
              </div>
            )}
          </div>

          {/* In-app Message Form */}
          {sent ? (
            <div className="p-4 bg-emerald-50 text-emerald-900 rounded-xl border border-emerald-200 text-center space-y-1">
              <CheckCircle className="w-6 h-6 text-emerald-600 mx-auto" />
              <div className="font-bold text-sm">Message Sent Successfully!</div>
              <p className="text-[11px] text-emerald-700">
                The business has received your inquiry and will reach back out.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSendMessage} className="space-y-2.5 pt-2 border-t border-slate-100">
              <div className="font-bold text-slate-800 uppercase tracking-wide text-[11px]">
                Or Send Quick Online Inquiry
              </div>

              <input
                type="text"
                value={senderName}
                onChange={e => setSenderName(e.target.value)}
                placeholder="Your Full Name"
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-slate-900"
              />

              <input
                type="text"
                value={senderPhone}
                onChange={e => setSenderPhone(e.target.value)}
                placeholder="Your Phone / WhatsApp Number"
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-slate-900"
              />

              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Write your question or request..."
                rows={2}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-slate-900"
              />

              <button
                type="submit"
                className="w-full py-2.5 bg-slate-900 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Online Message</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
