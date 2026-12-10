import React from 'react';
import { Clock, Award, CheckCircle, Shield, Truck, RefreshCw, Factory } from 'lucide-react';

export default function TrustBar() {
  const trustItems = [
    { icon: Clock, text: 'Free 24-48h Digital Mockups' },
    { icon: CheckCircle, text: 'No Minimum Order (1 Piece+)' },
    { icon: Factory, text: '10-Day Sample / 15-25d Bulk' },
    { icon: Truck, text: 'Free Express Shipping & Duty' },
    { icon: Award, text: '4-7 Day DHL / FedEx / UPS' },
    { icon: Shield, text: '50% Deposit / 50% Dispatch' },
    { icon: RefreshCw, text: '30-Day Quote Validity' },
  ];

  return (
    <div className="w-full bg-neutral-100 border-y border-neutral-200 py-3 overflow-hidden">
      <div className="w-[96%] max-w-[1800px] mx-auto flex flex-wrap items-center justify-center lg:justify-between gap-4 sm:gap-6">
        {trustItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="flex items-center gap-2 text-xs font-semibold text-[var(--secondary)]/85 whitespace-nowrap">
              <Icon size={15} className="text-[var(--accent)] flex-shrink-0" />
              <span>{item.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
