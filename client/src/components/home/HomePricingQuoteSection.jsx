import React, { useState } from 'react';
import { Check, Send, Sparkles } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';

const HOMEPAGE_PRICING_TIERS = [
  { sport: 'Baseball / Softball', jerseyFrom: '$41.99', kitFrom: '$92.99', gsm: '160–220 GSM' },
  { sport: 'Basketball / Volleyball', jerseyFrom: '$38.99', kitFrom: '$64.99', gsm: '160–180 GSM' },
  { sport: 'American Football', jerseyFrom: '$54.99', kitFrom: '$99.99', gsm: '220–260 GSM' },
  { sport: 'Soccer', jerseyFrom: '$39.99', kitFrom: '$79.99', gsm: '160 GSM' },
  { sport: 'Ice Hockey / Rugby', jerseyFrom: '$49.99', kitFrom: '$89.99', gsm: '240–280 GSM' },
  { sport: 'Cricket / Tennis / Field Hockey', jerseyFrom: '$32.99', kitFrom: '$58.99', gsm: '160–220 GSM' },
];

export default function HomePricingQuoteSection({ onSelectSport = () => {} }) {
  const { submitInquiry } = useCMS();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    sport: 'Baseball',
    quantity: '15',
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
        quantity: parseInt(formData.quantity, 10) || 15,
        message: `HOMEPAGE QUICK QUOTE:\nSport: ${formData.sport}\nQuantity: ${formData.quantity} sets\nNotes: ${formData.notes || 'Requesting 12h 3D mockup & volume quote'}`,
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
        {/* Left: Factory-Direct Pricing Summary */}
        <div className="lg:col-span-7 space-y-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--accent)] flex items-center gap-1.5">
              <Sparkles size={12} /> FACTORY-DIRECT VOLUME PRICING (15-SET MOQ)
            </span>
            <h2 className="text-2xl sm:text-4xl font-black uppercase text-[var(--secondary)] tracking-tight mt-1">
              Transparent Team Uniform Rates
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 mt-2 max-w-2xl">
              Initial custom team orders start at 15 sets (single re-orders supported for existing teams). Production runs 2–3 weeks in Sialkot, followed by 3–5 business days express air transit (shipping charges &amp; applicable local duties apply).
            </p>
          </div>

          <div className="overflow-x-auto rounded-[4px] border border-[var(--secondary)]/15 shadow-sm">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[var(--secondary)] text-white text-[11px] uppercase tracking-wider">
                  <th className="py-3.5 px-4">Sport Discipline</th>
                  <th className="py-3.5 px-4">Jersey From (15–24)</th>
                  <th className="py-3.5 px-4">Full Kit From</th>
                  <th className="py-3.5 px-4">Fabric Spec</th>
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
                    <td className="py-3.5 px-4 text-neutral-500 text-xs">{row.gsm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Quick 3D Mockup & Quote Form */}
        <div className="lg:col-span-5 bg-[var(--primary)] p-6 sm:p-8 rounded-[4px] border border-[var(--secondary)]/15 shadow-lg">
          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--accent)] block mb-1">
            12-HOUR 3D MOCKUP DESK
          </span>
          <h3 className="text-xl sm:text-2xl font-black uppercase text-[var(--secondary)] mb-2">
            Start Your Team Quote
          </h3>
          <p className="text-xs text-neutral-600 mb-5">
            Get a free 3D digital uniform proof &amp; exact air-freight quote within 12 business hours.
          </p>

          {submitted ? (
            <div className="p-5 bg-emerald-50 border border-emerald-200 rounded text-center space-y-2">
              <Check className="mx-auto text-emerald-600" size={28} />
              <div className="text-sm font-black uppercase text-emerald-900">Quote Request Received</div>
              <p className="text-xs text-emerald-800">
                Our Sialkot design desk will email your 3D mockup and locked volume pricing within 12 business hours.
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
                  <option>Cricket</option>
                  <option>Tennis</option>
                  <option>Field Hockey</option>
                  <option>Esports</option>
                </select>
                <input
                  type="number"
                  min="15"
                  required
                  placeholder="Quantity (Min 15 Sets) *"
                  value={formData.quantity}
                  onChange={(e) => setFormData((p) => ({ ...p, quantity: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-white border border-[var(--secondary)]/20 rounded text-xs"
                />
              </div>
              <textarea
                rows={3}
                placeholder="Colors, team name, jersey + pants or jersey only..."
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
                {submitting ? 'Sending...' : 'Request Free 3D Proof & Quote'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
