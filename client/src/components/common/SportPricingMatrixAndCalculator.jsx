import React, { useState } from 'react';
import { Calculator } from 'lucide-react';

export default function SportPricingMatrixAndCalculator({
  sportLabel = 'Team',
  packages = [],
  showMatrix = true,
  note = 'All garments include unlimited sublimated team colors, logos, player names & numbers. 15-set team minimum; express air shipping charges & applicable local duties apply.'
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [rosterSize, setRosterSize] = useState(15);

  if (!packages || packages.length === 0) return null;

  const activePkg = packages[selectedIdx] || packages[0];
  const parsePrice = (val) => parseFloat(String(val || '0').replace(/[^0-9.]/g, '')) || 0;

  let unitPrice = parsePrice(activePkg.t1);
  let tierLabel = '15–24 Sets';
  if (rosterSize >= 101) {
    unitPrice = parsePrice(activePkg.t4);
    tierLabel = '101+ Sets';
  } else if (rosterSize >= 51) {
    unitPrice = parsePrice(activePkg.t3);
    tierLabel = '51–100 Sets';
  } else if (rosterSize >= 25) {
    unitPrice = parsePrice(activePkg.t2);
    tierLabel = '25–50 Sets';
  }

  const estimatedTotal = (unitPrice * rosterSize).toFixed(2);

  return (
    <section className="w-[96%] max-w-[1800px] mx-auto my-12 sm:my-16 space-y-8">
      {showMatrix && (
        <div>
          <div className="text-center mb-8">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--accent)]">
              FACTORY-DIRECT TRANSPARENCY
            </span>
            <h2 className="text-2xl sm:text-3xl font-black uppercase text-[var(--secondary)] mt-1">
              {sportLabel} Volume Pricing (Per Player)
            </h2>
          </div>

          <div className="overflow-x-auto bg-white rounded-[4px] border border-[var(--secondary)]/15 shadow-lg">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[var(--secondary)] text-white text-[11px] uppercase tracking-wider">
                  <th className="py-4 px-6 w-2/5">{sportLabel.toUpperCase()} GARMENT</th>
                  <th className="py-4 px-4">15 TO 24</th>
                  <th className="py-4 px-4">25 TO 50</th>
                  <th className="py-4 px-4">51 TO 100</th>
                  <th className="py-4 px-4 bg-[var(--accent)] text-white font-black">101+</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 font-medium">
                {packages.map((pkg, idx) => (
                  <tr key={pkg.name} className={idx % 2 === 1 ? 'bg-neutral-50/50' : ''}>
                    <td className="py-4 px-6 font-bold text-[var(--secondary)]">{pkg.name}</td>
                    <td className="py-4 px-4">{pkg.t1}</td>
                    <td className="py-4 px-4">{pkg.t2}</td>
                    <td className="py-4 px-4">{pkg.t3}</td>
                    <td className="py-4 px-4 font-bold text-[var(--accent)]">{pkg.t4}</td>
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

      {/* Interactive 15-Min Roster Price Calculator */}
      <div className="bg-white rounded-[4px] border border-[var(--secondary)]/15 shadow-lg p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 border-b border-neutral-100 pb-4">
          <div className="flex items-center gap-2.5">
            <Calculator size={18} className="text-[var(--accent)]" />
            <h3 className="text-base sm:text-lg font-black uppercase text-[var(--secondary)]">
              Instant {sportLabel} Roster Cost Estimator (15-Set MOQ)
            </h3>
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
            Active Tier: {tierLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-600 mb-2">
              Select Kit / Garment
            </label>
            <select
              value={selectedIdx}
              onChange={(e) => setSelectedIdx(Number(e.target.value))}
              className="w-full px-3 py-2.5 border border-[var(--secondary)]/20 rounded text-xs font-semibold text-[var(--secondary)] bg-white"
            >
              {packages.map((pkg, idx) => (
                <option key={pkg.name} value={idx}>
                  {pkg.name} ({pkg.t1} base)
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center text-[11px] font-bold uppercase tracking-wider text-neutral-600 mb-2">
              <span>Roster Size (15 Min)</span>
              <span className="text-[var(--accent)] font-black">{rosterSize} Sets</span>
            </div>
            <input
              type="range"
              min="15"
              max="150"
              value={rosterSize}
              onChange={(e) => setRosterSize(Number(e.target.value))}
              className="w-full accent-[var(--accent)] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-neutral-400 font-semibold mt-1">
              <span>15 Min</span>
              <span>50</span>
              <span>100</span>
              <span>150</span>
            </div>
          </div>

          <div className="bg-[var(--secondary)] text-white p-5 rounded-[4px] flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-white/70 block font-bold">
                Estimated Subtotal
              </span>
              <span className="text-2xl font-black text-white">${estimatedTotal}</span>
              <span className="block text-[10px] text-white/70 mt-0.5">
                ${unitPrice.toFixed(2)} / player • Excl. air freight
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
