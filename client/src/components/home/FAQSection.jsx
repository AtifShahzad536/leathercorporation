import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, HelpCircle, Phone, Mail, Clock, ShieldCheck, Sparkles } from 'lucide-react';

const faqs = [
  {
    id: 1,
    question: "How long does a custom HAMLO SPORTS uniform order actually take from first contact to delivery?",
    answer: "Standard factory production is 2 to 3 weeks following your final 3D mockup approval, followed by 3 to 5 business days for express international air delivery via DHL or FedEx (calculated shipping charges apply). Our design desk returns 3D mockups within 12 business hours. Facing a tight opening-day deadline? Ask about priority rush production when submitting your quote."
  },
  {
    id: 2,
    question: "What is your minimum order quantity (MOQ)?",
    answer: "Our standard minimum order quantity is 15 sets per design for initial custom team orders. Once your team artwork is on file, mid-season replacement jerseys or fill-in additions for new roster players are supported at your locked-in team rate. Volume tiers (15-24, 25-50, 51-100, and 101+ sets) reduce per-piece pricing as your order grows."
  },
  {
    id: 3,
    question: "How do shipping rates and international customs work?",
    answer: "Shipping is not free, air courier charges via DHL Express or FedEx Priority are calculated transparently on your invoice based on package weight and destination zip code. Standard air transit is 3 to 5 business days after factory completion, and applicable local import duties are the buyer's responsibility."
  },
  {
    id: 4,
    question: "Which sports does HAMLO SPORTS manufacture for, and what technical fabrics are used?",
    answer: "We engineer pro-grade apparel across 15 athletic disciplines covering game-day, training, sideline, and travel requirements:\n• Baseball & Softball: 160 GSM dye-sublimated jerseys (180 GSM when reinforced with tackle twill) paired with 220 GSM four-way stretch pants.\n• Basketball & Volleyball: 160-180 GSM micro-mesh and poly-spandex engineered for airflow and full reversible options.\n• Football & Flag Football: Heavy-duty 220-260 GSM stretch dazzle and interlock mesh, with integrated or pocketless shorts.\n• Soccer: 160 GSM breathable interlock knits with flatlock anti-chafing seams.\n• Rugby & Ice Hockey: Heavyweight 240-280 GSM tear-resistant poly twill and air-knit hockey sweaters.\n• Lacrosse: 150-180 GSM breathable mesh jerseys and zero-bleed reversible pinnies.\n• Wrestling, Cricket, Tennis, Field Hockey & Esports: Purpose-matched 160-260 GSM technical fabrics."
  },
  {
    id: 5,
    question: "Can HAMLO SPORTS engineer uniforms strictly to our league or association rules?",
    answer: "Absolutely. Whether your team competes under NFHS, NCAA, Little League, USSSA, USA Volleyball, or local scholastic sanctioning bodies, our pattern engineers calibrate jersey length, sleeve regulations, number heights, and sponsor placements strictly to your rulebook specifications. Simply notify us of your sanctioning league during the design phase, and our team ensures full on-field regulatory compliance."
  },
  {
    id: 6,
    question: "Can I order matching sideline jackets, warm-ups, hoodies, bags, and tees in the exact same dye batch?",
    answer: "Yes, and we strongly encourage it for programs striving for a seamless, professional sideline presence. By producing your match jerseys, game shorts, warm-up pullovers, technical joggers, travel tracksuits, equipment duffel bags, and coaching polos in a unified production run, all garments undergo the exact same molecular dye batch. This guarantees 100% Pantone color consistency across every fabric type, ensuring athletic gold, deep navy, royal blue, and radiant orange look identical under both daylight and arena stadium floodlights."
  }
];

export default function FAQSection() {
  const [openId, setOpenId] = useState(1);

  const toggleFaq = (id) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <section className="w-full bg-white py-16 sm:py-24 border-b border-[var(--secondary)]/10 select-none">
      <div className="w-[96%] max-w-[1800px] mx-auto">
        
        {/* Section Header */}
        <div className="text-center mb-12 sm:mb-16">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[var(--accent)] flex items-center justify-center gap-1.5 mb-2">
            <HelpCircle size={14} /> FREQUENTLY ASKED QUESTIONS
          </span>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase text-[var(--secondary)] tracking-tight leading-tight">
            EVERYTHING YOU NEED TO KNOW
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 max-w-2xl mx-auto mt-3 font-normal leading-relaxed">
            Direct answers on turnaround times, 15-set minimum orders, technical fabrics, sanctioning rules, and single-dye-batch team branding.
          </p>
        </div>

        {/* FAQs Accordion */}
        <div className="max-w-4xl mx-auto space-y-3.5">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="border border-[var(--secondary)]/15 rounded-[5px] overflow-hidden bg-[var(--primary)] transition-all shadow-xs"
              >
                <button
                  onClick={() => toggleFaq(faq.id)}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[var(--secondary)]/5 transition-colors"
                >
                  <span className="text-sm sm:text-base font-black uppercase text-[var(--secondary)] leading-snug">
                    {faq.question}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-[var(--accent)] flex-shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeOut' }}
                      className="overflow-hidden border-t border-[var(--secondary)]/10 bg-white"
                    >
                      <div className="p-5 sm:p-6 text-xs sm:text-sm text-[var(--secondary)]/85 leading-relaxed font-normal whitespace-pre-line space-y-2">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Bottom Support Banner */}
        <div className="mt-14 p-6 sm:p-8 bg-[var(--secondary)] text-white rounded-[5px] flex flex-col sm:flex-row items-center justify-between gap-6 max-w-4xl mx-auto shadow-xl">
          <div>
            <div className="inline-block px-2.5 py-1 bg-[var(--accent)] text-white text-[9px] font-black uppercase tracking-wider rounded-[3px] mb-2">
              Factory Direct Support
            </div>
            <h3 className="text-base sm:text-lg font-black uppercase tracking-tight text-white mb-1">
              Have a specific program requirement or rush deadline?
            </h3>
            <p className="text-xs text-white/75 font-normal">
              Our Sialkot production and artwork desk replies within 1 hour during standard hours.
            </p>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0 flex-wrap">
            <a
              href="https://wa.me/923105464116?text=Hello%20HAMLO%20SPORTS!%20I%20have%20a%20question%20about%20team%20uniforms."
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs uppercase tracking-wider rounded-[5px] transition cursor-pointer shadow"
            >
              WhatsApp Support
            </a>
            <a
              href="#inquiry"
              className="px-5 py-3 bg-[var(--accent)] hover:brightness-110 text-white font-black text-xs uppercase tracking-wider rounded-[5px] transition cursor-pointer shadow"
            >
              Get Free Quote
            </a>
          </div>
        </div>

      </div>
    </section>
  );
}
