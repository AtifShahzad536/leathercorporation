/**
 * Reference: Hamco Sports Category Catalog
 * Dynamic dataset with LQIP (low-quality blurry preview) & High-Resolution WebP images
 */

export const sportsCategories = [
  {
    id: 'baseball',
    name: 'Baseball',
    slug: 'custom-baseball-uniforms',
    tagline: 'Engineered for the Diamond',
    description: 'Pro-grade custom baseball jerseys, button-down shirts, pants, and team outerwear with premium tackle twill and dye-sublimation.',
    image: 'https://images.unsplash.com/photo-1508344928928-7165b67de128?auto=format&fit=crop&w=720&q=65',
    placeholder: 'https://images.unsplash.com/photo-1508344928928-7165b67de128?auto=format&fit=crop&w=50&q=20',
    badge: 'PRO TACKLE TWILL',
    subcategories: ['Button-Down Jerseys', '2-Button Pullovers', 'Baseball Pants', 'Cage Jackets']
  },
  {
    id: 'basketball',
    name: 'Basketball',
    slug: 'custom-basketball-uniforms',
    tagline: 'Dominate the Court',
    description: 'Moisture-wicking, breathable basketball jerseys and game shorts designed for peak agility, high-speed mobility, and durability.',
    image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=720&q=65',
    placeholder: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=50&q=20',
    badge: 'DRI-FIT AIR-MESH',
    subcategories: ['Reversible Jerseys', 'Single-Ply Game Sets', 'Shooter Shirts', 'Warmup Pants']
  },
  {
    id: 'esports',
    name: 'Esports',
    slug: 'custom-esports-apparel',
    tagline: 'Gear Up for Championship Play',
    description: 'Custom gamer jerseys, zip-up hoodies, performance joggers, and team sleeves crafted with anti-snag ultra-soft fabric.',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=720&q=65',
    placeholder: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=50&q=20',
    badge: 'ANTI-SNAG FABRIC',
    subcategories: ['Pro Gamer Jerseys', 'Zip-Up Hoodies', 'Performance Joggers', 'Compression Sleeves']
  },
  {
    id: 'flag-football',
    name: 'Flag Football',
    slug: 'custom-flag-football-uniforms',
    tagline: 'Speed, Agility, and Precision',
    description: 'Lightweight sleeveless and short-sleeve sublimation jerseys, paired with pocketless regulation shorts.',
    image: 'https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=720&q=65',
    placeholder: 'https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=50&q=20',
    badge: 'ZERO-POCKET REGULATION',
    subcategories: ['Sleeveless Jerseys', 'Short-Sleeve Tops', 'Pocketless Shorts', 'Arm Bands']
  },
  {
    id: 'football',
    name: 'Football',
    slug: 'custom-football-uniforms',
    tagline: 'Heavy-Duty Impact Performance',
    description: 'Heavyweight spandex-reinforced football game jerseys with reinforced dazzle yokes, silicone gripper bands, and integrated pads.',
    image: 'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?auto=format&fit=crop&w=720&q=65',
    placeholder: 'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?auto=format&fit=crop&w=50&q=20',
    badge: 'REINFORCED YOKE',
    subcategories: ['Full Dazzle Jerseys', 'Spandex Stretch Fit', 'Integrated Game Pants', 'Compression Belts']
  },
  {
    id: 'ice-hockey',
    name: 'Ice Hockey',
    slug: 'custom-ice-hockey-uniforms',
    tagline: 'Glacier-Tough Rink Durability',
    description: 'Heavyweight air-knit hockey sweaters, reinforced fight straps, heavy coverstitch seams, and matching pro-style hockey socks.',
    image: 'https://images.unsplash.com/photo-1580748141549-71748dbe0bdc?auto=format&fit=crop&w=720&q=65',
    placeholder: 'https://images.unsplash.com/photo-1580748141549-71748dbe0bdc?auto=format&fit=crop&w=50&q=20',
    badge: 'AIR-KNIT + FIGHT STRAP',
    subcategories: ['Air-Knit Sweaters', 'Practice Pinnies', 'Dry-Tech Hockey Socks', 'Warm-Up Suits']
  },
  {
    id: 'lacrosse',
    name: 'Lacrosse',
    slug: 'custom-lacrosse-uniforms',
    tagline: 'Aerodynamic On-Field Speed',
    description: 'Custom reversible pinnies, shooter shirts, and lightweight stretch shorts engineered for high ventilation and freedom of movement.',
    image: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=720&q=65',
    placeholder: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=50&q=20',
    badge: 'FEATHERWEIGHT MESH',
    subcategories: ['Reversible Pinnies', 'Game Jerseys', 'Lacrosse Kilt / Shorts', 'Sublimated Hoodies']
  },
  {
    id: 'rugby',
    name: 'Rugby',
    slug: 'custom-rugby-uniforms',
    tagline: 'Tough as Granite',
    description: 'Heavyweight ripstop poly-elastane rugby jerseys with reinforced bar-tacked stress points and gripper collars for high contact.',
    image: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=720&q=65',
    placeholder: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=50&q=20',
    badge: 'TEAR-PROOF RIPSTOP',
    subcategories: ['Pro Fit Jerseys', 'Cotton Classic Jerseys', 'Rugby Drill Shorts', 'Scrum Caps']
  },
  {
    id: 'soccer',
    name: 'Soccer',
    slug: 'custom-soccer-uniforms',
    tagline: 'Fluid Mobility on the Pitch',
    description: 'Micro-interlock athletic polyester football kits, moisture-managing goalkeeper kits with forearm padding, and club training sets.',
    image: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=720&q=65',
    placeholder: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=50&q=20',
    badge: 'AERODYNE INTERLOCK',
    subcategories: ['Outfield Match Kits', 'Padded Goalkeeper Kits', 'Training Tracksuits', 'Sublimated Bibs']
  },
  {
    id: 'softball',
    name: 'Softball',
    slug: 'custom-softball-uniforms',
    tagline: 'Fastpitch Precision & Comfort',
    description: 'Full-button, 2-button and sleeveless fastpitch softball jerseys and sliding shorts tailored specifically for female athletes.',
    image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=720&q=65',
    placeholder: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=50&q=20',
    badge: 'FASTPITCH FIT',
    subcategories: ['Fastpitch V-Neck Jerseys', 'Full-Button Jerseys', 'Sliding Shorts', 'Compression Tights']
  },
  {
    id: 'volleyball',
    name: 'Volleyball',
    slug: 'custom-volleyball-uniforms',
    tagline: 'High-Flying Spikes & Digs',
    description: 'Four-way flex short-sleeve, long-sleeve, and sleeveless volleyball tops paired with non-riding comfort spandex shorts.',
    image: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=720&q=65',
    placeholder: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=50&q=20',
    badge: '4-WAY STRETCH SPANDEX',
    subcategories: ['Long Sleeve Jerseys', 'Cap Sleeve Tops', 'Spandex Spikers', 'Libero Jerseys']
  },
  {
    id: 'wrestling',
    name: 'Wrestling',
    slug: 'custom-wrestling-singlets',
    tagline: 'Mat Supremacy',
    description: 'Custom dye-sublimated wrestling singlets with gripper elastic leg bands, flat-lock anti-chafing stitching, and dual-layer crotches.',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=720&q=65',
    placeholder: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=50&q=20',
    badge: 'FLAT-LOCK REINFORCED',
    subcategories: ['High Cut Singlets', 'Low Cut Singlets', 'Fight Shorts', 'Compression Mat Tops']
  }
];

