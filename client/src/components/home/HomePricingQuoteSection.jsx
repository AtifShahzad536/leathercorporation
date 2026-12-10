import React, { useState } from 'react';
import { Check, Send, Sparkles } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';

const HOMEPAGE_PRICING_TIERS = [
  { sport: 'Baseball / Softball', jerseyFrom: 'From $11.66', kitFrom: 'From $24.42/set', terms: '1-1000+ pcs • Free Shipping' },
  { sport: 'Basketball / Volleyball', jerseyFrom: 'From $9.27 / $10.19', kitFrom: 'From $20.19/set', terms: '1-1000+ pcs • Free Shipping' },
  { sport: 'American Football', jerseyFrom: 'From $16.24', kitFrom: 'From $36.44/set', terms: '1-1000+ pcs • Free Shipping' },
  { sport: 'Soccer / Lacrosse', jerseyFrom: 'From $10.19', kitFrom: 'From $19.45 / $19.24', terms: '1-1000+ pcs • Free Shipping' },
  { sport: 'Ice Hockey / Rugby', jerseyFrom: 'From $11.66 / $10.92', kitFrom: 'Full 6-Tier Table', terms: '1-1000+ pcs • Free Shipping' },
  { sport: 'Wrestling / Esports / Flag', jerseyFrom: 'From $13.78 / $10.19', kitFrom: 'Full 6-Tier Table', terms: '1-1000+ pcs • Free Shipping' },
];

export default function HomePricingQuoteSection({ onSelectSport = () => {} }) {
  const { submitInquiry } = useCMS();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    sport: 'Baseball',
    quantity: '1',
    notes: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitInquiry({
        name: formData.name,
        email: formData.email,
        phone: 'Homepage Quick Quote',
        sport: formData.sport,
        quantity: parseInt(formData.quantity, 10) || 1,
        message: `HOMEPAGE QUICK QUOTE:\nSport: ${formData.sport}\nQuantity: ${formData.quantity} pieces\nNotes: ${formData.notes || 'Requesting 24-48h free digital mockup & 6-tier quote'}`,
        source: 'homepage_quick_quote'
      });
      setSubmitted(true);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="w-full bg-white py-14 sm:py-20 border-t border-[var(--secondary)]/10">
      <div className="w-[96%] max-w-[1800px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--accent)] flex items-center gap-1.5">
              <Sparkles size={12} /> NO MINIMUM ORDER • ALL-INCLUSIVE PRICING
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase text-[var(--secondary)] tracking-tight mt-1">
              Transparent 6-Tier Team Rates
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 mt-2 max-w-2xl">
              No minimum order: order one piece if that is all you need, and reorders also have no minimum. All prices include fabric, cut &amp; sew, names, numbers, logos, private labelling, packaging, free 4-7 day express shipping (DHL/FedEx/UPS), and import duty.
            </p>
          </div>

          <div className="overflow-x-auto rounded-[4px] border border-[var(--secondary)]/15 shadow-sm">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[var(--secondary)] text-white text-[11px] uppercase tracking-wider">
                  <th className="py-3.5 px-4">Sport Discipline</th>
                  <th className="py-3.5 px-4">Jersey (501-1000)</th>
                  <th className="py-3.5 px-4">Full Set (501-1000)</th>
                  <th className="py-3.5 px-4">Inclusions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 font-medium">
                {HOMEPAGE_PRICING_TIERS.map((row, idx) => (
                  <tr
                    key={row.sport}
                    onClick={() => onSelectSport(row.sport.split('/')[0].trim().toUpperCase())}
                    className={`cursor-pointer hover:bg-[var(--accent)]/5 transition-colors ${idx % 2 === 1 ? 'bg-neutral-50/70' : 'bg-white'}`}
                  >
                    <td className="py-3.5 px-4 font-bold text-[var(--secondary)]">{row.sport}</td>
                    <td className="py-3.5 px-4 font-bold text-[var(--accent)]">{row.jerseyFrom}</td>
                    <td className="py-3.5 px-4">{row.kitFrom}</td>
                    <td className="py-3.5 px-4 text-neutral-500 text-xs">{row.terms}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[var(--primary)] p-6 sm:p-8 rounded-[4px] border border-[var(--secondary)]/15 shadow-lg">
          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--accent)] block mb-1">
            FREE 24-48H DIGITAL MOCKUP
          </span>
          <h3 className="text-xl sm:text-2xl font-black uppercase text-[var(--secondary)] mb-2">
            Start Your Custom Order
          </h3>
          <p className="text-xs text-neutral-600 mb-5">
            Free digital mockup within 24-48 hours with unlimited revisions. 10-day sample (credited to bulk), 15-25 days bulk production. Quote valid 30 days.
          </p>

          {submitted ? (
            <div className="p-5 bg-emerald-50 border border-emerald-200 rounded text-center space-y-2">
              <Check className="mx-auto text-emerald-600" size={28} />
              <div className="text-sm font-black uppercase text-emerald-900">Quote Request Received</div>
              <p className="text-xs text-emerald-800">
                Our design desk will email your free digital mockup and 6-tier quote within 24-48 hours.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Coach / Buyer Name *"
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-white border border-[var(--secondary)]/20 rounded text-xs"
                />
                <input
                  type="email"
                  required
                  placeholder="Team Email *"
                  value={formData.email}
                  onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-white border border-[var(--secondary)]/20 rounded text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={formData.sport}
                  onChange={(e) => setFormData((p) => ({ ...p, sport: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-white border border-[var(--secondary)]/20 rounded text-xs font-semibold text-[var(--secondary)]"
                >
                  <option>Baseball</option>
                  <option>Basketball</option>
                  <option>Football</option>
                  <option>Flag Football</option>
                  <option>Soccer</option>
                  <option>Softball</option>
                  <option>Ice Hockey</option>
                  <option>Lacrosse</option>
                  <option>Rugby</option>
                  <option>Volleyball</option>
                  <option>Wrestling</option>
                  <option>Esports</option>
                  <option>Cricket</option>
                  <option>Tennis</option>
                  <option>Field Hockey</option>
                </select>
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="Quantity (No Minimum) *"
                  value={formData.quantity}
                  onChange={(e) => setFormData((p) => ({ ...p, quantity: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-white border border-[var(--secondary)]/20 rounded text-xs"
                />
              </div>
              <textarea
                rows={3}
                placeholder="Colors, team name, jersey + pants or sample request..."
                value={formData.notes}
                onChange={(e) => setFormData((p) => ({ ...p, notes: e.target.value }))}
                className="w-full px-3 py-2.5 bg-white border border-[var(--secondary)]/20 rounded text-xs"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-[var(--accent)] text-white font-black text-xs uppercase tracking-widest rounded hover:opacity-95 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send size={14} />
                {submitting ? 'Sending...' : 'Request Free 24-48h Mockup'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
