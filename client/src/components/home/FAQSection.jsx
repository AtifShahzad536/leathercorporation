import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

const faqs = [
  {
    question: "What is your minimum order quantity (MOQ)?",
    answer: "No minimum order. You can order one piece if that is all you need at the 1-20 piece price, and reorders also have no minimum."
  },
  {
    question: "What is included in your all-inclusive prices?",
    answer: "Every price is all-inclusive: fabric, cut and sew, full decoration with player names, numbers, and logos, private labelling, packaging, free express shipping, and import duty. There are no separate freight, duty, design, or setup charges."
  },
  {
    question: "How does free express shipping and import duty work?",
    answer: "We provide free express shipping on every order with no minimum, duty paid, and no surprise bill on delivery. Transit takes 4 to 7 days via DHL, FedEx, or UPS to 50+ countries."
  },
  {
    question: "How long do samples, mockups, and bulk production take?",
    answer: "Free digital mockups are delivered within 24 to 48 hours with unlimited revisions until approved, with zero design or setup fees. One sample is available at the 1-20 piece price in 10 days (credited in full against your bulk order). Bulk production takes 15 to 25 days after mockup approval."
  },
  {
    question: "What are your payment and quote terms?",
    answer: "Payment is 50% deposit and 50% before dispatch. Orders under $500 are paid in full upfront. Quotes are valid for 30 days."
  },
  {
    question: "What are your six quantity pricing tiers?",
    answer: "Every product uses six transparent quantity brackets: 1-20, 21-50, 51-100, 101-200, 201-500, and 501-1000 pieces. Category product cards display the 'From $' price based on the 501-1000 tier."
  }
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="w-full bg-[var(--primary)] py-14 sm:py-20 border-b border-[var(--secondary)]/10">
      <div className="w-[96%] max-w-[1200px] mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--accent)] mb-2">
            <HelpCircle size={13} /> KNOWLEDGE BASE
          </div>
          <h2 className="text-2xl sm:text-4xl font-black uppercase text-[var(--secondary)] tracking-tight">
            FREQUENTLY ASKED QUESTIONS
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-lg mx-auto mt-2">
            Everything about our no-minimum ordering, 6-tier all-inclusive pricing, free duty-paid shipping, and production timelines.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className={`border rounded-[3px] transition-all duration-200 ${
                  isOpen
                    ? 'border-[var(--accent)]/40 bg-white shadow-md'
                    : 'border-[var(--secondary)]/10 bg-white/60 hover:bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full flex items-center justify-between p-4 sm:p-5 text-left cursor-pointer"
                >
                  <span className="text-xs sm:text-sm font-black uppercase text-[var(--secondary)] pr-4">
                    {faq.question}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-[var(--accent)] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-neutral-600 leading-relaxed whitespace-pre-line border-t border-neutral-100 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
