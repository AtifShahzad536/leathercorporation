import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Truck, Check, ShieldCheck, Clock, Plane,
  X, ArrowRight, MessageSquare, Calendar, AlertCircle, ChevronRight
} from 'lucide-react';

export default function FreeShippingBadge({ onNavigateInquiry = () => {} }) {
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [tournamentWeeks, setTournamentWeeks] = useState(6);
  const [benefitIdx, setBenefitIdx] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 15000);
    return () => clearTimeout(timer);
  }, []);

  const rotatingBenefits = [
    'NO MINIMUM ORDER',
    'FREE EXPRESS',
    'DUTY INCLUDED',
    '24-48H MOCKUP'
  ];

  useEffect(() => {
    if (!isVisible || isDismissed) return;
    const timer = setInterval(() => {
      setBenefitIdx((prev) => (prev + 1) % rotatingBenefits.length);
    }, 2400);
    return () => clearInterval(timer);
  }, [isVisible, isDismissed, rotatingBenefits.length]);

  const today = new Date();
  const targetDate = new Date(today.getTime() + tournamentWeeks * 7 * 24 * 60 * 60 * 1000);
  const deadlineDate = new Date(targetDate.getTime() - 26 * 24 * 60 * 60 * 1000);

  const formatDate = (d) =>
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const whatsAppNumber = '923105464116';
  const whatsAppLink = `https://wa.me/${whatsAppNumber}?text=${encodeURIComponent(
    'Hello HAMLO SPORTS! Can you share production timelines and air shipping rates for a 15+ set team order?'
  )}`;

  return (
    <>
      <AnimatePresence>
        {isVisible && !isDismissed && (
          <motion.aside
            initial={{ x: -140, opacity: 0, scale: 0.9 }}
            animate={{ x: 0, opacity: 1, scale: 1 }}
            exit={{ x: -140, opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', damping: 20, stiffness: 180 }}
            className="fixed left-0 top-[48%] -translate-y-1/2 z-[100] select-none"
            aria-label="Production & Express Air Shipping Guide"
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsDismissed(true);
              }}
              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-neutral-900/90 text-white/80 hover:text-white hover:bg-rose-600 border border-white/30 flex items-center justify-center transition-all shadow-md cursor-pointer z-30 group/close"
              title="Hide Delivery Estimator"
              aria-label="Hide Delivery Estimator"
            >
              <X size={11} strokeWidth={2.5} className="group-hover/close:scale-110 transition-transform" />
            </button>

            <button
              onClick={() => setIsOpen(true)}
              className="group relative flex flex-col items-center justify-between bg-gradient-to-br from-[#0B132B] via-[#122044] to-[#1E1B6E] text-white w-[82px] sm:w-[94px] py-4 px-2 rounded-r-2xl shadow-xl transition-all duration-300 hover:translate-x-1.5 cursor-pointer border-t-2 border-b-2 border-r-2 border-orange-400/70 overflow-hidden"
              title="View Production & Shipping Timeline"
            >
              <div className="flex items-center gap-1 mb-2.5 bg-black/40 px-2 py-0.5 rounded-full border border-orange-400/30 relative z-10">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
                <span className="text-[7px] font-black tracking-widest text-orange-300 uppercase">AIR DHL</span>
              </div>

              <div className="relative flex flex-col items-center justify-center my-1 z-10">
                <Truck size={24} className="text-orange-400" strokeWidth={2.2} />
              </div>

              <div className="text-center mt-2 space-y-0.5 relative z-10">
                <span className="text-[9px] font-black tracking-widest text-orange-300 block leading-none uppercase">NO MIN</span>
                <span className="text-[11px] font-black tracking-wider text-white block leading-tight uppercase">1 PC+</span>
                <div className="w-6 h-[2px] bg-orange-400/80 mx-auto my-1 rounded-full" />
                <span className="text-[7.5px] font-bold tracking-wider text-white/85 block leading-none uppercase">4-7 DAY DHL</span>
              </div>

              <div className="mt-2.5 w-full bg-black/40 py-1 px-1 rounded text-center border border-white/15 relative z-10 h-[20px] flex items-center justify-center overflow-hidden">
                <span className="text-[7px] font-black tracking-widest text-orange-300 uppercase whitespace-nowrap block">
                  {rotatingBenefits[benefitIdx]}
                </span>
              </div>
            </button>
          </motion.aside>
        )}
      </AnimatePresence>

      {isDismissed && (
        <button
          onClick={() => setIsDismissed(false)}
          className="fixed left-0 top-[48%] -translate-y-1/2 z-[100] bg-[var(--secondary)] text-white py-2.5 px-1.5 rounded-r-lg shadow-lg border-r-2 border-y-2 border-orange-400/80 hover:bg-slate-900 transition-all cursor-pointer flex flex-col items-center gap-1 select-none"
          title="Open Delivery Estimator"
        >
          <Truck size={14} className="text-orange-400" />
          <span className="text-[8px] font-black tracking-widest uppercase [writing-mode:vertical-rl] rotate-180 text-white/90">
            TIMELINE
          </span>
        </button>
      )}

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[150] flex items-center justify-end bg-black/60 backdrop-blur-sm p-0 sm:p-4">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="w-full max-w-md bg-white text-[var(--secondary)] h-full sm:h-auto sm:max-h-[92vh] sm:rounded-lg shadow-2xl overflow-y-auto flex flex-col justify-between"
            >
              <div className="bg-[var(--secondary)] text-white p-6 relative">
                <button
                  onClick={() => setIsOpen(false)}
                  className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                >
                  <X size={18} />
                </button>
                <div className="flex items-center gap-2 text-[var(--accent)] text-[10px] font-black uppercase tracking-widest mb-1.5">
                  <Plane size={13} /> FACTORY PRODUCTION & EXPRESS AIR
                </div>
                <h2 className="text-2xl font-black uppercase tracking-tight leading-tight">
                  No minimum order & DELIVERY TIMELINE
                </h2>
                <p className="text-xs text-white/75 mt-1 leading-relaxed">
                  Custom orders ship worldwide via DHL Express & FedEx Priority (calculated free express shipping, duty included).
                </p>
              </div>

              <div className="p-6 space-y-6 flex-1">
                <div className="bg-slate-50 border border-slate-200 rounded p-4 space-y-3">
                  <h3 className="text-xs font-black uppercase text-[var(--secondary)] flex items-center gap-1.5">
                    <ShieldCheck size={15} className="text-[var(--accent)]" /> Clear Export Terms
                  </h3>
                  <ul className="space-y-2 text-[11px] text-slate-700">
                    <li className="flex items-start gap-2">
                      <Check size={14} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span><strong>No Minimum Order:</strong> Order 1 piece if that is all you need; reorders also have no minimum.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check size={14} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span><strong>15-25 days bulk (10-day sample) Production:</strong> Tailored in Sialkot after you approve your 24-48 hour 3D mockup.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check size={14} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span><strong>3–5 Business Days Air Transit:</strong> Tracked DHL/FedEx shipping (free express shipping & duty included).</span>
                    </li>
                  </ul>
                </div>

                <div className="border border-[var(--secondary)]/10 rounded p-4 space-y-3 bg-white shadow-sm">
                  <h3 className="text-xs font-black uppercase text-[var(--secondary)] flex items-center gap-1.5">
                    <Calendar size={15} className="text-[var(--accent)]" /> Game-Day Deadline Estimator
                  </h3>
                  <label className="block text-[11px] font-bold text-neutral-600">
                    Weeks until tournament / season opener: <span className="text-[var(--accent)] font-black">{tournamentWeeks} Weeks</span>
                  </label>
                  <input
                    type="range"
                    min="3"
                    max="16"
                    value={tournamentWeeks}
                    onChange={(e) => setTournamentWeeks(Number(e.target.value))}
                    className="w-full accent-[var(--accent)] cursor-pointer"
                  />
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded text-[11px] text-amber-950">
                    Target In-Hand: <strong>{formatDate(targetDate)}</strong><br />
                    Approve 3D Proof By: <strong className="underline">{formatDate(deadlineDate)}</strong>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-neutral-100 bg-slate-50 space-y-2.5">
                <button
                  onClick={() => {
                    setIsOpen(false);
                    onNavigateInquiry({ name: 'Team Order Quote', sport: 'Baseball' });
                  }}
                  className="w-full py-3 bg-[var(--accent)] text-white text-xs font-black uppercase tracking-wider rounded flex items-center justify-center gap-2 hover:opacity-95 transition cursor-pointer"
                >
                  <span>Request Quote & Shipping Estimate</span>
                  <ArrowRight size={14} />
                </button>
                <a
                  href={whatsAppLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider rounded flex items-center justify-center gap-2 hover:bg-emerald-700 transition"
                >
                  <MessageSquare size={14} />
                  <span>Ask Shipping Desk on WhatsApp</span>
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
