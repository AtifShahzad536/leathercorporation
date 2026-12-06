import React, { useState, useEffect, lazy, Suspense } from 'react';
import Navbar from './components/layout/Navbar';
import Hero from './components/home/Hero';
import Ticker from './components/home/Ticker';
import ProductShowcase from './components/home/ProductShowcase';
import Footer from './components/layout/Footer';
import MyTraining from './components/home/MyTraining';
import GoalkeeperGlovesSection from './components/home/GoalkeeperGlovesSection';
import ClothingSection from './components/home/ClothingSection';
import SizeChartSection from './components/home/SizeChartSection';
import EverythingSection from './components/home/EverythingSection';
import TextSlider from './components/home/TextSlider';
import SustainabilitySection from './components/home/SustainabilitySection';
import FootballHistorySlider from './components/home/FootballHistorySlider';
import BlogSection from './components/home/BlogSection';
import HomePricingQuoteSection from './components/home/HomePricingQuoteSection';
import FAQSection from './components/home/FAQSection';
import ProSpecsSection from './components/home/ProSpecsSection';
import LiveChatWidget from './components/layout/LiveChatWidget';
import FreeShippingBadge from './components/layout/FreeShippingBadge';
import CookieConsent from './components/layout/CookieConsent';
import CartDrawer from './components/cart/CartDrawer';
import { CartProvider } from './context/CartContext';
import { CMSProvider } from './context/CMSContext';
import { allProducts } from './data/productsData';
import { fullCatalog296, sportSlugToCategory, categoryToSportSlug } from './data/fullCatalog296';

// Lazy load non-homepage subpages so initial main page payload is ultra-fast
const StylesPage = lazy(() => import('./components/styles/StylesPage'));
const ExplorePage = lazy(() => import('./components/explore/ExplorePage'));
const CompliancePage = lazy(() => import('./components/compliance/CompliancePage'));
const CertificationPage = lazy(() => import('./components/certification/CertificationPage'));
const AboutPage = lazy(() => import('./components/about/AboutPage'));
const InquiryPage = lazy(() => import('./components/inquiry/InquiryPage'));
const SportsCategoryHubPage = lazy(() => import('./components/templates/SportsCategoryHubPage'));
const ProductDetailLandingTemplate = lazy(() => import('./components/templates/ProductDetailLandingTemplate'));
const LegalPolicyPage = lazy(() => import('./components/pages/LegalPolicyPage'));
const SizingChartPage = lazy(() => import('./components/pages/SizingChartPage'));
const ReviewsPage = lazy(() => import('./components/pages/ReviewsPage'));
const RegisterClubPage = lazy(() => import('./components/pages/RegisterClubPage'));
const HowToOrderPage = lazy(() => import('./components/pages/HowToOrderPage'));
const TeamNameGeneratorPage = lazy(() => import('./components/pages/TeamNameGeneratorPage'));
const PortfolioPage = lazy(() => import('./components/pages/PortfolioPage'));
const UniformBuilderPage = lazy(() => import('./components/pages/UniformBuilderPage'));
const CricketUniformsPage = lazy(() => import('./components/pages/CricketUniformsPage'));
const TennisApparelPage = lazy(() => import('./components/pages/TennisApparelPage'));
const FieldHockeyPage = lazy(() => import('./components/pages/FieldHockeyPage'));
const SportsGlovesPage = lazy(() => import('./components/pages/SportsGlovesPage'));
const LeadTimeGuidePage = lazy(() => import('./components/pages/LeadTimeGuidePage'));
const SitemapPage = lazy(() => import('./components/pages/SitemapPage'));

const mapExploreTab = (tab) => {
  if (!tab) return 'fabrics';
  const l = tab.toLowerCase();
  if (l.includes('lookbook') || l.includes('2026')) return 'lookbook';
  if (l.includes('sublimat') || l.includes('tech')) return 'sublimation';
  if (l.includes('embroid') || l.includes('twill') || l.includes('tackle')) return 'embroidery';
  if (l.includes('size') || l.includes('fit') || l.includes('guide')) return 'guide';
  return 'fabrics';
};

const mapAboutTab = (tab) => {
  if (!tab) return 'story';
  const l = tab.toLowerCase();
  if (l.includes('tannery') || l.includes('lab') || l.includes('tech') || l.includes('sublimat')) return 'tech';
  if (l.includes('oeko') || l.includes('sustainab') || l.includes('certified')) return 'sustainability';
  if (l.includes('export') || l.includes('global')) return 'exports';
  if (l.includes('press') || l.includes('news')) return 'press';
  if (l.includes('ethics') || l.includes('sourc') || l.includes('factory ethics')) return 'ethics';
  if (l.includes('contact') || l.includes('headquarter')) return 'contact';
  return 'story';
};

