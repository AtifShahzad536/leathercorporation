import React, { useState, useEffect } from 'react';
import { ArrowLeft, Compass, CheckCircle, ArrowRight } from 'lucide-react';
import SEO from '../common/SEO';

export const athleticStylesData = [
  {
    id: 'sublimated-jerseys',
    title: 'Full-Dye Sublimated Game Jerseys',
    tagline: '160-220 GSM Moisture-Wicking Interlock • Unlimited Colors',
    description: 'Molecular dye-sublimation locks team colors, player names, numbers, and sponsor crests permanently into the polyester fibers: zero cracking, peeling, or fading.',
    image: '/hamlo-athletes-lineup.png',
    sportParam: 'BASEBALL',
    features: ['No minimum order Order (MOQ)', '160-220 GSM Pro-Cool Poly', 'Names & Numbers Included', 'Youth YS to Adult 4XL'],
    popularFor: 'Baseball, Soccer, Basketball, Softball, Esports'
  },
  {
    id: 'reversible-kits',
    title: '2-in-1 Reversible Practice & Game Kits',
    tagline: 'Dual-Layer Zero-Bleed Construction • Home & Away in One',
    description: 'Two complete uniform colorways engineered into a single breathable garment with reinforced necklines and zero ink bleed-through between layers.',
    image: '/hamlo-athletes-lineup.png',
    sportParam: 'BASKETBALL',
    features: ['Home & Away Dual Colorways', 'Zero Bleed-Through Layers', '15-Piece Minimum Order', '15-25 days bulk production (10-day sample)'],
    popularFor: 'Basketball, Lacrosse Pinnies, Ice Hockey Practice'
  },
  {
    id: 'contact-armored',
    title: 'Heavy-Duty Contact & Tackle Uniforms',
    tagline: '240-280 GSM Stretch & Twill • Bar-Tacked Stress Seams',
    description: 'Engineered for high-impact field and mat sports with 4-way stretch recovery, reinforced double-needle flatlock seams, and silicone grippers.',
    image: '/hamlo-athletes-lineup.png',
    sportParam: 'FOOTBALL',
    features: ['240-280 GSM Heavyweight Knit', '4-Thread Flatlock Seaming', 'Tackle Twill or Sublimated', 'NFHS & Collegiate Compliant'],
    popularFor: 'Football, Rugby, Wrestling Singlets, Ice Hockey'
  },
  {
    id: 'game-bottoms',
    title: 'Athletic Game Pants, Shorts & Kilts',
    tagline: 'Double-Knee Reinforced • Gusseted Crotch • Pocketless 7v7',
    description: 'Sport-specific athletic bottoms tailored for sliding, sprinting, and full range of motion: from 14oz warp-knit baseball knickers to pocketless flag shorts.',
    image: '/hamlo-athletes-lineup.png',
    sportParam: 'SOFTBALL',
    features: ['Reinforced Double-Knee Panels', 'Lycra Mobility Gussets', 'Youth & Adult Grading', 'Color-Matched to Jerseys'],
    popularFor: 'Baseball, Softball, Flag Football, Field Hockey'
  },
  {
    id: 'sideline-warmups',
    title: 'Sideline Tracksuits, Hoodies & Cage Jackets',
    tagline: '280 GSM Brushed Fleece & Micro-Woven Ripstop',
    description: 'Coordinated travel warmups, quarter-zip pullovers, dugout jackets, and fleece hoodies matched to your exact team Pantone shades.',
    image: '/hamlo-athletes-lineup.png',
    sportParam: 'SOCCER',
    features: ['Matching Club Pantone Colors', 'Full-Zip & Quarter-Zip Cuts', 'Embroidery or Sublimation', '15-Piece Team Minimum'],
    popularFor: 'Travel Clubs, Varsity Sidelines, Coaches Staff'
  },
  {
    id: 'custom-accessories',
    title: 'Sublimated Socks, Bags & Sports Gloves',
    tagline: 'Team Gear Backpacks, Duffles & Pro Goalkeeper Gloves',
    description: 'Complete your program kit with custom knitted/sublimated team socks, reinforced travel duffles, and 4mm German latex goalkeeper gloves.',
    image: '/hamlo-athletes-lineup.png',
    sportParam: 'VOLLEYBALL',
    features: ['Custom Team Socks & Stirrups', 'Heavy-Duty Travel Duffles', '4mm Latex GK Gloves', '15-Unit Minimum Order'],
    popularFor: 'All 15 Athletic Disciplines'
  }
];

