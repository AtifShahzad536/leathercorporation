/**
 * Copy-Ready Meta Titles, Descriptions, H1s & Keywords
 * HAMLO SPORTS SEO & Metadata Configuration
 */

export const siteSEOConfig = {
  brandName: 'HAMLO SPORTS',
  factoryLocation: 'Sialkot, Pakistan',
  differentiator: 'Factory Direct, No Middleman • Free Mockup in 24-48 hours',
  shippingPolicy: 'free express shipping, duty included - DDP delivery with duties paid',

  // Page-Specific Meta & Keywords Map
  pages: {
    home: {
      title: 'Custom Team Sports Uniforms - Factory Direct, No Middleman | HAMLO SPORTS',
      description: 'Factory-direct custom team uniforms shipped door-to-door to the USA. Free 24-48 hour mockup, DDP delivery with duties paid, low minimums. Get a free quote.',
      h1: 'Custom Team Uniforms, Factory Direct to the USA',
      primaryKeyword: 'custom team uniforms',
      supportingKeywords: ['custom sports uniforms', 'custom team sportswear', 'factory direct team uniforms USA'],
      canonical: '/'
    },
    soccer: {
      title: 'Custom Soccer Jerseys & Uniforms - Free Mockup in 24-48 hours | HAMLO SPORTS',
      description: 'Custom sublimated soccer jerseys and full kits for youth, high school, club and travel teams. Free 24-48 hour mockup, NFHS/NCAA compliant, DDP delivery to the USA.',
      h1: 'Custom Soccer Jerseys & Uniforms',
      primaryKeyword: 'custom soccer jerseys',
      supportingKeywords: ['custom soccer uniforms', 'sublimated soccer jerseys', 'youth soccer uniforms', 'club soccer uniforms', 'high school soccer jerseys'],
      canonical: '/custom-soccer-uniforms/'
    },
    basketball: {
      title: 'Custom Basketball Jerseys & Uniforms - AAU, School & Youth | HAMLO SPORTS',
      description: 'Custom basketball jerseys, reversible tops and mesh shorts for AAU, high school and youth teams. Free 24-48 hour mockup and fast DDP shipping to the USA.',
      h1: 'Custom Basketball Jerseys & Uniforms',
      primaryKeyword: 'custom basketball jerseys',
      supportingKeywords: ['custom basketball uniforms', 'AAU basketball jerseys', 'reversible basketball jerseys', 'youth basketball uniforms', 'basketball uniform packages'],
      canonical: '/custom-basketball-uniforms/'
    },
    baseball: {
      title: 'Custom Baseball Jerseys & Uniforms - Sublimated & Twill | HAMLO SPORTS',
      description: 'Custom baseball jerseys and full-button uniform sets for youth, travel ball and high school teams. Sublimation or tackle twill, free mockup, DDP USA delivery.',
      h1: 'Custom Baseball Jerseys & Uniforms',
      primaryKeyword: 'custom baseball jerseys',
      supportingKeywords: ['custom baseball uniforms', 'sublimated baseball jerseys', 'travel baseball uniforms', 'high school baseball jerseys', 'tackle twill baseball jerseys'],
      canonical: '/custom-baseball-uniforms/'
    },
    volleyball: {
      title: 'Custom Volleyball Jerseys & Uniforms - Club, School, Libero | HAMLO SPORTS',
      description: 'Custom volleyball jerseys, spandex shorts and libero jerseys for club, high school and youth teams. Vibrant sublimation, free 24-48 hour mockup, DDP USA delivery.',
      h1: 'Custom Volleyball Jerseys & Uniforms',
      primaryKeyword: 'custom volleyball jerseys',
      supportingKeywords: ['custom volleyball uniforms', 'volleyball libero jerseys', 'club volleyball jerseys', 'high school volleyball uniforms'],
      canonical: '/custom-volleyball-uniforms/'
    },
    football: {
      title: 'Custom Football Jerseys & Uniforms - Youth, HS & Adult | HAMLO SPORTS',
      description: 'Custom American football jerseys and uniform sets for youth, high school and adult teams. Sublimated names and numbers, free mockup, DDP delivery to the USA.',
      h1: 'Custom American Football Jerseys & Uniforms',
      primaryKeyword: 'custom football jerseys',
      supportingKeywords: ['custom football uniforms', 'American football uniforms', 'youth football jerseys', 'high school football uniforms', 'football uniform sets'],
      canonical: '/custom-football-uniforms/'
    },
    goalkeeper: {
      title: 'Custom Goalkeeper Jerseys & Gloves - Padded Kits | HAMLO SPORTS',
      description: 'Custom goalkeeper jerseys, padded shorts and German-latex gloves for youth, high school and club keepers. Free 24-48 hour mockup, DDP delivery to the USA.',
      h1: 'Custom Goalkeeper Jerseys, Kits & Gloves',
      primaryKeyword: 'custom goalkeeper jerseys',
      supportingKeywords: ['soccer goalkeeper gloves', 'goalkeeper uniform sets', 'padded goalkeeper jerseys'],
      canonical: '/custom-goalkeeper-uniforms/'
    },
    about: {
      title: 'About HAMLO SPORTS - Custom Team Uniforms Manufacturer, Sialkot',
      description: 'HAMLO SPORTS is a Sialkot factory making custom team uniforms for US teams. Meet the founders, see how uniforms are made, and get a free mockup for your team.',
      h1: 'About HAMLO SPORTS - Custom Team Uniforms, Made in Sialkot',
      primaryKeyword: 'custom sportswear manufacturer Sialkot',
      supportingKeywords: ['custom team uniforms manufacturer', 'Sialkot sports factory'],
      canonical: '/about-us/'
    },
    contact: {
      title: 'Contact HAMLO SPORTS - Free Custom Uniform Quote in 2-4 Hours',
      description: 'Contact HAMLO SPORTS for a free custom uniform quote. WhatsApp or email us - replies within 2-4 business hours, free design consultation and mockup included.',
      h1: 'Contact HAMLO SPORTS - Get Your Free Uniform Quote',
      primaryKeyword: 'custom uniform quote',
      supportingKeywords: ['contact HAMLO SPORTS', 'custom team uniforms quote USA'],
      canonical: '/contact/'
    },
    blog: {
      title: 'Team Uniform Guides, Costs & Design Tips - Blog | HAMLO SPORTS',
      description: 'Guides on custom team uniforms: real costs, fabrics, sizing, NFHS rules and design ideas for coaches, clubs and schools, from the factory team.',
      h1: 'Custom Sportswear Blog & Uniform Guides',
      primaryKeyword: 'custom uniform guides',
      supportingKeywords: ['how much do custom uniforms cost', 'uniform sizing guide', 'NFHS uniform rules'],
      canonical: '/blog/'
    }
  },

  blogPostsPlan: [
    { id: 1, title: 'How Much Do Custom Soccer Uniforms Cost in 2026? (Price Per Player)', sport: 'Soccer' },
    { id: 2, title: 'Custom Basketball Uniform Costs: Jersey, Shorts and Full Sets Explained', sport: 'Basketball' },
    { id: 3, title: 'How Much Do Custom Baseball Uniforms Cost? Travel Ball and High School', sport: 'Baseball' },
    { id: 4, title: 'Sublimation vs Tackle Twill: Which Is Right for Your Team?', sport: 'All' },
    { id: 5, title: 'NFHS Uniform Rules Coaches Need to Know (Numbers, Colours, Libero)', sport: 'Regulations' },
    { id: 6, title: 'When to Order Team Uniforms: Fall, Winter and Spring Season Deadlines', sport: 'Timeline' },
    { id: 7, title: 'How to Measure Players for Custom Uniforms (With Size Chart)', sport: 'Sizing' },
    { id: 8, title: 'Custom Volleyball Libero Jersey Rules and Design Guide', sport: 'Volleyball' },
    { id: 9, title: 'Goalkeeper Jerseys and Gloves: What to Buy and Why Colours Matter (IFAB Law 4)', sport: 'Goalkeeper' },
    { id: 10, title: 'Ordering Uniforms from a Factory: MOQ, Mockups, DDP Shipping Explained', sport: 'Factory Direct' }
  ]
};