function resolveCurrentRoute(pathname = '', hash = '') {
  const p = (pathname || '').replace(/^\/|\/$/g, '');
  const h = (hash || '').replace(/^#\/?/, '');
  const routeString = p || h;

  const result = {
    page: 'home',
    sport: 'BASEBALL',
    product: null,
    exploreTab: 'fabrics',
    aboutTab: 'story',
    stylesFilter: 'ALL',
    policyTab: 'privacy',
    inquiryProductSlug: '',
    title: 'Hamlo Sports Wear — Custom Team Uniforms | Factory-Direct, Sialkot'
  };

  if (!routeString) return result;

  const parts = routeString.split('/').filter(Boolean);

  if (parts.length >= 2 && (parts[0].startsWith('custom-') || parts[0] === 'product')) {
    const prodSlug = parts[parts.length - 1];
    const cleanSlug = prodSlug.toLowerCase().trim();
    const parentSport = sportSlugToCategory[parts[0]] || 'BASEBALL';

    const found = fullCatalog296.find(p => p.slug === cleanSlug) ||
                  fullCatalog296.find(p => p.slug === cleanSlug.replace(/s$/, '') || p.slug.replace(/s$/, '') === cleanSlug) ||
                  fullCatalog296.find(p => cleanSlug.includes(p.slug) || p.slug.includes(cleanSlug)) ||
                  allProducts.find(p => p.slug === cleanSlug || String(p.id) === cleanSlug);

    if (found) {
      result.product = found;
      result.sport = found.category || parentSport;
      result.title = `${found.name} | Custom ${found.sport || found.category} Uniforms | HAMLO SPORTS`;
    } else {
      const readable = prodSlug.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
      const sportFallback = fullCatalog296.find(p => p.category === parentSport) || fullCatalog296[0];
      result.product = {
        name: readable,
        slug: prodSlug,
        sport: parentSport.charAt(0).toUpperCase() + parentSport.slice(1).toLowerCase(),
        category: parentSport,
        price: sportFallback ? `$${sportFallback.price}` : '$34.99',
        image: sportFallback ? sportFallback.image : 'https://res.cloudinary.com/xt0lhjd4/image/upload/v1795029834/hamlosports/products/baseball/custom-full-button-baseball-jerseys.png'
      };
      result.sport = parentSport;
      result.title = `${readable} | Custom ${parentSport} Uniforms | HAMLO SPORTS`;
    }
    result.page = 'product-detail';
    return result;
  }

  if (routeString.startsWith('product/')) {
    const slug = decodeURIComponent(routeString.replace(/^product\//, ''));
    const cleanSlug = slug.toLowerCase().trim();
    const found = fullCatalog296.find(p => p.slug === cleanSlug) ||
                  fullCatalog296.find(p => p.slug === cleanSlug.replace(/s$/, '') || p.slug.replace(/s$/, '') === cleanSlug) ||
                  fullCatalog296.find(p => cleanSlug.includes(p.slug) || p.slug.includes(cleanSlug)) ||
                  allProducts.find(p => p.slug === cleanSlug || String(p.id) === cleanSlug || p.name.toLowerCase() === cleanSlug);
    if (found) {
      result.product = found;
      result.sport = found.category || 'BASEBALL';
      result.title = `${found.name} | Custom ${found.sport || found.category} Uniforms | HAMLO SPORTS`;
    } else {
      const readable = slug.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
      const fallbackProd = fullCatalog296[0];
      result.product = {
        name: readable,
        slug: slug,
        sport: 'Baseball',
        category: 'BASEBALL',
        price: `$${fallbackProd.price}`,
        image: fallbackProd.image
      };
      result.title = `${readable} | Custom Uniforms | HAMLO SPORTS`;
    }
    result.page = 'product-detail';
    return result;
  }

  if (sportSlugToCategory[routeString] || routeString.startsWith('sport/') || routeString.startsWith('products')) {
    let sport = 'BASEBALL';
    if (sportSlugToCategory[routeString]) {
      sport = sportSlugToCategory[routeString];
    } else if (routeString.startsWith('sport/')) {
      sport = decodeURIComponent(routeString.replace(/^sport\//, '')).toUpperCase();
    } else {
      const searchStr = routeString.includes('?') ? routeString.split('?')[1] : '';
      const params = new URLSearchParams(searchStr);
      if (params.get('category')) {
        const raw = decodeURIComponent(params.get('category')).toUpperCase();
        if (raw.includes('BASKETBALL')) sport = 'BASKETBALL';
        else if (raw.includes('SOCCER')) sport = 'SOCCER';
        else if (raw.includes('FOOTBALL') && !raw.includes('FLAG')) sport = 'FOOTBALL';
        else if (raw.includes('FLAG')) sport = 'FLAG FOOTBALL';
        else if (raw.includes('ESPORTS')) sport = 'ESPORTS';
        else if (raw.includes('HOCKEY')) sport = 'ICE HOCKEY';
        else if (raw.includes('WRESTLING')) sport = 'WRESTLING';
        else if (raw.includes('VOLLEYBALL')) sport = 'VOLLEYBALL';
        else if (raw.includes('SOFTBALL')) sport = 'SOFTBALL';
        else if (raw.includes('RUGBY')) sport = 'RUGBY';
        else if (raw.includes('LACROSSE')) sport = 'LACROSSE';
        else sport = 'BASEBALL';
      }
    }
    result.page = 'sports-hub';
    result.sport = sport;
    result.title = `Custom ${sport} Uniforms & Jerseys - Sialkot Factory Direct | HAMLO SPORTS`;
    return result;
  }

  if (routeString === 'sitemap' || routeString.startsWith('sitemap/')) {
    result.page = 'sitemap';
    result.title = 'Complete HTML Sitemap & Product Directory | HAMLO SPORTS';
    return result;
  }

  if (routeString.startsWith('styles')) {
    result.page = 'styles';
    result.title = 'Sportswear Styles & Apparel Cuts | HAMLO SPORTS';
    const searchStr = routeString.includes('?') ? routeString.split('?')[1] : '';
    const params = new URLSearchParams(searchStr);
    result.stylesFilter = params.get('style') ? decodeURIComponent(params.get('style')) : 'ALL';
    return result;
  }

  if (routeString.startsWith('explore')) {
    result.page = 'explore';
    result.title = 'Explore Performance Materials & Technologies | HAMLO SPORTS';
    const searchStr = routeString.includes('?') ? routeString.split('?')[1] : '';
    const params = new URLSearchParams(searchStr);
    const resolved = mapExploreTab(params.get('tab'));
    if (resolved === 'guide') {
      result.page = 'sizing-chart';
      result.title = 'Sports Uniform Sizing Chart & Measuring Guide | HAMLO SPORTS';
    } else {
      result.exploreTab = resolved;
    }
    return result;
  }

  if (routeString.startsWith('compliance')) {
    result.page = 'compliance';
    result.title = 'Compliance & Ethical Factory Standards | HAMLO SPORTS';
    return result;
  }

  if (routeString.startsWith('certification')) {
    result.page = 'certification';
    result.title = 'Export Quality Certifications (ISO / OEKO-TEX) | HAMLO SPORTS';
    return result;
  }

  if (routeString.startsWith('about')) {
    result.page = 'about';
    result.title = 'About HAMLO SPORTS | Sialkot Manufacturing Heritage';
    const searchStr = routeString.includes('?') ? routeString.split('?')[1] : '';
    const params = new URLSearchParams(searchStr);
    result.aboutTab = mapAboutTab(params.get('tab'));
    return result;
  }

  if (routeString.startsWith('privacy-policy')) {
    result.page = 'legal-policy';
    result.policyTab = 'privacy';
    result.title = 'Privacy & Data Protection Policy | HAMLO SPORTS';
    return result;
  }

  if (routeString.startsWith('terms-conditions') || routeString.startsWith('terms')) {
    result.page = 'legal-policy';
    result.policyTab = 'terms';
    result.title = 'Terms & Conditions of Sale | HAMLO SPORTS';
    return result;
  }

  if (routeString.startsWith('refund-policy') || routeString.startsWith('return-policy')) {
    result.page = 'legal-policy';
    result.policyTab = 'refund';
    result.title = '100% Free Remake & Refund Policy | HAMLO SPORTS';
    return result;
  }

  if (routeString.startsWith('shipping-policy') || routeString.startsWith('shipping')) {
    result.page = 'legal-policy';
    result.policyTab = 'shipping';
    result.title = 'Nationwide Shipping & Delivery Policy | HAMLO SPORTS';
    return result;
  }

  if (routeString.startsWith('disclaimer')) {
    result.page = 'legal-policy';
    result.policyTab = 'disclaimer';
    result.title = 'Legal Disclaimer & Intellectual Property | HAMLO SPORTS';
    return result;
  }

  if (routeString.startsWith('sizing-chart') || routeString.startsWith('size-chart') || routeString === 'sizes') {
    result.page = 'sizing-chart';
    result.title = 'Sports Uniform Sizing Chart & Measuring Guide | HAMLO SPORTS';
    return result;
  }

  if (routeString.startsWith('reviews') || routeString.startsWith('hamco-sports-reviews') || routeString.startsWith('customer-reviews')) {
    result.page = 'reviews';
    result.title = 'Customer Reviews & Team Testimonials | HAMLO SPORTS';
    return result;
  }

  if (routeString.startsWith('register-club') || routeString.startsWith('register-team')) {
    result.page = 'register-club';
    result.title = 'Register Your Club & Unlock Permanent Volume Discounts | HAMLO SPORTS';
    return result;
  }

  if (routeString.startsWith('start-custom-orders') || routeString.startsWith('how-to-order') || routeString.startsWith('custom-orders')) {
    result.page = 'how-to-order';
    result.title = 'Get a Free Quote & Start Your Custom Order | HAMLO SPORTS';
    return result;
  }

  if (routeString.startsWith('team-name-generator')) {
    result.page = 'team-name-generator';
    result.title = 'Free Team Name & Mascot Generator | 12 Sports | HAMLO SPORTS';
    return result;
  }

  if (routeString.startsWith('portfolio') || routeString.startsWith('gallery')) {
    result.page = 'portfolio';
    result.title = 'Custom Team Uniform Designs by Sport | Portfolio | HAMLO SPORTS';
    return result;
  }

  if (routeString.startsWith('builder') || routeString.startsWith('3d-builder') || routeString.startsWith('customizer')) {
    result.page = 'builder';
    result.title = '3D Custom Sports Jersey Builder | Hamlo Sports Wear';
    return result;
  }

  if (routeString.startsWith('custom-cricket-uniforms') || routeString === 'cricket') {
    result.page = 'cricket';
    result.sport = 'CRICKET';
    result.title = 'Custom Cricket Uniforms & T20 Jerseys USA | Hamlo Sports Wear';
    return result;
  }

  if (routeString.startsWith('custom-tennis-apparel') || routeString === 'tennis') {
    result.page = 'tennis';
    result.sport = 'TENNIS';
    result.title = 'Custom Tennis Apparel & Team Polos USA | Hamlo Sports Wear';
    return result;
  }

  if (routeString.startsWith('custom-field-hockey-uniforms') || routeString === 'field-hockey') {
    result.page = 'field-hockey';
    result.sport = 'FIELD HOCKEY';
    result.title = 'Custom Field Hockey Uniforms & Kilts USA | Hamlo Sports Wear';
    return result;
  }

  if (routeString.startsWith('custom-sports-gloves') || routeString.startsWith('gloves') || routeString.startsWith('goalkeeper-gloves')) {
    result.page = 'gloves';
    result.sport = 'SPORTS GLOVES';
    result.title = 'Custom Sports Gloves & Goalkeeper Gloves | Hamlo Sports Wear';
    return result;
  }

  if (routeString.startsWith('how-long-do-custom-uniforms-take') || routeString.startsWith('lead-time') || routeString.startsWith('turnaround')) {
    result.page = 'lead-times';
    result.title = 'How Long Do Custom Uniforms Take? | Hamlo Sports Wear';
    return result;
  }

  if (routeString.startsWith('inquiry') || routeString.startsWith('checkout') || routeString.startsWith('request-a-quote') || routeString.startsWith('contact')) {
    result.page = 'inquiry';
    result.title = 'Request a 12-Hour 3D Team Mockup & B2B Quote | HAMLO SPORTS';
    const searchStr = routeString.includes('?') ? routeString.split('?')[1] : '';
    const params = new URLSearchParams(searchStr);
    if (params.get('product')) {
      result.inquiryProductSlug = decodeURIComponent(params.get('product'));
    }
    return result;
  }

  return result;
}

function MainApp() {
  const [initialRoute] = useState(() => {
    if (typeof window === 'undefined') return { page: 'home', sport: 'BASEBALL' };
    return resolveCurrentRoute(window.location.pathname, window.location.hash);
  });

  const [currentPage, setCurrentPage] = useState(initialRoute.page || 'home'); 
  const [activeSport, setActiveSport] = useState(initialRoute.sport || 'BASEBALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [inquiryProductSlug, setInquiryProductSlug] = useState(initialRoute.inquiryProductSlug || '');
  const [exploreTab, setExploreTab] = useState(initialRoute.exploreTab || 'fabrics');
  const [aboutTab, setAboutTab] = useState(initialRoute.aboutTab || 'story');
  const [stylesFilter, setStylesFilter] = useState(initialRoute.stylesFilter || 'ALL');
  const [policyTab, setPolicyTab] = useState(initialRoute.policyTab || 'privacy');
  const [activeProductDetail, setActiveProductDetail] = useState(initialRoute.product || null);

  // Sync state with URL pathname & hash
  const parseRoute = () => {
    const route = resolveCurrentRoute(window.location.pathname, window.location.hash);
    setCurrentPage(route.page);
    setActiveSport(route.sport);
    if (route.product) setActiveProductDetail(route.product);
    if (route.exploreTab) setExploreTab(route.exploreTab);
    if (route.aboutTab) setAboutTab(route.aboutTab);
    if (route.stylesFilter) setStylesFilter(route.stylesFilter);
    if (route.policyTab) setPolicyTab(route.policyTab);
    if (route.inquiryProductSlug) setInquiryProductSlug(route.inquiryProductSlug);
    if (route.title) document.title = route.title;
  };

  useEffect(() => {
    parseRoute();
    window.addEventListener('hashchange', parseRoute);
    window.addEventListener('popstate', parseRoute);
    return () => {
      window.removeEventListener('hashchange', parseRoute);
      window.removeEventListener('popstate', parseRoute);
    };
  }, []);

  const navigateTo = (page, param1 = '', param2 = '') => {
    setCurrentPage(page);

    if (page === 'product-detail') {
      const product = param1;
      setActiveProductDetail(product);
      setCurrentPage('product-detail');
      const catSlug = product.categorySlug || categoryToSportSlug[product.category] || categoryToSportSlug[activeSport] || 'custom-baseball-uniforms';
      const prodSlug = product.slug || 'custom-game-jersey';
      
      // Update clean HTML5 History URL + Title
      const cleanPath = `/${catSlug}/${prodSlug}/`;
      window.history.pushState({}, '', cleanPath);
      document.title = `${product.name} | Custom ${product.sport || product.category || activeSport} Uniforms | HAMLO SPORTS`;
    } else if (page === 'sports-hub' || page === 'products') {
      let targetSport = 'BASEBALL';
      if (param1) {
        const raw = param1.toUpperCase();
        if (raw.includes('BASKETBALL')) targetSport = 'BASKETBALL';
        else if (raw.includes('SOCCER')) targetSport = 'SOCCER';
        else if (raw.includes('FOOTBALL') && !raw.includes('FLAG')) targetSport = 'FOOTBALL';
        else if (raw.includes('FLAG')) targetSport = 'FLAG FOOTBALL';
        else if (raw.includes('ESPORTS')) targetSport = 'ESPORTS';
        else if (raw.includes('HOCKEY')) targetSport = 'ICE HOCKEY';
        else if (raw.includes('WRESTLING')) targetSport = 'WRESTLING';
        else if (raw.includes('VOLLEYBALL')) targetSport = 'VOLLEYBALL';
        else if (raw.includes('SOFTBALL')) targetSport = 'SOFTBALL';
        else if (raw.includes('RUGBY')) targetSport = 'RUGBY';
        else if (raw.includes('LACROSSE')) targetSport = 'LACROSSE';
        else targetSport = 'BASEBALL';
      }
      setActiveSport(targetSport);
      setCurrentPage('sports-hub');
      const catSlug = categoryToSportSlug[targetSport] || 'custom-baseball-uniforms';
      
      // Push clean path like /custom-baseball-uniforms/
      const cleanPath = `/${catSlug}/`;
      window.history.pushState({}, '', cleanPath);
      document.title = `Custom ${targetSport} Uniforms & Jerseys - Sialkot Factory Direct | HAMLO SPORTS`;
    } else if (page === 'styles') {
      const styleParam = param1 || 'ALL';
      setStylesFilter(styleParam);
      const url = styleParam && styleParam !== 'ALL' ? `/styles/?style=${encodeURIComponent(styleParam)}` : '/styles/';
      window.history.pushState({}, '', url);
      document.title = 'Sportswear Styles & Cuts | HAMLO SPORTS';
    } else if (page === 'explore') {
      const tab = mapExploreTab(param1);
      if (tab === 'guide') {
        window.history.pushState({}, '', '/sizing-chart/');
        document.title = 'Sports Uniform Sizing Chart | HAMLO SPORTS';
        setCurrentPage('sizing-chart');
        return;
      }
      setExploreTab(tab);
      const url = `/explore/?tab=${tab}`;
      window.history.pushState({}, '', url);
      document.title = 'Explore Performance Materials | HAMLO SPORTS';
    } else if (page === 'compliance') {
      window.history.pushState({}, '', '/compliance/');
      document.title = 'Compliance & Ethical Factory Standards | HAMLO SPORTS';
    } else if (page === 'certification') {
      window.history.pushState({}, '', '/certification/');
      document.title = 'Export Quality Certifications | HAMLO SPORTS';
    } else if (page === 'about') {
      const tab = mapAboutTab(param1);
      setAboutTab(tab);
      const url = `/about/?tab=${tab}`;
      window.history.pushState({}, '', url);
      document.title = 'About HAMLO SPORTS | Sialkot Manufacturing';
    } else if (page === 'legal-policy') {
      const tab = param1 || 'privacy';
      setPolicyTab(tab);
      const pathMap = {
        privacy: '/privacy-policy/',
        terms: '/terms-conditions/',
        refund: '/refund-policy/',
        shipping: '/shipping-policy/',
        disclaimer: '/disclaimer/'
      };
      window.history.pushState({}, '', pathMap[tab] || '/privacy-policy/');
      document.title = 'Legal & Order Policies | HAMLO SPORTS';
    } else if (page === 'sizing-chart') {
      window.history.pushState({}, '', '/sizing-chart/');
      document.title = 'Sports Uniform Sizing Chart | HAMLO SPORTS';
    } else if (page === 'reviews') {
      window.history.pushState({}, '', '/reviews/');
      document.title = 'Customer Reviews & Team Testimonials | HAMLO SPORTS';
    } else if (page === 'register-club') {
      window.history.pushState({}, '', '/register-club/');
      document.title = 'Register Your Club & Unlock Volume Discounts | HAMLO SPORTS';
    } else if (page === 'how-to-order') {
      window.history.pushState({}, '', '/start-custom-orders/');
      document.title = 'How to Start Custom Orders | HAMLO SPORTS';
    } else if (page === 'team-name-generator') {
      window.history.pushState({}, '', '/team-name-generator/');
      document.title = 'Free Team Name Generator | HAMLO SPORTS';
    } else if (page === 'portfolio') {
      window.history.pushState({}, '', '/portfolio/');
      document.title = 'Custom Team Uniform Designs by Sport | HAMLO SPORTS';
    } else if (page === 'builder') {
      window.history.pushState({}, '', '/builder/');
      document.title = '3D Custom Sports Jersey Builder | Hamlo Sports Wear';
    } else if (page === 'cricket') {
      window.history.pushState({}, '', '/custom-cricket-uniforms/');
      document.title = 'Custom Cricket Uniforms & T20 Jerseys USA | Hamlo Sports Wear';
    } else if (page === 'tennis') {
      window.history.pushState({}, '', '/custom-tennis-apparel/');
      document.title = 'Custom Tennis Apparel & Team Polos USA | Hamlo Sports Wear';
    } else if (page === 'field-hockey') {
      window.history.pushState({}, '', '/custom-field-hockey-uniforms/');
      document.title = 'Custom Field Hockey Uniforms & Kilts USA | Hamlo Sports Wear';
    } else if (page === 'gloves') {
      window.history.pushState({}, '', '/custom-sports-gloves/');
      document.title = 'Custom Sports Gloves & Goalkeeper Gloves | Hamlo Sports Wear';
    } else if (page === 'lead-time') {
      window.history.pushState({}, '', '/how-long-do-custom-uniforms-take/');
      document.title = 'How Long Do Custom Uniforms Take? | Hamlo Sports Wear';
    } else if (page === 'sitemap') {
      window.history.pushState({}, '', '/sitemap/');
      document.title = 'Complete HTML Sitemap & Product Directory | HAMLO SPORTS';
    } else if (page === 'inquiry' || page === 'checkout') {
      const productSlug = typeof param1 === 'object' ? (param1.slug || param1.name) : param1;
      setInquiryProductSlug(productSlug || '');
      window.history.pushState({}, '', productSlug ? `/inquiry/?product=${encodeURIComponent(productSlug)}` : '/inquiry/');
      document.title = 'Request a 12-Hour 3D Team Mockup & B2B Quote | HAMLO SPORTS';
    } else {
      window.history.pushState({}, '', '/');
      document.title = 'Hamlo Sports Wear — Custom Team Uniforms | Factory-Direct, Sialkot';
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={`flex flex-col bg-[var(--primary)] ${currentPage === 'builder' ? 'h-screen overflow-hidden' : 'min-h-screen'}`}>
      <Navbar onNavigate={navigateTo} />

      {/* ── SUBPAGES SUSPENSE CONTAINER (LAZY LOADED) ── */}
      <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center"><div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" /></div>}>
        {/* ── 1. PRODUCT DETAIL PAGE (HAMCO AUDIT REAL-COST COMPARISON & 3 VIEWS) ── */}
        {currentPage === 'product-detail' && (
          <ProductDetailLandingTemplate
            key={activeProductDetail?.slug || 'product-detail'}
            product={activeProductDetail}
            productName={activeProductDetail?.name || 'Pro Custom Athletic Game Jersey'}
            sport={activeProductDetail?.sport || activeProductDetail?.category || activeSport || 'Baseball'}
            basePrice={activeProductDetail?.price ? (String(activeProductDetail.price).startsWith('$') ? activeProductDetail.price : `$${activeProductDetail.price}`) : '$41.99'}
            images={activeProductDetail?.images && activeProductDetail.images.length > 0
              ? activeProductDetail.images.map(img => typeof img === 'string' ? img : img.url)
              : [activeProductDetail?.image].filter(Boolean)
            }
            onNavigateInquiry={(prod) => navigateTo('inquiry', prod)}
            onNavigateProduct={(prod) => navigateTo('product-detail', prod)}
          />
        )}

        {/* ── 2. NEW COMPLETE SPORTS CATEGORY HUB (EXACT HAMCO SCREENSHOT BENCHMARK) ── */}
        {currentPage === 'sports-hub' && (
          <SportsCategoryHubPage
            key={activeSport}
            activeSport={activeSport}
            onSelectSport={(sport) => {
              navigateTo('sports-hub', sport);
            }}
            onSelectProduct={(p) => navigateTo('product-detail', p)}
            onNavigateInquiry={(item) => navigateTo('inquiry', item)}
          />
        )}

        {currentPage === 'styles' && (
          <StylesPage
            initialStyle={stylesFilter}
            onFilterChange={(f) => setStylesFilter(f)}
            onNavigateHome={() => navigateTo('home')}
            onNavigateProducts={(cat) => navigateTo('sports-hub', cat)}
            onNavigateInquiry={(p) => navigateTo('inquiry', p)}
          />
        )}

        {currentPage === 'explore' && (
          <ExplorePage
            key={exploreTab}
            initialTab={exploreTab}
            onTabChange={(tab) => {
              setExploreTab(tab);
              window.history.pushState({}, '', `/explore/?tab=${tab}`);
            }}
            onNavigateHome={() => navigateTo('home')}
            onNavigateProducts={() => navigateTo('sports-hub')}
            onNavigateInquiry={(p) => navigateTo('inquiry', p)}
          />
        )}

        {currentPage === 'compliance' && (
          <CompliancePage
            onNavigateHome={() => navigateTo('home')}
            onNavigateInquiry={(p) => navigateTo('inquiry', p)}
          />
        )}

        {currentPage === 'certification' && (
          <CertificationPage
            onNavigateHome={() => navigateTo('home')}
            onNavigateInquiry={(p) => navigateTo('inquiry', p)}
          />
        )}

        {currentPage === 'about' && (
          <AboutPage
            key={aboutTab}
            initialTab={aboutTab}
            onTabChange={(tab) => {
              setAboutTab(tab);
              window.history.pushState({}, '', `/about/?tab=${tab}`);
            }}
            onNavigateHome={() => navigateTo('home')}
            onNavigateProducts={() => navigateTo('sports-hub')}
            onNavigateInquiry={(p) => navigateTo('inquiry', p)}
          />
        )}

        {currentPage === 'inquiry' && (
          <InquiryPage
            initialProductSlug={inquiryProductSlug}
            onNavigateHome={() => navigateTo('home')}
            onNavigateProducts={() => navigateTo('sports-hub')}
          />
        )}

        {currentPage === 'legal-policy' && (
          <LegalPolicyPage
            initialTab={policyTab}
            onNavigateInquiry={(p) => navigateTo('inquiry', p)}
          />
        )}

        {currentPage === 'sizing-chart' && (
          <SizingChartPage
            onNavigateInquiry={(p) => navigateTo('inquiry', p)}
          />
        )}

        {currentPage === 'reviews' && (
          <ReviewsPage
            onNavigateInquiry={(p) => navigateTo('inquiry', p)}
          />
        )}

        {currentPage === 'register-club' && (
          <RegisterClubPage
            onNavigateInquiry={(p) => navigateTo('inquiry', p)}
          />
        )}

        {currentPage === 'how-to-order' && (
          <HowToOrderPage
            onNavigateInquiry={(p) => navigateTo('inquiry', p)}
          />
        )}

        {currentPage === 'team-name-generator' && (
          <TeamNameGeneratorPage
            onNavigateInquiry={(p) => navigateTo('inquiry', p)}
          />
        )}

        {currentPage === 'portfolio' && (
          <PortfolioPage
            onNavigateInquiry={(p) => navigateTo('inquiry', p)}
            onNavigateProduct={(prod) => navigateTo('product-detail', prod)}
          />
        )}

        {currentPage === 'builder' && (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            <UniformBuilderPage
              onNavigateInquiry={(p) => navigateTo('inquiry', p)}
            />
          </div>
        )}

        {currentPage === 'cricket' && (
          <CricketUniformsPage
            onNavigateInquiry={(p) => navigateTo('inquiry', p)}
          />
        )}

        {currentPage === 'tennis' && (
          <TennisApparelPage
            onNavigateInquiry={(p) => navigateTo('inquiry', p)}
          />
        )}

        {currentPage === 'field-hockey' && (
          <FieldHockeyPage
            onNavigateInquiry={(p) => navigateTo('inquiry', p)}
          />
        )}

        {currentPage === 'gloves' && (
          <SportsGlovesPage
            onNavigateInquiry={(p) => navigateTo('inquiry', p)}
          />
        )}

        {currentPage === 'lead-time' && (
          <LeadTimeGuidePage
            onNavigateInquiry={(p) => navigateTo('inquiry', p)}
          />
        )}

        {currentPage === 'sitemap' && (
          <SitemapPage
            onNavigateHome={() => navigateTo('home')}
            onNavigateCategory={(cat) => navigateTo('sports-hub', cat)}
            onNavigateProduct={(prod) => navigateTo('product-detail', prod)}
          />
        )}
      </Suspense>

      {currentPage === 'home' && (
        <main className="flex-1">
          <Hero onExplore={() => navigateTo('sports-hub', 'BASEBALL')} />
          <Ticker />
          <ProductShowcase 
            onSeeAll={(sport) => navigateTo('sports-hub', sport || 'BASEBALL')} 
            onSelectCategory={(sport) => navigateTo('sports-hub', sport)}
            onSelectProduct={(p) => navigateTo('product-detail', p)}
          />
          <ProSpecsSection onExplore={(category) => navigateTo('sports-hub', category || 'BASEBALL')} />
          <MyTraining />
          <GoalkeeperGlovesSection onExplore={() => navigateTo('sports-hub', 'SOCCER')} />
          <ClothingSection onExplore={(productTitle) => navigateTo('inquiry', productTitle)} />
          <SizeChartSection onNavigateInquiry={(productTitle) => navigateTo('inquiry', productTitle)} />
          <EverythingSection />
          <TextSlider />
          <SustainabilitySection />
          <FootballHistorySlider />
          <HomePricingQuoteSection onSelectSport={(sport) => navigateTo('sports-hub', sport)} />
          <BlogSection />
          <FAQSection />
        </main>
      )}

      {currentPage !== 'builder' && <Footer onNavigate={navigateTo} />}
      {currentPage !== 'builder' && <CookieConsent />}
      {currentPage !== 'builder' && <FreeShippingBadge onNavigateInquiry={(item) => navigateTo('inquiry', item)} />}
      {currentPage !== 'builder' && <LiveChatWidget onNavigateInquiry={(item) => navigateTo('inquiry', item)} />}

      <CartDrawer
        onNavigateInquiry={(productTitle) => navigateTo('inquiry', productTitle)}
        onContinueShopping={() => navigateTo('sports-hub')}
      />
    </div>
  );
}

export default function App() {
  return (
    <CMSProvider>
      <CartProvider>
        <MainApp />
      </CartProvider>
    </CMSProvider>
  );
}