export default function StylesPage({
  initialStyle = 'ALL',
  onFilterChange = () => {},
  onNavigateHome = () => {},
  onNavigateProducts = () => {},
  onNavigateInquiry = () => {}
}) {
  const [activeFilter, setActiveFilter] = useState('ALL');

  useEffect(() => {
    if (initialStyle && initialStyle !== 'ALL') {
      const lower = initialStyle.toLowerCase();
      const matched = athleticStylesData.find(s => s.id === lower || s.title.toLowerCase().includes(lower));
      setActiveFilter(matched ? matched.id : 'ALL');
    } else {
      setActiveFilter('ALL');
    }
  }, [initialStyle]);

  const handleFilterClick = (filterKey) => {
    setActiveFilter(filterKey);
    onFilterChange(filterKey);
    const url = filterKey !== 'ALL' ? `/styles/?style=${encodeURIComponent(filterKey)}` : '/styles/';
    window.history.pushState({}, '', url);
  };

  const displayedStyles = activeFilter === 'ALL'
    ? athleticStylesData
    : athleticStylesData.filter(s => s.id === activeFilter);

  return (
    <div className="w-full bg-[#f8f9fa] min-h-screen text-[var(--secondary)] py-8">
      <SEO
        title="Custom Sportswear Styles & Cuts by HAMLO SPORTS"
        description="Explore HAMLO SPORTS custom uniform styles: dye-sublimated jerseys, reversible kits, heavy-duty tackle & wrestling gear, sideline warmups, and team bags. No minimum order."
        canonical="/styles/"
      />
      <div className="w-[96%] max-w-[1800px] mx-auto space-y-8">
        <div className="flex items-center gap-2 text-[11px] font-medium tracking-wider uppercase text-[var(--secondary)]/60">
          <button onClick={onNavigateHome} className="hover:text-[var(--accent)] transition-colors flex items-center gap-1 cursor-pointer">
            <ArrowLeft size={12} /> HOME
          </button>
          <span>/</span>
          <span className="text-[var(--secondary)] font-bold">SPORTSWEAR STYLES & CUTS</span>
        </div>

        <div className="bg-[var(--secondary)] rounded-[3px] p-8 md:p-12 text-white relative overflow-hidden shadow-xl">
          <div className="relative z-10 max-w-3xl">
            <div className="flex items-center gap-2 text-[10px] md:text-xs font-bold tracking-[0.3em] uppercase text-[var(--accent)] mb-2">
              <Compass size={14} /> HAMLO SPORTS APPAREL ARCHITECTURE
            </div>
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight mb-3">
              CUSTOM UNIFORM STYLES & PERFORMANCE CUTS
            </h1>
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed max-w-2xl">
              Explore HAMLO SPORTS uniform silhouettes manufactured in Sialkot, Pakistan: from 160 GSM breathable sublimated jerseys to 280 GSM contact-grade tackle gear. No minimum order order with 15-25 days bulk production (10-day sample) turnaround.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-white p-1 rounded-[3px] border border-gray-200 shadow-sm overflow-x-auto no-scrollbar">
          {[
            { id: 'ALL', label: 'All Cuts' },
            { id: 'sublimated-jerseys', label: 'Sublimated Jerseys' },
            { id: 'reversible-kits', label: 'Reversible Kits' },
            { id: 'contact-armored', label: 'Contact & Tackle' },
            { id: 'game-bottoms', label: 'Pants & Shorts' },
            { id: 'sideline-warmups', label: 'Warmups & Tracksuits' },
            { id: 'custom-accessories', label: 'Socks, Bags & Gloves' }
          ].map((pill) => (
            <button
              key={pill.id}
              onClick={() => handleFilterClick(pill.id)}
              className={`px-3.5 py-2 text-xs font-bold uppercase tracking-wider rounded-[2px] transition-all cursor-pointer whitespace-nowrap ${
                activeFilter === pill.id
                  ? 'bg-[var(--secondary)] text-white shadow-sm'
                  : 'text-[var(--secondary)]/70 hover:text-[var(--secondary)]'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedStyles.map((item) => (
            <div key={item.id} className="bg-white border border-gray-200 rounded-[4px] overflow-hidden shadow-sm flex flex-col justify-between">
              <div>
                <div className="h-48 bg-[var(--secondary)]/5 overflow-hidden">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-6 space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent)] block">{item.tagline}</span>
                  <h2 className="text-lg font-black uppercase text-[var(--secondary)]">{item.title}</h2>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
                  <div className="space-y-1.5 pt-2">
                    {item.features.map((f, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                        <CheckCircle size={13} className="text-emerald-600 flex-shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 text-[11px] text-slate-500">
                    <strong>Best for:</strong> {item.popularFor}
                  </div>
                </div>
              </div>
              <div className="p-6 pt-0 flex gap-2">
                <button
                  onClick={() => onNavigateProducts(item.sportParam)}
                  className="flex-1 py-2.5 bg-[var(--secondary)] text-white text-xs font-bold uppercase tracking-wider rounded-[3px] hover:opacity-90 transition cursor-pointer"
                >
                  Browse Catalog
                </button>
                <button
                  onClick={() => onNavigateInquiry({ name: item.title, sport: item.sportParam })}
                  className="px-4 py-2.5 bg-[var(--accent)] text-white text-xs font-bold uppercase tracking-wider rounded-[3px] hover:opacity-90 transition flex items-center gap-1 cursor-pointer"
                >
                  <span>Quote</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
