import React, { useState } from 'react';
import { CreditCard, ShieldCheck, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PaymentModal = ({ isOpen, onClose, onConfirm, flight, loading }) => {
  const [formData, setFormData] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
    name: ''
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        ></motion.div>
        
        <motion.div 
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="relative w-full max-w-md glass-card rounded-3xl p-8 overflow-hidden"
        >
          <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors">
            <X size={24} />
          </button>

          <header className="mb-8">
            <div className="flex items-center gap-2 text-brand-cyan mb-2">
              <ShieldCheck size={20} />
              <span className="text-sm font-bold tracking-widest uppercase">Secure Checkout</span>
            </div>
            <h2 className="text-2xl font-bold">Complete Booking</h2>
            <div className="mt-4 p-4 bg-white/5 rounded-2xl">
              <p className="text-sm text-gray-400">Total Amount</p>
              <p className="text-3xl font-bold text-white">${flight?.price}</p>
              <div className="mt-2 text-xs text-gray-500 flex justify-between">
                <span>{flight?.airline} {flight?.flight_number}</span>
                <span>{flight?.source} → {flight?.destination}</span>
              </div>
            </div>
          </header>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">Cardholder Name</label>
              <input
                type="text"
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-brand-cyan transition-colors"
                placeholder="JOHN DOE"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">Card Number</label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input
                  type="text"
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-brand-cyan transition-colors"
                  placeholder="0000 0000 0000 0000"
                  maxLength={16}
                  value={formData.cardNumber}
                  onChange={(e) => setFormData({...formData, cardNumber: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase ml-1">Expiry</label>
                <input
                  type="text"
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-brand-cyan transition-colors"
                  placeholder="MM/YY"
                  maxLength={5}
                  value={formData.expiry}
                  onChange={(e) => setFormData({...formData, expiry: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase ml-1">CVV</label>
                <input
                  type="password"
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-brand-cyan transition-colors"
                  placeholder="•••"
                  maxLength={3}
                  value={formData.cvv}
                  onChange={(e) => setFormData({...formData, cvv: e.target.value})}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black font-bold py-4 rounded-xl mt-6 hover:bg-brand-cyan hover:text-white transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                  Processing...
                </>
              ) : (
                `Pay $${flight?.price}`
              )}
            </button>
          </form>

          <footer className="mt-8 flex items-center justify-center gap-4 text-gray-600">
            <ShieldCheck size={16} />
            <span className="text-[10px] uppercase tracking-widest font-bold">Encrypted & Secure</span>
          </footer>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default PaymentModal;
