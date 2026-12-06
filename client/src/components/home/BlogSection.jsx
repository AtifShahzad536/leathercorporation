import { useState } from "react";
import { X } from "lucide-react";

const blogs = [
  {
    id: 1,
    tag: "BUYER'S GUIDE",
    title: "Sublimation vs Tackle Twill: Which Is Right for Your Team?",
    excerpt:
      "A complete breakdown of molecular dye-sublimation vs authentic collegiate tackle twill lettering, weights, wash durability, and costs per player.",
    date: "Jan 15, 2026",
    image: "https://images.unsplash.com/photo-1508344928928-7165b67de128?w=600&q=80",
  },
  {
    id: 2,
    tag: "TEAM PRICING",
    title: "How Much Do Custom Team Uniforms Really Cost in 2026?",
    excerpt:
      "Understand factory-direct volume tier pricing (starting at 15 sets), setup clarity, hidden middleman markups, and calculated air shipping.",
    date: "Feb 02, 2026",
    image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=600&q=80",
  },
  {
    id: 3,
    tag: "COACHES CORNER",
    title: "How to Measure Players & Avoid Costly Uniform Sizing Errors",
    excerpt:
      "Essential sizing tips for youth, high school varsity, and adult club rosters to ensure zero fit errors before factory production commences.",
    date: "Feb 18, 2026",
    image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=600&q=80",
  },
];

function CalendarIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="opacity-50 flex-shrink-0">
      <rect x="1" y="3" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M1 7h14" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5 1v3M11 1v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function BlogCard({ blog, onOpen }) {
  return (
    <article
      onClick={() => onOpen(blog)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(blog); } }}
      className="group border border-[var(--secondary)]/10 overflow-hidden cursor-pointer hover:border-[var(--accent)]/50 transition-all duration-300 bg-white h-full flex flex-col justify-between shadow-xs rounded-[3px]"
    >
      <div>
        <div className="w-full h-[200px] bg-gray-100 overflow-hidden relative">
          <img
            src={blog.image}
            alt="HAMLO SPORTS Athletic Uniform Manufacturing Article"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => { e.target.style.display = "none"; }}
          />
          <div className="absolute top-2 left-2 bg-[var(--secondary)] text-white text-[8px] font-bold uppercase px-2 py-0.5 rounded-[3px]">
            {blog.tag}
          </div>
        </div>
        <div className="p-4 md:p-5">
          <h3 className="text-[15px] font-black text-[var(--secondary)] group-hover:text-[var(--accent)] transition-colors leading-snug mb-2">
            {blog.title}
          </h3>
          <p className="text-[12px] text-slate-700 leading-relaxed font-normal line-clamp-3">
            {blog.excerpt}
          </p>
        </div>
      </div>
      <div className="p-4 pt-0 flex items-center gap-2 text-[11px] text-slate-600 font-medium border-t border-[var(--secondary)]/10 mt-3 pt-3">
        <CalendarIcon />
        <span>{blog.date}</span>
      </div>
    </article>
  );
}

export default function BlogSection() {
  const [activeBlog, setActiveBlog] = useState(null);

  const getArticleBody = (id) => {
    if (id === 1) {
      return [
        "Sublimation vs. Tackle Twill comes down to fabric weight, breathability, and league aesthetics. At HAMLO SPORTS, our sublimated baseball and softball jerseys use 160 GSM micro-mesh interlock polyester with full dye-infused graphics that never crack, peel, or add weight.",
        "For collegiate, travel, and pro-style clubs wanting stitched dimensionality, our 180 GSM tackle-twill jerseys pair laser-cut twill lettering with reinforced zig-zag lockstitching. Both options start at our 15-set team minimum order (with single re-orders supported for returning rosters).",
        "Production runs 2 to 3 weeks from 3D mockup approval, followed by 3 to 5 business days express air shipping (calculated shipping charges apply)."
      ];
    }
    if (id === 2) {
      return [
        "Factory-direct team uniforms eliminate distributor markups. Initial custom team orders start at a 15-set minimum order quantity (15–24, 25–50, 51–100, and 101+ volume tiers) with zero hidden artwork fees — 3D digital mockups are delivered within 12 business hours.",
        "Jerseys start from $38.99 to $54.99 depending on sport and fabric GSM (from 160 GSM soccer/baseball/volleyball kits up to 220–280 GSM football, rugby, and ice hockey gear).",
        "All orders ship internationally via DHL/FedEx express air in 3 to 5 business days after 2 to 3 weeks of Sialkot manufacturing. Calculated shipping charges and applicable local import duties apply."
      ];
    }
    return [
      "Accurate roster sizing starts with chest circumference (1 inch below the underarm) and jersey length rather than relying on retail t-shirt sizes. For padded sports like American Football (220–260 GSM) or Ice Hockey (240–280 GSM), always measure over shoulder pads.",
      "Once your initial 15-set team order is produced, your club patterns and Pantone colors are archived in our Sialkot facility so single-piece replacement or mid-season call-up re-orders match seamlessly."
    ];
  };

  return (
    <section className="w-full bg-[var(--primary)] py-14 sm:py-20 border-b border-[var(--secondary)]/10">
      <div className="w-[96%] max-w-[1800px] mx-auto">
        <div className="text-center mb-10">
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[var(--accent)]">
            TEAM APPAREL GUIDES & INSIGHTS
          </span>
          <h2 className="text-2xl sm:text-4xl font-black uppercase text-[var(--secondary)] mt-1 tracking-tight">
            UNIFORM ADVICE FOR COACHES & CLUBS
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 max-w-lg mx-auto mt-2 font-normal">
            Real production guidelines, fabric weights, NFHS regulations, and factory ordering tips from HAMLO SPORTS engineers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {blogs.map((b) => (
            <BlogCard key={b.id} blog={b} onOpen={setActiveBlog} />
          ))}
        </div>
      </div>

      {activeBlog && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveBlog(null)}
        >
          <div
            className="bg-white max-w-2xl w-full rounded-[4px] border border-[var(--secondary)]/15 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 sm:h-64 bg-neutral-900 shrink-0">
              <img src={activeBlog.image} alt={activeBlog.title} className="w-full h-full object-cover" />
              <button
                onClick={() => setActiveBlog(null)}
                aria-label="Close article"
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-[var(--accent)] transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
              <span className="absolute bottom-3 left-4 px-2.5 py-1 bg-[var(--accent)] text-white text-[10px] font-bold uppercase tracking-widest rounded-[2px]">
                {activeBlog.tag}
              </span>
            </div>
            <div className="p-6 sm:p-8 overflow-y-auto space-y-4 text-left">
              <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
                <CalendarIcon />
                <span>{activeBlog.date}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black uppercase text-[var(--secondary)] leading-tight">
                {activeBlog.title}
              </h3>
              <div className="space-y-3 text-sm text-neutral-700 leading-relaxed">
                {getArticleBody(activeBlog.id).map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
              <div className="pt-4 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-500">
                <span>MOQ: 15 Sets • 2–3 Wk Production • 3–5 Day Air (Shipping Applies)</span>
                <button
                  onClick={() => setActiveBlog(null)}
                  className="px-4 py-2 bg-[var(--secondary)] text-white font-bold uppercase tracking-wider rounded-[2px] hover:bg-[var(--accent)] transition-colors cursor-pointer"
                >
                  Close Guide
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