export const sampleSportsProducts = [
  {
    id: 'p-1',
    name: 'Pinstripe Elite Sublimated Baseball Jersey',
    slug: 'pinstripe-elite-sublimated-baseball-jersey',
    category: 'Baseball',
    categorySlug: 'custom-baseball-uniforms',
    badge: 'POPULAR',
    minOrderQty: 10,
    priceRange: '$24.99 - $38.00',
    fabric: '220 GSM Pro-Cool Polyester',
    sizes: ['YS', 'YM', 'YL', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'],
    image: 'https://images.unsplash.com/photo-1508344928928-7165b67de128?auto=format&fit=crop&w=720&q=65',
    placeholder: 'https://images.unsplash.com/photo-1508344928928-7165b67de128?auto=format&fit=crop&w=40&q=20',
    leadTime: '15-25 days bulk (10-day sample)',
    features: ['100% Full Custom Sublimation', 'Moisture-Wicking & Anti-Bacterial', 'Optional Tackle Twill Embroidery', 'Custom Name & Numbering Included']
  },
  {
    id: 'p-2',
    name: 'Vortex Reversible Basketball Game Set',
    slug: 'vortex-reversible-basketball-game-set',
    category: 'Basketball',
    categorySlug: 'custom-basketball-uniforms',
    badge: 'BESTSELLER',
    minOrderQty: 12,
    priceRange: '$29.99 - $44.00',
    fabric: '180 GSM Micro-Mesh Dri-Fit',
    sizes: ['YS', 'YM', 'YL', 'S', 'M', 'L', 'XL', '2XL', '3XL'],
    image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=720&q=65',
    placeholder: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=40&q=20',
    leadTime: '15-25 days bulk (10-day sample)',
    features: ['Single-Ply Lightweight Reversible', 'Reinforced Armhole & Neck Seams', 'Interior Drawstring Waistband', 'Fade-Resistant Sublimation']
  },
  {
    id: 'p-3',
    name: 'Pro-Combat Strike Football Jersey',
    slug: 'pro-combat-strike-football-jersey',
    category: 'Football',
    categorySlug: 'custom-football-uniforms',
    badge: 'HEAVY DUTY',
    minOrderQty: 15,
    priceRange: '$35.00 - $55.00',
    fabric: 'Spandex Body + 300 GSM Dazzle Cowl',
    sizes: ['S', 'M', 'L', 'XL', '2XL', '3XL', '5XL'],
    image: 'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?auto=format&fit=crop&w=720&q=65',
    placeholder: 'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?auto=format&fit=crop&w=40&q=20',
    leadTime: '3 Weeks',
    features: ['Double-Layered Dazzle Shoulders', 'Elastic Rib Sleeves for Pad Lock', 'Silicon Grip Waist Hem', 'Sublimated or Stitched Numbers']
  },
  {
    id: 'p-4',
    name: 'Cybernetic Pro Esports Team Jersey',
    slug: 'cybernetic-pro-esports-team-jersey',
    category: 'Esports',
    categorySlug: 'custom-esports-apparel',
    badge: 'TRENDING',
    minOrderQty: 5,
    priceRange: '$22.00 - $34.00',
    fabric: '160 GSM Ultra-Soft Poly Spandex',
    sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'],
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=720&q=65',
    placeholder: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=40&q=20',
    leadTime: '10-14 Days',
    features: ['V-Neck or Crew-Neck Options', 'Sponsor Logo Slots on Chest & Arms', 'Anti-Static & Breathable', 'Custom Gamertag Personalization']
  }
];

