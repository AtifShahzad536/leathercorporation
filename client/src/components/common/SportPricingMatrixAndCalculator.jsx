import React, { useState } from 'react';
import { Calculator } from 'lucide-react';

export default function SportPricingMatrixAndCalculator({
  sportLabel = 'Team',
  packages = [],
  showMatrix = true,
  note = 'No minimum order (order 1 piece, reorders also no minimum). All prices are all-inclusive: fabric, cut & sew, names, numbers, logos, private labelling, packaging, free express shipping (4-7 days via DHL/FedEx/UPS to 50+ countries), and import duty.'
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [qty, setQty] = useState(1);

  if (!packages || packages.length === 0) return null;

  const activePkg = packages[selectedIdx] || packages[0];
  const parsePrice = (val) => parseFloat(String(val || '0').replace(/[^0-9.]/g, '')) || 0;

  let unitPrice = parsePrice(activePkg.t1);
  let tierLabel = '1-20 Pieces';
  if (qty >= 501) {
    unitPrice = parsePrice(activePkg.t6 || activePkg.t4);
    tierLabel = '501-1000 Pieces';
  } else if (qty >= 201) {
    unitPrice = parsePrice(activePkg.t5 || activePkg.t4);
    tierLabel = '201-500 Pieces';
  } else if (qty >= 101) {
    unitPrice = parsePrice(activePkg.t4);
    tierLabel = '101-200 Pieces';
  } else if (qty >= 51) {
    unitPrice = parsePrice(activePkg.t3);
    tierLabel = '51-100 Pieces';
  } else if (qty >= 21) {
    unitPrice = parsePrice(activePkg.t2);
    tierLabel = '21-50 Pieces';
  }

  const estimatedTotal = (unitPrice * qty).toFixed(2);

  return (
    <section className="w-[96%] max-w-[1800px] mx-auto my-12 sm:my-16 space-y-8">
      {showMatrix && (
        <div>
          <div className="text-center mb-8">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--accent)]">
              ALL-INCLUSIVE 6-TIER PRICING
            </span>
            <h2 className="text-2xl sm:text-3xl font-black uppercase text-[var(--secondary)] mt-1">
              {sportLabel} Volume Pricing (USD)
            </h2>
          </div>

          <div className="overflow-x-auto bg-white rounded-[4px] border border-[var(--secondary)]/15 shadow-lg">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[var(--secondary)] text-white text-[11px] uppercase tracking-wider">
                  <th className="py-4 px-5 w-1/3">{sportLabel.toUpperCase()} ITEM</th>
                  <th className="py-4 px-3">1-20</th>
                  <th className="py-4 px-3">21-50</th>
                  <th className="py-4 px-3">51-100</th>
                  <th className="py-4 px-3">101-200</th>
                  <th className="py-4 px-3">201-500</th>
                  <th className="py-4 px-3 bg-[var(--accent)] text-white font-black">501-1000</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 font-medium">
                {packages.map((pkg, idx) => (
                  <tr key={pkg.name} className={idx % 2 === 1 ? 'bg-neutral-50/50' : ''}>
                    <td className="py-4 px-5 font-bold text-[var(--secondary)]">{pkg.name}</td>
                    <td className="py-4 px-3">{pkg.t1}</td>
                    <td className="py-4 px-3">{pkg.t2}</td>
                    <td className="py-4 px-3">{pkg.t3}</td>
                    <td className="py-4 px-3">{pkg.t4}</td>
                    <td className="py-4 px-3">{pkg.t5 || pkg.t4}</td>
                    <td className="py-4 px-3 font-bold text-[var(--accent)]">{pkg.t6 || pkg.t4}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="p-4 bg-neutral-100 text-[11.5px] text-[var(--secondary)]/85 border-t border-[var(--secondary)]/10">
              * {note}
            </div>
          </div>
        </div>
      )}

      {/* Interactive No-Min Calculator */}
      <div className="bg-white rounded-[4px] border border-[var(--secondary)]/15 shadow-lg p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 border-b border-neutral-100 pb-4">
          <div className="flex items-center gap-2.5">
            <Calculator size={18} className="text-[var(--accent)]" />
            <h3 className="text-base sm:text-lg font-black uppercase text-[var(--secondary)]">
              Instant {sportLabel} Cost Estimator (No Minimum Order)
            </h3>
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
            Active Tier: {tierLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-600 mb-2">
              Select Item
            </label>
            <select
              value={selectedIdx}
              onChange={(e) => setSelectedIdx(Number(e.target.value))}
              className="w-full px-3 py-2.5 border border-[var(--secondary)]/20 rounded text-xs font-semibold text-[var(--secondary)] bg-white"
            >
              {packages.map((pkg, idx) => (
                <option key={pkg.name} value={idx}>
                  {pkg.name} (From {pkg.t6 || pkg.t4})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center text-[11px] font-bold uppercase tracking-wider text-neutral-600 mb-2">
              <span>Quantity (No Minimum)</span>
              <span className="text-[var(--accent)] font-black">{qty} {qty === 1 ? 'Piece' : 'Pieces'}</span>
            </div>
            <input
              type="range"
              min="1"
              max="600"
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="w-full accent-[var(--accent)] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-neutral-400 font-semibold mt-1">
              <span>1 (No Min)</span>
              <span>51</span>
              <span>201</span>
              <span>501-1000</span>
            </div>
          </div>

          <div className="bg-[var(--secondary)] text-white p-5 rounded-[4px] flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-white/70 block font-bold">
                All-Inclusive Total
              </span>
              <span className="text-2xl font-black text-white">${estimatedTotal}</span>
              <span className="block text-[10px] text-white/70 mt-0.5">
                ${unitPrice.toFixed(2)} / unit • Free Express Shipping &amp; Duty Included
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
