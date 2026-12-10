/**
 * Comprehensive Sport-Specific 6-Tier Pricing System, Decoration Comparison,
 * and Team Uniform Editorial Guides.
 * Tiers: 1-20 | 21-50 | 51-100 | 101-200 | 201-500 | 501-1000
 * All prices in USD, all-inclusive (fabric, cut & sew, decoration, private labelling,
 * packaging, free express shipping & import duty included). No minimum order.
 */

export const sportPricingData = {
  'ICE HOCKEY': {
    title: '6-TIER ALL-INCLUSIVE PRICING (USD PER PIECE)',
    subtitle: 'No minimum order. Fabric, decoration, private labelling, free express shipping & duty included.',
    note: 'Order 1 piece or 1,000+. Reorders have no minimum. Products can be mixed to reach higher quantity brackets.',
    packages: [
      { name: 'Ice Hockey Jersey (Home, Away, Sublimated, Lace-Up, V-Neck)', t1: '$19.36', t2: '$17.64', t3: '$16.00', t4: '$15.20', t5: '$13.00', t6: '$11.66' },
      { name: 'Sublimated Practice Jersey', t1: '$16.94', t2: '$15.44', t3: '$14.00', t4: '$13.30', t5: '$11.37', t6: '$10.19' },
      { name: 'Hockey Pant Shells', t1: '$15.12', t2: '$13.78', t3: '$12.50', t4: '$11.88', t5: '$10.16', t6: '$9.11' },
      { name: 'Hockey Socks (Per Pair)', t1: '$11.70', t2: '$10.70', t3: '$9.69', t4: '$9.22', t5: '$7.86', t6: '$7.04' },
    ]
  },
  'BASEBALL': {
    title: '6-TIER ALL-INCLUSIVE PRICING (USD PER PIECE / SET)',
    subtitle: 'No minimum order. Fabric, decoration, private labelling, free express shipping & duty included.',
    note: 'Order 1 piece or 1,000+. Reorders have no minimum. Names, numbers, logos, and free express duty-paid delivery included.',
    packages: [
      { name: 'Baseball Jersey (Full-Button, Two-Button, Crew-Neck, V-Neck)', t1: '$19.36', t2: '$17.64', t3: '$16.00', t4: '$15.20', t5: '$13.00', t6: '$11.66' },
      { name: 'Full Baseball Uniform Set (Jersey + Pants)', t1: '$40.54', t2: '$36.94', t3: '$33.50', t4: '$31.82', t5: '$27.21', t6: '$24.42' },
      { name: 'Baseball Pants / Knickers', t1: '$21.18', t2: '$19.30', t3: '$17.50', t4: '$16.62', t5: '$14.21', t6: '$12.76' },
      { name: 'Batting Practice Tees', t1: '$15.31', t2: '$13.95', t3: '$12.65', t4: '$12.02', t5: '$10.27', t6: '$9.21' },
    ]
  },
  'BASKETBALL': {
    title: '6-TIER ALL-INCLUSIVE PRICING (USD PER PIECE / SET)',
    subtitle: 'No minimum order. Fabric, decoration, private labelling, free express shipping & duty included.',
    note: 'Order 1 set or 1,000+. Reorders have no minimum. Youth, Womens, and Adult cuts at no extra size charge.',
    packages: [
      { name: 'Basketball Uniform Set (V-Neck / Scoop-Neck Jersey + Shorts)', t1: '$33.54', t2: '$30.56', t3: '$27.72', t4: '$26.33', t5: '$22.52', t6: '$20.19' },
      { name: 'Reversible Basketball Uniform Set', t1: '$43.98', t2: '$40.06', t3: '$36.34', t4: '$34.53', t5: '$29.53', t6: '$26.49' },
      { name: 'Shooting Shirt', t1: '$21.78', t2: '$19.84', t3: '$18.00', t4: '$17.10', t5: '$14.62', t6: '$13.12' },
      { name: 'Basketball Warm-Up Pants / Joggers', t1: '$26.14', t2: '$23.81', t3: '$21.60', t4: '$20.52', t5: '$17.55', t6: '$15.74' },
    ]
  },
  'FOOTBALL': {
    title: '6-TIER ALL-INCLUSIVE PRICING (USD PER PIECE / SET)',
    subtitle: 'No minimum order. Fabric, decoration, private labelling, free express shipping & duty included.',
    note: 'Order 1 set or 1,000+. Reorders have no minimum. All-inclusive pricing covers decoration, private labels, and free express shipping.',
    packages: [
      { name: 'Football Pro Cut Uniform Set (Jersey + Pants)', t1: '$60.50', t2: '$55.13', t3: '$50.00', t4: '$47.50', t5: '$40.61', t6: '$36.44' },
      { name: 'Football Practice Jersey', t1: '$21.78', t2: '$19.84', t3: '$18.00', t4: '$17.10', t5: '$14.62', t6: '$13.12' },
      { name: 'Football Sideline Track Jacket', t1: '$29.40', t2: '$26.79', t3: '$24.30', t4: '$23.09', t5: '$19.74', t6: '$17.72' },
      { name: 'Compression Top', t1: '$22.95', t2: '$20.91', t3: '$18.97', t4: '$18.02', t5: '$15.41', t6: '$13.81' },
    ]
  },
  'SOCCER': {
    title: '6-TIER ALL-INCLUSIVE PRICING (USD PER PIECE / SET)',
    subtitle: 'No minimum order. Fabric, decoration, private labelling, free express shipping & duty included.',
    note: 'Order 1 kit or 1,000+. Reorders have no minimum. Free 24-48 hour digital mockup with unlimited revisions.',
    packages: [
      { name: 'Standard Soccer Uniform Set (Jersey + Shorts)', t1: '$32.33', t2: '$29.44', t3: '$26.72', t4: '$25.37', t5: '$21.71', t6: '$19.45' },
      { name: 'Soccer Training Shirt', t1: '$20.57', t2: '$18.74', t3: '$17.00', t4: '$16.15', t5: '$13.81', t6: '$12.39' },
      { name: 'Soccer Shorts', t1: '$15.39', t2: '$14.00', t3: '$12.72', t4: '$12.07', t5: '$10.34', t6: '$9.26' },
      { name: 'Soccer Socks (Per Pair)', t1: '$11.70', t2: '$10.70', t3: '$9.69', t4: '$9.22', t5: '$7.86', t6: '$7.04' },
    ]
  },
  'SOFTBALL': {
    title: '6-TIER ALL-INCLUSIVE PRICING (USD PER PIECE / SET)',
    subtitle: 'No minimum order. Fabric, decoration, private labelling, free express shipping & duty included.',
    note: 'Order 1 piece or 1,000+. Reorders have no minimum. Womens, youth, and adult cuts included.',
    packages: [
      { name: 'Softball Jersey (Full-Button, Two-Button, Crew, V-Neck, Sleeveless)', t1: '$19.36', t2: '$17.64', t3: '$16.00', t4: '$15.20', t5: '$13.00', t6: '$11.66' },
      { name: 'Full Softball Uniform Set (Jersey + Pants)', t1: '$40.54', t2: '$36.94', t3: '$33.50', t4: '$31.82', t5: '$27.21', t6: '$24.42' },
      { name: 'Softball Pants / Knickers', t1: '$21.18', t2: '$19.30', t3: '$17.50', t4: '$16.62', t5: '$14.21', t6: '$12.76' },
      { name: 'Softball Hoodie / Quarter-Zip', t1: '$26.14', t2: '$23.81', t3: '$21.60', t4: '$20.52', t5: '$17.55', t6: '$15.74' },
    ]
  },
  'VOLLEYBALL': {
    title: '6-TIER ALL-INCLUSIVE PRICING (USD PER PIECE / SET)',
    subtitle: 'No minimum order. Fabric, decoration, private labelling, free express shipping & duty included.',
    note: 'Order 1 set or 1,000+. Reorders have no minimum. Libero contrasting jerseys included in the same dye batch.',
    packages: [
      { name: 'Team Volleyball Uniform Set (Jersey + Shorts)', t1: '$33.91', t2: '$30.90', t3: '$28.02', t4: '$26.62', t5: '$22.76', t6: '$20.42' },
      { name: 'Match / Libero / Sleeveless Volleyball Jersey', t1: '$16.94', t2: '$15.44', t3: '$14.00', t4: '$13.30', t5: '$11.37', t6: '$10.19' },
      { name: 'Volleyball Warm-Up Jacket', t1: '$29.40', t2: '$26.79', t3: '$24.30', t4: '$23.09', t5: '$19.74', t6: '$17.72' },
      { name: 'Volleyball Crew Socks (Per Pair)', t1: '$11.70', t2: '$10.70', t3: '$9.69', t4: '$9.22', t5: '$7.86', t6: '$7.04' },
    ]
  },
  'RUGBY': {
    title: '6-TIER ALL-INCLUSIVE PRICING (USD PER PIECE)',
    subtitle: 'No minimum order. Fabric, decoration, private labelling, free express shipping & duty included.',
    note: 'Order 1 jersey or 1,000+. Reorders have no minimum. Heavyweight 240-280 GSM tear-resistant rugby construction.',
    packages: [
      { name: 'Rugby Match Jersey (Button-Collar, Crew-Neck, Sublimated, Long-Sleeve)', t1: '$18.15', t2: '$16.54', t3: '$15.00', t4: '$14.25', t5: '$12.18', t6: '$10.92' },
      { name: 'Rugby Training Tops / Tees', t1: '$15.31', t2: '$13.95', t3: '$12.65', t4: '$12.02', t5: '$10.27', t6: '$9.21' },
      { name: 'Rugby Polo', t1: '$18.00', t2: '$17.10', t3: '$16.20', t4: '$15.30', t5: '$13.00', t6: '$11.57' },
      { name: 'Rugby Track Jacket', t1: '$29.40', t2: '$26.79', t3: '$24.30', t4: '$23.09', t5: '$19.74', t6: '$17.72' },
    ]
  },
  'LACROSSE': {
    title: '6-TIER ALL-INCLUSIVE PRICING (USD PER PIECE / SET)',
    subtitle: 'No minimum order. Fabric, decoration, private labelling, free express shipping & duty included.',
    note: 'Order 1 set or 1,000+. Reorders have no minimum. Zero-bleed sublimation and free 24-48h mockups.',
    packages: [
      { name: 'Lacrosse Uniform Set (Jersey + Shorts)', t1: '$31.97', t2: '$29.14', t3: '$26.42', t4: '$25.10', t5: '$21.46', t6: '$19.24' },
      { name: 'Lacrosse Game Jersey / Pinnie / Shooter Shirt', t1: '$16.94', t2: '$15.44', t3: '$14.00', t4: '$13.30', t5: '$11.37', t6: '$10.19' },
      { name: 'Lacrosse Hoodie / Quarter-Zip', t1: '$26.14', t2: '$23.81', t3: '$21.60', t4: '$20.52', t5: '$17.55', t6: '$15.74' },
      { name: 'Lacrosse Backpack', t1: '$37.80', t2: '$34.45', t3: '$31.25', t4: '$29.70', t5: '$25.37', t6: '$22.76' },
    ]
  },
  'WRESTLING': {
    title: '6-TIER ALL-INCLUSIVE PRICING (USD PER PIECE)',
    subtitle: 'No minimum order. Fabric, decoration, private labelling, free express shipping & duty included.',
    note: 'Order 1 singlet or 1,000+. Reorders have no minimum. 4-way stretch poly-spandex with flatlock seams.',
    packages: [
      { name: 'Wrestling Singlet (Team, Sublimated, Womens, Youth)', t1: '$22.87', t2: '$20.84', t3: '$18.90', t4: '$17.96', t5: '$15.35', t6: '$13.78' },
      { name: 'Wrestling Compression Top', t1: '$22.95', t2: '$20.91', t3: '$18.97', t4: '$18.02', t5: '$15.41', t6: '$13.81' },
      { name: 'Wrestling Fight / Training Shorts', t1: '$15.39', t2: '$14.00', t3: '$12.72', t4: '$12.07', t5: '$10.34', t6: '$9.26' },
      { name: 'Wrestling Gear Duffel Bag', t1: '$32.66', t2: '$29.77', t3: '$27.00', t4: '$25.66', t5: '$21.94', t6: '$19.66' },
    ]
  },
  'FLAG FOOTBALL': {
    title: '6-TIER ALL-INCLUSIVE PRICING (USD PER PIECE)',
    subtitle: 'No minimum order. Fabric, decoration, private labelling, free express shipping & duty included.',
    note: 'Order 1 jersey or 1,000+. Reorders have no minimum. Pocketless 5v5 and 7v7 league compliant.',
    packages: [
      { name: 'Flag Football Jersey (5v5, 7v7, Hooded, Sleeveless, V-Neck)', t1: '$16.94', t2: '$15.44', t3: '$14.00', t4: '$13.30', t5: '$11.37', t6: '$10.19' },
      { name: 'Flag Football Shorts', t1: '$15.39', t2: '$14.00', t3: '$12.72', t4: '$12.07', t5: '$10.34', t6: '$9.26' },
      { name: 'Flag Football Compression Top', t1: '$22.95', t2: '$20.91', t3: '$18.97', t4: '$18.02', t5: '$15.41', t6: '$13.81' },
      { name: 'Flag Football Compression Tights', t1: '$21.37', t2: '$19.47', t3: '$17.65', t4: '$16.78', t5: '$14.34', t6: '$12.88' },
    ]
  },
  'ESPORTS': {
    title: '6-TIER ALL-INCLUSIVE PRICING (USD PER PIECE)',
    subtitle: 'No minimum order. Fabric, decoration, private labelling, free express shipping & duty included.',
    note: 'Order 1 jersey or 1,000+. Reorders have no minimum. Gamertags, sponsor logos, and team badges included.',
    packages: [
      { name: 'Esports Player Jersey (Crew-Neck, V-Neck, Long-Sleeve, Zip-Front)', t1: '$16.94', t2: '$15.44', t3: '$14.00', t4: '$13.30', t5: '$11.37', t6: '$10.19' },
      { name: 'Esports Hoodie / Quarter-Zip', t1: '$26.14', t2: '$23.81', t3: '$21.60', t4: '$20.52', t5: '$17.55', t6: '$15.74' },
      { name: 'Esports Track Jacket', t1: '$29.40', t2: '$26.79', t3: '$24.30', t4: '$23.09', t5: '$19.74', t6: '$17.72' },
      { name: 'Esports Cap', t1: '$10.43', t2: '$9.51', t3: '$8.62', t4: '$8.19', t5: '$7.00', t6: '$6.29' },
    ]
  }
};

export const getSportPricingTable = (sport) => {
  const norm = (sport || 'BASEBALL').toUpperCase();
  return sportPricingData[norm] || sportPricingData['BASEBALL'];
};

export const getSportDecorationData = (sport, basePrice = '$19.36') => {
  const cleanPrice = parseFloat(String(basePrice).replace(/[^0-9.]/g, '')) || 19.36;
  const sportName = (sport || 'Athletic').toLowerCase();

  return {
    heading: 'ALL-INCLUSIVE DECORATION: SUBLIMATED, TACKLE TWILL, OR EMBROIDERY',
    intro: `Every HAMLO SPORTS ${sportName} uniform includes fabric, cut and sew, full decoration with player names, numbers, and logos, private labelling, packaging, free express shipping, and import duty. Zero setup fees and no minimum order.`,
    tableTitle: 'DECORATION OPTIONS INCLUDED',
    rows: [
      {
        property: 'What it is',
        sublimated: 'Colors, crest, names and numbers dyed molecularly into the fabric',
        twill: 'Multi-layer stitched twill fabric lettering & numbers (authentic 3D textured look)'
      },
      {
        property: 'Names, numbers & logos',
        sublimated: 'Included at zero extra cost',
        twill: 'Included in custom team quote (embroidery above 15,000 stitches quoted)'
      },
      {
        property: 'Starting unit price (1-20)',
        sublimated: `$${cleanPrice.toFixed(2)} (All-Inclusive, Free Express Shipping & Duty Paid)`,
        twill: `Quoted per stitch count; zero setup or design fee`
      },
      {
        property: 'Private labelling & packaging',
        sublimated: 'Included with no minimum order',
        twill: 'Included with no minimum order'
      }
    ],
    explanation1: 'Sublimated graphics are infused directly into the yarn fibers in a single dye lot, keeping the garment lightweight, ultra-breathable, and permanently resistant to peeling or fading.',
    explanation2: 'HAMLO SPORTS manufactures custom uniforms with a 10-day sample turnaround (credited in full against bulk) and 15-25 days bulk production after mockup approval, followed by 4-7 days free express duty-paid shipping via DHL, FedEx, or UPS to 50+ countries.'
  };
};

export const getPlayoffSchedule = () => [
  { tournamentDate: 'Sample Order (1-20 Price, Credited to Bulk)', approveByDate: '10 Days Production + 4-7 Days Express' },
  { tournamentDate: 'Bulk Team Production', approveByDate: '15-25 Days After Mockup Approval' },
  { tournamentDate: 'Digital Mockup & Revisions', approveByDate: 'Free in 24-48 Hours (Unlimited)' },
  { tournamentDate: 'Global Express Transit (50+ Countries)', approveByDate: '4-7 Days Free via DHL / FedEx / UPS' }
];

export const getSportProgramEditorial = (sport) => {
  const norm = (sport || 'BASEBALL').toUpperCase();
  const table = getSportPricingTable(norm);
  const firstPkg = table.packages[0];

  return {
    youthWord: 'uniforms',
    recRoster: `With no minimum order, you can order 1 piece at the 1-20 tier (${firstPkg.t1}) or scale up to 501-1000 pieces (${firstPkg.t6}) with all decoration, private labelling, free express shipping, and import duty included.`,
    tackleTwillRecNote: 'Reorders also have no minimum. A 1-piece sample is priced at the 1-20 tier, produced in 10 days, and credited in full against your bulk order.',
    cutsTitle: 'All-Inclusive Pricing & Custom Sizing at No Extra Cost',
    cutsP1: `Tailored athletic patterns are engineered for competitive ${sport.toLowerCase()} movement across youth, womens, and adult rosters (YS to 4XL) with zero extended-size upcharges.`,
    cutsP2: 'Every order includes a free digital mockup within 24-48 hours with unlimited revisions, zero design or setup fees, and a 30-day quote validity.',
    packagesTitle: 'Complete All-Inclusive Team Kits & Separate Items',
    packagesP1: `Combine jerseys, sets, pants, hoodies, jackets, socks, and gear bags on one order. Bulk production takes 15-25 days after written mockup approval.`,
    packagesP2: 'Payment terms: 50% deposit and 50% before dispatch (orders under $500 paid in full upfront). Free express duty-paid shipping via DHL, FedEx, or UPS.'
  };
};

export const getCareInstructions = (sport) => {
  const s = (sport || 'Athletic').toLowerCase();
  const isIceHockey = s.includes('hockey') && !s.includes('field');
  return [
    {
      title: 'Post-Game Dry-Out',
      desc: 'Hang the game jersey over a chair or in the gear-bag ventilated section before sealing the bag.'
    },
    isIceHockey
      ? {
          title: 'Rink Residue & Ice-Spray',
          desc: 'Cold water rinse on the jersey within 24 hours of a game to remove arena cleaning agents.'
        }
      : {
          title: 'Turf, Clay & Grass Stains',
          desc: 'Pre-rinse field dirt and turf pellets in cold water within 24 hours of play before machine laundering.'
        },
    {
      title: 'Cold Gentle Wash',
      desc: 'Wash inside-out on cold gentle cycle with mild detergent. No bleach and no fabric softener.'
    },
    {
      title: 'Air Dry Recommended',
      desc: 'Hang or air dry away from direct high heat to preserve elastic memory and flatlock seam tension.'
    }
  ];
};
