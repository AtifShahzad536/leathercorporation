const cron = require('node-cron');
const EmailList = require('../models/EmailList');
const EmailTemplate = require('../models/EmailTemplate');
const EmailLog = require('../models/EmailLog');
const { getDynamicTransporter, SENDER_ACCOUNTS } = require('../config/email');

// Dual Channel Quotas: 12 from Hostinger + 12 from Gmail = 24 Leads / Day
const HOSTINGER_QUOTA = parseInt(process.env.HOSTINGER_BATCH_SIZE || '12', 10);
const GMAIL_QUOTA = parseInt(process.env.GMAIL_BATCH_SIZE || '12', 10);
const TOTAL_DAILY_BATCH = HOSTINGER_QUOTA + GMAIL_QUOTA; // 24
const BATCH_SIZE = TOTAL_DAILY_BATCH;

// 10 Clean, High-Deliverability, URL-Free Direct Manufacturer B2B Templates
const DEFAULT_TEMPLATES = [
  {
    name: 'Template 1: Direct Custom Sportswear Manufacturer',
    subject: 'Direct Custom Sportswear Manufacturer for {{company}} — Factory Direct',
    htmlBody: `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1e293b; max-width: 600px;">
  <p style="margin-top: 0;">Hi <strong>{{name}}</strong>,</p>
  <p>
    I am reaching out directly from <strong>HAMLO SPORTS</strong>. We are a direct custom sportswear and team uniform manufacturer based in Sialkot, Pakistan.
  </p>
  <p>
    We manufacture pro-grade, 100% dye-sublimated jerseys, team uniforms, hoodies, and training gear directly for athletic programs like <strong>{{company}}</strong> — cutting out middleman and broker markups.
  </p>
  <p style="margin-bottom: 6px;"><strong>What we offer athletic programs:</strong></p>
  <ul style="margin-top: 4px; padding-left: 20px; color: #334155;">
    <li>Direct factory wholesale pricing (cut out broker commissions)</li>
    <li>Low Minimum Order Quantity (MOQ: 12 pieces per style)</li>
    <li>Free 3D digital mockup with your team colors, logos, and roster</li>
    <li>Guaranteed 2 to 3 weeks express delivery to your USA facility</li>
  </ul>
  <p>
    Would you be open to reviewing a free 3D digital mockup and price list for {{company}}'s upcoming season? Simply reply to this email with your team details or uniform concept.
  </p>
  <p style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; color: #475569; font-size: 14px; line-height: 1.5;">
    Best regards,<br>
    <strong style="color: #0f172a;">Atif Shahzad</strong> | Export Director<br>
    <strong>HAMLO SPORTS</strong> — Factory Direct Sportswear Manufacturer<br>
    Sialkot, Pakistan<br>
    Direct WhatsApp: +92 310 5464116<br>
    Email: sale@hamlosportswear.site
  </p>
</div>
    `,
    isActive: true,
  },
  {
    name: 'Template 2: Factory-Direct Custom Baseball Uniforms',
    subject: 'Factory-Direct Custom Baseball Uniforms for {{company}}',
    htmlBody: `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1e293b; max-width: 600px;">
  <p style="margin-top: 0;">Hello Coach <strong>{{name}}</strong>,</p>
  <p>
    I am contacting you from <strong>HAMLO SPORTS</strong>. We are a direct manufacturer of custom sublimated baseball and softball team uniforms based in Sialkot, Pakistan.
  </p>
  <p>
    We manufacture pro-spec baseball jerseys (full-button and two-button), double-knee knicker pants, cage jackets, and dugouts directly in our factory for teams like <strong>{{company}}</strong>.
  </p>
  <p style="margin-bottom: 6px;"><strong>Why baseball programs work directly with our factory:</strong></p>
  <ul style="margin-top: 4px; padding-left: 20px; color: #334155;">
    <li>Factory-direct pricing with zero middleman markups</li>
    <li>Low 12-piece minimum order quantity (MOQ)</li>
    <li>Pro-grade 14oz warp-knit & breathable moisture-wicking fabrics</li>
    <li>Free digital 3D mockup created with your exact team colors and crest</li>
  </ul>
  <p>
    If you have an upcoming season or tournament roster to outfit, reply to this email and I will prepare a free 3D mockup and factory direct price quote for {{company}}.
  </p>
  <p style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; color: #475569; font-size: 14px; line-height: 1.5;">
    Best regards,<br>
    <strong style="color: #0f172a;">Atif Shahzad</strong> | Export Director<br>
    <strong>HAMLO SPORTS</strong> — Factory Direct Sportswear Manufacturer<br>
    Sialkot, Pakistan<br>
    Direct WhatsApp: +92 310 5464116<br>
    Email: sale@hamlosportswear.site
  </p>
</div>
    `,
    isActive: true,
  },
  {
    name: 'Template 3: Custom Basketball Uniforms & Reversible Kits',
    subject: 'Direct Manufacturer: Custom Basketball Uniforms for {{company}}',
    htmlBody: `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1e293b; max-width: 600px;">
  <p style="margin-top: 0;">Hi <strong>{{name}}</strong>,</p>
  <p>
    I am writing to you from <strong>HAMLO SPORTS</strong>. We are a direct athletic apparel manufacturer specializing in custom sublimated basketball uniforms, shooting shirts, and reversible practice kits.
  </p>
  <p>
    Because you work directly with our manufacturing facility, <strong>{{company}}</strong> gets direct factory pricing with no distributor margins:
  </p>
  <ul style="margin-top: 4px; padding-left: 20px; color: #334155;">
    <li>Lightweight, high-breathability micro-mesh & interlock poly fabrics</li>
    <li>1-layer reversible sublimated practice pinnies & game shorts</li>
    <li>Low minimum orders: only 12 pieces per style</li>
    <li>2 to 3 weeks fast turnaround delivered directly to your USA facility</li>
  </ul>
  <p>
    Would you like to see a free 3D design mockup with {{company}}'s logos and colors? Simply reply to this email and we will create one for you today.
  </p>
  <p style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; color: #475569; font-size: 14px; line-height: 1.5;">
    Best regards,<br>
    <strong style="color: #0f172a;">Atif Shahzad</strong> | Export Director<br>
    <strong>HAMLO SPORTS</strong> — Factory Direct Sportswear Manufacturer<br>
    Sialkot, Pakistan<br>
    Direct WhatsApp: +92 310 5464116<br>
    Email: sale@hamlosportswear.site
  </p>
</div>
    `,
    isActive: true,
  },
  {
    name: 'Template 4: Custom Soccer Kits & Training Tracksuits',
    subject: 'Custom Soccer Team Kits & Training Wear for {{company}} — Factory Direct',
    htmlBody: `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1e293b; max-width: 600px;">
  <p style="margin-top: 0;">Hello <strong>{{name}}</strong>,</p>
  <p>
    I hope you are doing well. I am reaching out from <strong>HAMLO SPORTS</strong>. We are a direct sportswear manufacturer producing custom soccer match kits, goalkeeper sets, and poly-fleece training tracksuits.
  </p>
  <p>
    We partner directly with clubs, academies, and schools to supply high-performance sublimated soccer gear:
  </p>
  <ul style="margin-top: 4px; padding-left: 20px; color: #334155;">
    <li>Factory-direct wholesale pricing (no dealer markup)</li>
    <li>Custom dye-sublimation with unlimited colors, player names, and numbers included</li>
    <li>Low MOQ: starting from just 12 pieces per style</li>
    <li>Fast 2 to 3 week turnaround delivered to the USA</li>
  </ul>
  <p>
    Can I put together a free 3D design concept and factory price list for {{company}}? Just reply with your team colors or crest.
  </p>
  <p style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; color: #475569; font-size: 14px; line-height: 1.5;">
    Best regards,<br>
    <strong style="color: #0f172a;">Atif Shahzad</strong> | Export Director<br>
    <strong>HAMLO SPORTS</strong> — Factory Direct Sportswear Manufacturer<br>
    Sialkot, Pakistan<br>
    Direct WhatsApp: +92 310 5464116<br>
    Email: sale@hamlosportswear.site
  </p>
</div>
    `,
    isActive: true,
  },
  {
    name: 'Template 5: Custom Lacrosse Uniforms & Reversible Pinnies',
    subject: 'Factory Direct Custom Lacrosse Uniforms & Pinnies — {{company}}',
    htmlBody: `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1e293b; max-width: 600px;">
  <p style="margin-top: 0;">Hello <strong>{{name}}</strong>,</p>
  <p>
    I am contacting you from <strong>HAMLO SPORTS</strong>. We are a direct manufacturer of heavy-duty, tear-resistant lacrosse game uniforms and reversible tournament pinnies based in Sialkot, Pakistan.
  </p>
  <p>
    We manufacture reinforced lacrosse teamwear directly in our facility for clubs and schools like <strong>{{company}}</strong>:
  </p>
  <ul style="margin-top: 4px; padding-left: 20px; color: #334155;">
    <li>Heavyweight 220 GSM tear-resistant mesh & dazzle poly</li>
    <li>Zero bleed-through reversible game & practice pinnies</li>
    <li>Direct factory pricing with low 12-piece minimum order quantity</li>
    <li>Free 3D design mockup tailored to your school or club identity</li>
  </ul>
  <p>
    If you are planning team gear for the upcoming season, reply to this email and I will send over our lacrosse catalog and a complimentary 3D mockup.
  </p>
  <p style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; color: #475569; font-size: 14px; line-height: 1.5;">
    Best regards,<br>
    <strong style="color: #0f172a;">Atif Shahzad</strong> | Export Director<br>
    <strong>HAMLO SPORTS</strong> — Factory Direct Sportswear Manufacturer<br>
    Sialkot, Pakistan<br>
    Direct WhatsApp: +92 310 5464116<br>
    Email: sale@hamlosportswear.site
  </p>
</div>
    `,
    isActive: true,
  },
  {
    name: 'Template 6: Custom Wrestling Singlets & Compression Gear',
    subject: 'Pro-Grade Wrestling Singlets & Compression Gear for {{company}}',
    htmlBody: `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1e293b; max-width: 600px;">
  <p style="margin-top: 0;">Hi Coach <strong>{{name}}</strong>,</p>
  <p>
    I am reaching out from <strong>HAMLO SPORTS</strong>. We are a direct manufacturer of NFHS-compliant custom sublimated wrestling singlets, fight shorts, and compression warmups.
  </p>
  <p>
    We craft competition-ready wrestling gear directly at our manufacturing facility:
  </p>
  <ul style="margin-top: 4px; padding-left: 20px; color: #334155;">
    <li>250–280 GSM poly-spandex with 4-way elastic recovery</li>
    <li>Flatlock anti-chafe heavy seaming & silicone leg grippers</li>
    <li>Low minimum orders (MOQ: 12 pieces) with factory direct pricing</li>
    <li>2 to 3 weeks express delivery to your USA facility</li>
  </ul>
  <p>
    Would you like a free 3D mockup featuring {{company}}'s colors and mascot? Just reply to this email and our design desk will take care of it.
  </p>
  <p style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; color: #475569; font-size: 14px; line-height: 1.5;">
    Best regards,<br>
    <strong style="color: #0f172a;">Atif Shahzad</strong> | Export Director<br>
    <strong>HAMLO SPORTS</strong> — Factory Direct Sportswear Manufacturer<br>
    Sialkot, Pakistan<br>
    Direct WhatsApp: +92 310 5464116<br>
    Email: sale@hamlosportswear.site
  </p>
</div>
    `,
    isActive: true,
  },
  {
    name: 'Template 7: Factory Direct Team Uniform Packages',
    subject: 'Direct Factory Uniform Packages for {{company}} Athletic Department',
    htmlBody: `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1e293b; max-width: 600px;">
  <p style="margin-top: 0;">Dear Athletic Director <strong>{{name}}</strong>,</p>
  <p>
    I am reaching out from <strong>HAMLO SPORTS</strong>. We are an overseas custom sportswear manufacturer supplying athletic departments, schools, and multi-sport clubs directly from our production facility.
  </p>
  <p>
    Instead of purchasing through expensive brand re-sellers, we allow you to order directly from the manufacturer:
  </p>
  <ul style="margin-top: 4px; padding-left: 20px; color: #334155;">
    <li>Complete squad packages (game jerseys, shorts, warm-up tracksuits, and bags)</li>
    <li>Factory direct pricing with substantial savings for your athletic budget</li>
    <li>Consistent Pantone color matching across all your teams</li>
    <li>Low 12-piece minimum order quantity per design</li>
  </ul>
  <p>
    If {{company}} has any uniform or teamwear requirements coming up, reply to this email and I would be glad to provide a factory quotation and free digital sample mockups.
  </p>
  <p style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; color: #475569; font-size: 14px; line-height: 1.5;">
    Best regards,<br>
    <strong style="color: #0f172a;">Atif Shahzad</strong> | Export Director<br>
    <strong>HAMLO SPORTS</strong> — Factory Direct Sportswear Manufacturer<br>
    Sialkot, Pakistan<br>
    Direct WhatsApp: +92 310 5464116<br>
    Email: sale@hamlosportswear.site
  </p>
</div>
    `,
    isActive: true,
  },
  {
    name: 'Template 8: Low Minimum Orders (MOQ: 12 Pieces)',
    subject: 'Low 12-Piece Minimum Orders: Custom Teamwear for {{company}}',
    htmlBody: `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1e293b; max-width: 600px;">
  <p style="margin-top: 0;">Hi <strong>{{name}}</strong>,</p>
  <p>
    Many athletic gear suppliers enforce high 50 to 100 piece minimums or charge steep penalty fees for small rosters.
  </p>
  <p>
    At <strong>HAMLO SPORTS</strong>, we are a direct sportswear manufacturer, and our policy is simple: our minimum order quantity is <strong>only 12 pieces per style</strong> with full factory direct pricing.
  </p>
  <ul style="margin-top: 4px; padding-left: 20px; color: #334155;">
    <li>Full custom dye-sublimation with player names, numbers, and logos included</li>
    <li>Low MOQ: 12 pieces for easy squad orders and late-roster re-orders</li>
    <li>Direct factory pricing with zero retail markup</li>
    <li>2 to 3 weeks delivered directly to your doorstep in the USA</li>
  </ul>
  <p>
    Would you like to see a free 3D mockup for your team? Simply reply to this email with your team name or colors.
  </p>
  <p style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; color: #475569; font-size: 14px; line-height: 1.5;">
    Best regards,<br>
    <strong style="color: #0f172a;">Atif Shahzad</strong> | Export Director<br>
    <strong>HAMLO SPORTS</strong> — Factory Direct Sportswear Manufacturer<br>
    Sialkot, Pakistan<br>
    Direct WhatsApp: +92 310 5464116<br>
    Email: sale@hamlosportswear.site
  </p>
</div>
    `,
    isActive: true,
  },
  {
    name: 'Template 9: Fast 2-3 Week USA Delivery Guarantee',
    subject: 'Fast 2-3 Week Uniform Production & Delivery for {{company}}',
    htmlBody: `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1e293b; max-width: 600px;">
  <p style="margin-top: 0;">Hello <strong>{{name}}</strong>,</p>
  <p>
    Are you tired of waiting 8 to 10 weeks for team uniforms to be delivered?
  </p>
  <p>
    At <strong>HAMLO SPORTS</strong>, we are a direct custom sportswear manufacturer. We operate digital sublimation print and cut facilities 24/7, enabling us to deliver custom team uniforms to the USA in just 2 to 3 weeks via express air cargo.
  </p>
  <ul style="margin-top: 4px; padding-left: 20px; color: #334155;">
    <li>10 to 14 days manufacturing turnaround</li>
    <li>Express DDP air shipping (delivered directly to your door, all customs handled)</li>
    <li>Low MOQ of only 12 pieces per style</li>
    <li>Free 3D digital mockup before production begins</li>
  </ul>
  <p>
    Reply to this email with your upcoming uniform schedule for {{company}}, and we will ensure your gear arrives on time.
  </p>
  <p style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; color: #475569; font-size: 14px; line-height: 1.5;">
    Best regards,<br>
    <strong style="color: #0f172a;">Atif Shahzad</strong> | Export Director<br>
    <strong>HAMLO SPORTS</strong> — Factory Direct Sportswear Manufacturer<br>
    Sialkot, Pakistan<br>
    Direct WhatsApp: +92 310 5464116<br>
    Email: sale@hamlosportswear.site
  </p>
</div>
    `,
    isActive: true,
  },
  {
    name: 'Template 10: Club & League Wholesale Manufacturer Partnership',
    sportCategory: 'general',
    subject: 'Wholesale Factory Manufacturing Partnership for {{company}}',
    htmlBody: `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1e293b; max-width: 600px;">
  <p style="margin-top: 0;">Hello <strong>{{name}}</strong>,</p>
  <p>
    I am contacting you from <strong>HAMLO SPORTS</strong> regarding a direct manufacturing partnership for {{company}}'s club and athletic programs.
  </p>
  <p>
    As a direct sports apparel factory, we partner with clubs and leagues to provide custom team uniforms, sideline apparel, and merchandise at wholesale manufacturer rates:
  </p>
  <ul style="margin-top: 4px; padding-left: 20px; color: #334155;">
    <li>Direct factory tier pricing (saving your club 30% to 50% vs retail brokers)</li>
    <li>Standardized team branding and exact Pantone color matching</li>
    <li>Low 12-piece minimum order quantity on all initial and fill-in orders</li>
    <li>Dedicated export production manager on WhatsApp for seamless communication</li>
  </ul>
  <p>
    Would you be open to reviewing our wholesale price list and sample mockups? Please reply to this email and I will send them over.
  </p>
  <p style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; color: #475569; font-size: 14px; line-height: 1.5;">
    Best regards,<br>
    <strong style="color: #0f172a;">Atif Shahzad</strong> | Export Director<br>
    <strong>HAMLO SPORTS</strong> — Factory Direct Sportswear Manufacturer<br>
    Sialkot, Pakistan<br>
    Direct WhatsApp: +92 310 5464116<br>
    Email: sale@hamlosportswear.site
  </p>
</div>
    `,
    isActive: true,
  },
  {
    name: 'Template 11: Custom Softball & Fastpitch Uniforms',
    sportCategory: 'softball',
    subject: 'Factory-Direct Custom Softball & Fastpitch Uniforms for {{company}}',
    htmlBody: `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1e293b; max-width: 600px;">
  <p style="margin-top: 0;">Hello Coach <strong>{{name}}</strong>,</p>
  <p>
    I am reaching out from <strong>HAMLO SPORTS</strong>. We are a direct manufacturer of custom sublimated fastpitch softball uniforms, racerback jerseys, and fitted softball pants based in Sialkot, Pakistan.
  </p>
  <p>
    We manufacture durable, tournament-ready softball gear directly in our factory for teams like <strong>{{company}}</strong>:
  </p>
  <ul style="margin-top: 4px; padding-left: 20px; color: #334155;">
    <li>Full-dye sublimated fastpitch jerseys (V-neck, full-button, and sleeveless)</li>
    <li>Reinforced double-knee softball knickers & compression sliding shorts</li>
    <li>Low Minimum Order Quantity (MOQ: 12 pieces per style)</li>
    <li>Free 3D digital mockup and 2 to 3 weeks delivery to the USA</li>
  </ul>
  <p>
    Would you like a complimentary 3D mockup and factory price quote for {{company}}? Simply reply to this email with your team colors or logo.
  </p>
  <p style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; color: #475569; font-size: 14px; line-height: 1.5;">
    Best regards,<br>
    <strong style="color: #0f172a;">Atif Shahzad</strong> | Export Director<br>
    <strong>HAMLO SPORTS</strong> — Factory Direct Sportswear Manufacturer<br>
    Sialkot, Pakistan<br>
    Direct WhatsApp: +92 310 5464116<br>
    Email: sale@hamlosportswear.site
  </p>
</div>
    `,
    isActive: true,
  },
  {
    name: 'Template 12: Custom American Football & Flag Football Uniforms',
    sportCategory: 'football',
    subject: 'Direct Manufacturer: Custom Football & Flag Football Kits for {{company}}',
    htmlBody: `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1e293b; max-width: 600px;">
  <p style="margin-top: 0;">Hello Coach <strong>{{name}}</strong>,</p>
  <p>
    I am contacting you from <strong>HAMLO SPORTS</strong>. We are a direct manufacturer of heavy-duty tackle football and lightweight 7v7 / flag football uniforms based in Sialkot, Pakistan.
  </p>
  <p>
    We supply youth leagues, high schools, and clubs like <strong>{{company}}</strong> directly from our factory floor:
  </p>
  <ul style="margin-top: 4px; padding-left: 20px; color: #334155;">
    <li>Pro-weight stretch cowl & mesh tackle jerseys and integrated pad pants</li>
    <li>Lightweight breathable 7v7 & flag football kits with matching shorts</li>
    <li>Factory direct wholesale pricing with low 12-piece minimum order (MOQ)</li>
    <li>Free 3D mockup and fast 2 to 3 week delivery across the USA</li>
  </ul>
  <p>
    If you are planning uniforms for {{company}}'s upcoming football season, reply to this email and we will prepare a free 3D mockup for your squad.
  </p>
  <p style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; color: #475569; font-size: 14px; line-height: 1.5;">
    Best regards,<br>
    <strong style="color: #0f172a;">Atif Shahzad</strong> | Export Director<br>
    <strong>HAMLO SPORTS</strong> — Factory Direct Sportswear Manufacturer<br>
    Sialkot, Pakistan<br>
    Direct WhatsApp: +92 310 5464116<br>
    Email: sale@hamlosportswear.site
  </p>
</div>
    `,
    isActive: true,
  },
  {
    name: 'Template 13: Custom Volleyball Jerseys & Teamwear',
    sportCategory: 'volleyball',
    subject: 'Factory-Direct Custom Volleyball Uniforms for {{company}}',
    htmlBody: `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1e293b; max-width: 600px;">
  <p style="margin-top: 0;">Hello <strong>{{name}}</strong>,</p>
  <p>
    I am reaching out from <strong>HAMLO SPORTS</strong>. We are a direct sportswear manufacturer producing custom sublimated volleyball jerseys, libero kits, spandex shorts, and warmup pullovers.
  </p>
  <p>
    We manufacture tailored, ultra-comfortable volleyball teamwear directly for clubs like <strong>{{company}}</strong>:
  </p>
  <ul style="margin-top: 4px; padding-left: 20px; color: #334155;">
    <li>4-way stretch moisture-wicking fabric for unrestricted court movement</li>
    <li>Sleeveless, cap-sleeve, and long-sleeve pro cuts + libero jerseys</li>
    <li>Low Minimum Order Quantity (MOQ: 12 pieces) at direct factory rates</li>
    <li>Free 3D digital mockup and 2 to 3 weeks express delivery to the USA</li>
  </ul>
  <p>
    Would you like to see a free 3D design mockup and factory pricing for {{company}}? Just reply to this email with your club colors.
  </p>
  <p style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; color: #475569; font-size: 14px; line-height: 1.5;">
    Best regards,<br>
    <strong style="color: #0f172a;">Atif Shahzad</strong> | Export Director<br>
    <strong>HAMLO SPORTS</strong> — Factory Direct Sportswear Manufacturer<br>
    Sialkot, Pakistan<br>
    Direct WhatsApp: +92 310 5464116<br>
    Email: sale@hamlosportswear.site
  </p>
</div>
    `,
    isActive: true,
  },
  {
    name: 'Template 14: Custom Ice Hockey Jerseys & Socks',
    sportCategory: 'hockey',
    subject: 'Factory-Direct Custom Ice Hockey Jerseys & Socks for {{company}}',
    htmlBody: `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1e293b; max-width: 600px;">
  <p style="margin-top: 0;">Hello <strong>{{name}}</strong>,</p>
  <p>
    I am contacting you from <strong>HAMLO SPORTS</strong>. We are a direct manufacturer of heavy-duty sublimated and tackle-twill ice hockey jerseys, shells, and knit/sublimated socks based in Sialkot, Pakistan.
  </p>
  <p>
    We manufacture reinforced hockey sweaters directly in our factory for associations and clubs like <strong>{{company}}</strong>:
  </p>
  <ul style="margin-top: 4px; padding-left: 20px; color: #334155;">
    <li>Heavyweight air-knit & pro-mesh hockey fabrics with double elbows & shoulders</li>
    <li>Fight straps, lace-up collars, and matching sublimated hockey socks</li>
    <li>Direct factory pricing with low 12-piece minimum order quantity (MOQ)</li>
    <li>Free 3D mockup and fast 2 to 3 week delivery across the USA</li>
  </ul>
  <p>
    If {{company}} needs jerseys or warmups for the upcoming ice season, reply to this email and I will prepare a free 3D mockup and factory quote.
  </p>
  <p style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; color: #475569; font-size: 14px; line-height: 1.5;">
    Best regards,<br>
    <strong style="color: #0f172a;">Atif Shahzad</strong> | Export Director<br>
    <strong>HAMLO SPORTS</strong> — Factory Direct Sportswear Manufacturer<br>
    Sialkot, Pakistan<br>
    Direct WhatsApp: +92 310 5464116<br>
    Email: sale@hamlosportswear.site
  </p>
</div>
    `,
    isActive: true,
  }
];

/**
 * Detects the sport of a lead accurately from explicit sport field, company name, or email domain/handle.
 * Ensures e.g. Wrestling clubs never receive Soccer templates and Soccer clubs never receive Baseball templates.
 */
const detectLeadSport = (entry = {}) => {
  const explicit = (entry.sport || '').toLowerCase().trim();
  const text = `${explicit} ${entry.company || ''} ${entry.name || ''} ${entry.email || ''}`.toLowerCase();

  if (/wrestl|singlet|grappling|mat\s*club/.test(text)) return 'wrestling';
  if (/lacrosse|\blax\b/.test(text)) return 'lacrosse';
  if (/volleyball|\bvbc\b|\bvball\b/.test(text)) return 'volleyball';
  if (/softball|fastpitch/.test(text)) return 'softball';
  if (/baseball|little\s*league|slugger|marucci|dirtbag/.test(text)) return 'baseball';
  if (/basketball|\bhoops\b|\baau\b/.test(text)) return 'basketball';
  if (/hockey|ice\s*club|skating/.test(text)) return 'hockey';

  if (/soccer|futbol|futsal/.test(text)) return 'soccer';
  if (/(flag\s*football|pop\s*warner|gridiron|tackle\s*football|nfl\s*flag)/.test(text)) return 'football';
  if (/football/.test(text)) {
    if (/\bfc\b|footballclub/.test(text) && !/flag|tackle|pop|youth\s*football/.test(text)) {
      return 'soccer';
    }
    return 'football';
  }

  if (/\bfc\b|fc\.|fc@|\bsc\b|sc\.|sc@|sc\.org|sc\.com|sporting|\bsurf\b|\brush\b|united\s*(fc|sc|academy)?/.test(text)) {
    return 'soccer';
  }

  return 'general';
};

/**
 * Resolves the sport category of an EmailTemplate (from stored sportCategory or title/subject).
 */
const getTemplateSport = (tpl = {}) => {
  if (tpl.sportCategory && tpl.sportCategory !== 'general') return tpl.sportCategory.toLowerCase();
  const meta = `${tpl.name || ''} ${tpl.subject || ''}`.toLowerCase();
  if (/wrestl|singlet/.test(meta)) return 'wrestling';
  if (/lacrosse/.test(meta)) return 'lacrosse';
  if (/volleyball/.test(meta)) return 'volleyball';
  if (/softball|fastpitch/.test(meta)) return 'softball';
  if (/baseball/.test(meta)) return 'baseball';
  if (/basketball/.test(meta)) return 'basketball';
  if (/hockey/.test(meta)) return 'hockey';
  if (/soccer/.test(meta)) return 'soccer';
  if (/football/.test(meta)) return 'football';
  return 'general';
};

/**
 * Selects the exact sport-matched template for a lead.
 * - If the lead's sport is identified (e.g. 'wrestling', 'soccer', 'softball'), strictly returns that sport's template (or falls back to 'general' — NEVER another sport!).
 * - If the lead is 'general' (multi-sport / athletic dept), rotates strictly across 'general' templates.
 */
const selectTemplateForLead = (entry, templates, rotationOffset = 0) => {
  const leadSport = detectLeadSport(entry);

  if (leadSport !== 'general') {
    const sportMatches = templates.filter(t => getTemplateSport(t) === leadSport);
    if (sportMatches.length > 0) {
      return {
        template: sportMatches[rotationOffset % sportMatches.length],
        detectedSport: leadSport,
        matchType: 'exact_sport',
      };
    }
    const generalTemplates = templates.filter(t => getTemplateSport(t) === 'general');
    if (generalTemplates.length > 0) {
      return {
        template: generalTemplates[rotationOffset % generalTemplates.length],
        detectedSport: leadSport,
        matchType: 'general_fallback',
      };
    }
  }

  const generalTemplates = templates.filter(t => getTemplateSport(t) === 'general');
  const pool = generalTemplates.length > 0 ? generalTemplates : templates;
  return {
    template: pool[rotationOffset % pool.length],
    detectedSport: leadSport,
    matchType: 'general_rotation',
  };
};

// Helper to ensure all sport-matched templates exist in the database with up-to-date content
const ensureDefaultTemplates = async () => {
  try {
    // 1. Remove old/deprecated $500 templates, legacy templates, or previous formatted versions
    await EmailTemplate.deleteMany({
      $or: [
        { name: { $regex: /500/i } },
        { subject: { $regex: /500/i } },
        { name: { $regex: /zero moq/i } },
        { name: 'Template 1: Free 3D Mockup & Factory Direct Pricing' },
        { name: 'Template 2: Custom Baseball & Softball Uniforms' },
        { name: 'Template 3: Custom Basketball Kits & Shooting Shirts' },
        { name: 'Template 4: Custom Lacrosse Uniforms & Reversible Pinnies' },
        { name: 'Template 5: Custom Wrestling Singlets & Compression Gear' },
        { name: 'Template 6: Custom Soccer Kits & Training Tracksuits' },
        { name: 'Template 7: Factory Direct Bulk Team Uniform Packages' },
        { name: 'Template 9: 2–3 Week Fast Delivery Guarantee (DDP Air to USA)' },
        { name: 'Template 10: Athletic Directors & Club Wholesale Partnership' }
      ]
    });

    // 2. Upsert each clean, URL-free, sport-matched manufacturer template
    for (const t of DEFAULT_TEMPLATES) {
      const sportCat = t.sportCategory || getTemplateSport(t);
      await EmailTemplate.findOneAndUpdate(
        { name: t.name },
        { $set: { subject: t.subject, htmlBody: t.htmlBody, sportCategory: sportCat, isActive: true } },
        { upsert: true, new: true }
      );
    }
  } catch (err) {
    console.warn('[EMAIL CRON] Template sync warning:', err.message);
  }
};

// ── LIVE REAL-TIME EXECUTION CONSOLE BUFFER ──
let liveExecutionState = {
  isRunning: false,
  startTime: null,
  completedTime: null,
  total: 0,
  processed: 0,
  sent: 0,
  failed: 0,
  currentLead: null,
  logs: [
    {
      id: 'init-1',
      time: new Date().toLocaleTimeString('en-US', { hour12: false }),
      message: 'Dual Dispatch Engine standby. Sched: 9:00 AM EST (14:00 UTC) • 12 Hostinger + 12 Gmail = 24 Leads/Day.',
      level: 'info',
    }
  ],
};

const addLiveLog = (message, level = 'info', meta = {}) => {
  const entry = {
    id: Date.now() + '-' + Math.random().toString(36).substr(2, 6),
    time: new Date().toLocaleTimeString('en-US', { hour12: false }),
    message,
    level, // 'info', 'hostinger', 'gmail', 'success', 'warn', 'error'
    ...meta,
  };
  liveExecutionState.logs.push(entry);
  if (liveExecutionState.logs.length > 250) {
    liveExecutionState.logs.shift();
  }
  return entry;
};

const getLiveExecutionState = () => ({ ...liveExecutionState });

const clearLiveExecutionLogs = () => {
  liveExecutionState.logs = [
    {
      id: 'cleared-' + Date.now(),
      time: new Date().toLocaleTimeString('en-US', { hour12: false }),
      message: 'Console logs cleared. Ready for next engine dispatch session.',
      level: 'info',
    }
  ];
  return true;
};

const sendDailyEmails = async (options = {}) => {
  const sessionStart = new Date();
  liveExecutionState.isRunning = true;
  liveExecutionState.startTime = sessionStart.toISOString();
  liveExecutionState.completedTime = null;
  liveExecutionState.processed = 0;
  liveExecutionState.sent = 0;
  liveExecutionState.failed = 0;

  const targetLimit = parseInt(options.limit || process.env.DISPATCH_BATCH_SIZE || '24', 10);

  addLiveLog(`🚀 [DUAL-ENGINE] Initialized automated dispatch run at ${sessionStart.toLocaleTimeString('en-US')}`, 'info');
  addLiveLog(`Dispatch Batch Size: ${targetLimit} leads (${Math.round(targetLimit / 2)} Hostinger + ${Math.round(targetLimit / 2)} Gmail • Parallel Concurrency Mode)`, 'info');

  try {
    // 1. Find the first active list that has pending emails
    addLiveLog('🔍 Scanning MongoDB for active lead batches with pending contacts...', 'info');
    const activeList = await EmailList.findOne({ status: 'active', pendingCount: { $gt: 0 } });

    if (!activeList) {
      addLiveLog('⚠️ No active lead batches with pending leads found! Status: NEEDS LEADS LIST', 'warn');
      liveExecutionState.isRunning = false;
      return { success: false, message: 'All email lists completed or none active. Please upload a new leads list.' };
    }

    addLiveLog(`📁 Active Lead Batch Selected: "${activeList.fileName}" (${activeList.pendingCount} pending leads in list)`, 'info');

    // 2. Ensure active templates exist (at least 10)
    await ensureDefaultTemplates();
    let templates = await EmailTemplate.find({ isActive: true });

    if (templates.length === 0) {
      addLiveLog('❌ No active email templates found in database!', 'error');
      liveExecutionState.isRunning = false;
      return { success: false, message: 'No active email templates found.' };
    }

    addLiveLog(`✨ Active Templates Synced: ${templates.length} alternating pro templates loaded`, 'info');

    // 3. Pick next batch of pending emails (e.g. 12 leads per fast batch to prevent Vercel 504 timeouts)
    const pendingEmails = activeList.emails
      .filter(e => e.status === 'pending')
      .slice(0, targetLimit);

    if (pendingEmails.length === 0) {
      activeList.recalcCounts();
      await activeList.save();
      addLiveLog(`⚠️ List "${activeList.fileName}" has 0 pending emails to send.`, 'warn');
      liveExecutionState.isRunning = false;
      return { success: false, message: `List "${activeList.fileName}" has no pending leads.` };
    }

    liveExecutionState.total = pendingEmails.length;
    addLiveLog(`⚡ Queued ${pendingEmails.length} leads for current dispatch cycle`, 'info');

    // 4. Create Nodemailer transporters from dynamic DB / env settings
    addLiveLog('🔌 Verifying SMTP / OAuth channels...', 'info');
    const { transporter: hostingerTransporter, config: hostingerConfig } = await getDynamicTransporter('hostinger');
    const { transporter: gmailTransporter, config: gmailConfig } = await getDynamicTransporter('gmail');

    const hostingerReady = Boolean(hostingerConfig.pass);
    const gmailReady = Boolean(gmailConfig.pass || gmailConfig.refreshToken);

    if (!hostingerReady && !gmailReady) {
      addLiveLog('❌ Connection Failure: Neither Hostinger nor Gmail is connected!', 'error');
      liveExecutionState.isRunning = false;
      return { success: false, message: 'No email channels connected. Please connect Hostinger or Gmail in Admin Panel.' };
    }

    addLiveLog(`  • Channel 1 [HOSTINGER]: ${hostingerConfig.user} (${hostingerReady ? 'CONNECTED ✓' : 'OFFLINE'})`, hostingerReady ? 'hostinger' : 'warn');
    addLiveLog(`  • Channel 2 [GMAIL]: ${gmailConfig.user} (${gmailReady ? 'CONNECTED ✓' : 'OFFLINE'})`, gmailReady ? 'gmail' : 'warn');

    let hostingerSent = 0;
    let hostingerFailed = 0;
    let gmailSent = 0;
    let gmailFailed = 0;

    // 5. Partition and send emails in parallel chunks of 6 concurrent sends (super fast dual throughput)
    const CHUNK_SIZE = 6;
    const deadline = Date.now() + 12000; // 12 seconds safety window for 24 emails (takes ~3s total)

    for (let offset = 0; offset < pendingEmails.length; offset += CHUNK_SIZE) {
      if (Date.now() >= deadline) {
        addLiveLog(`⏱️ Vercel execution window safeguard triggered. Successfully concluded batch cycle with ${hostingerSent + gmailSent} leads dispatched.`, 'info');
        break;
      }
      const chunk = pendingEmails.slice(offset, offset + CHUNK_SIZE);
      await Promise.all(chunk.map(async (entry, chunkIdx) => {
        const i = offset + chunkIdx;
        liveExecutionState.currentLead = entry.email;

        // Alternate channels when both ready: even index -> Hostinger, odd index -> Gmail
        let channel = 'hostinger';
        if (hostingerReady && gmailReady) {
          if (options.channel) {
            channel = options.channel;
          } else if (targetLimit === 1) {
            const lastLog = await EmailLog.findOne().sort({ createdAt: -1 });
            channel = (lastLog && lastLog.senderChannel === 'hostinger') ? 'gmail' : 'hostinger';
          } else {
            channel = (i % 2 === 0) ? 'hostinger' : 'gmail';
          }
        } else if (hostingerReady && !gmailReady) {
          channel = 'hostinger';
        } else if (!hostingerReady && gmailReady) {
          channel = 'gmail';
        }

        const senderConfig = channel === 'hostinger' ? hostingerConfig : gmailConfig;
        const transporter = channel === 'hostinger' ? hostingerTransporter : gmailTransporter;

        let rotationOffset = i;
        if (targetLimit === 1) {
          const totalLogs = await EmailLog.countDocuments();
          rotationOffset = totalLogs;
        }
        const { template, detectedSport, matchType } = selectTemplateForLead(entry, templates, rotationOffset);

        addLiveLog(`[${i + 1}/${pendingEmails.length}] [${channel.toUpperCase()}] [SPORT: ${detectedSport.toUpperCase()}] Preparing: ${entry.email} (${entry.company || 'Club'}) → "${template.name}"`, channel);

        let effectiveChannel = channel;
        let effectiveSenderConfig = senderConfig;
        let effectiveTransporter = transporter;

        try {
          let html = template.htmlBody
            .replace(/{{name}}/gi, entry.name || 'Team Director')
            .replace(/{{email}}/gi, entry.email)
            .replace(/{{company}}/gi, entry.company || 'Athletic Program');

          let subject = template.subject
            .replace(/{{name}}/gi, entry.name || 'Team Director')
            .replace(/{{company}}/gi, entry.company || 'Athletic Program');

          let delivered = false;
          let lastError = null;

          // Try primary channel
          try {
            await effectiveTransporter.sendMail({
              from: effectiveSenderConfig.from,
              replyTo: effectiveSenderConfig.replyTo,
              to: entry.email,
              subject,
              html,
            });
            delivered = true;
          } catch (primaryErr) {
            lastError = primaryErr;
            // Smart fallback: If Gmail fails (e.g. Gmail API disabled or OAuth expired), auto-route via Hostinger!
            if (effectiveChannel === 'gmail' && hostingerReady) {
              addLiveLog(`  ⚠️ [GMAIL RE-ROUTE] ${primaryErr.message}. Automatically routing via Hostinger for ${entry.email}...`, 'warn');
              try {
                effectiveChannel = 'hostinger';
                effectiveSenderConfig = hostingerConfig;
                effectiveTransporter = hostingerTransporter;
                await effectiveTransporter.sendMail({
                  from: effectiveSenderConfig.from,
                  replyTo: effectiveSenderConfig.replyTo,
                  to: entry.email,
                  subject,
                  html,
                });
                delivered = true;
              } catch (fallbackErr) {
                lastError = fallbackErr;
              }
            }
          }

          if (!delivered) {
            throw lastError || new Error('Delivery failed on all channels');
          }

          // Atomically update in MongoDB
          await EmailList.updateOne(
            { _id: activeList._id, 'emails._id': entry._id },
            {
              $set: {
                'emails.$.status': 'sent',
                'emails.$.sentAt': new Date(),
                'emails.$.templateUsed': template.name,
                'emails.$.senderEmail': effectiveSenderConfig.user,
                'emails.$.senderChannel': effectiveChannel,
              },
              $inc: { sentCount: 1, pendingCount: -1 }
            }
          );

          await EmailLog.create({
            to: entry.email,
            from: effectiveSenderConfig.user,
            senderChannel: effectiveChannel,
            subject,
            templateId: template._id,
            templateName: template.name,
            status: 'sent',
            listId: activeList._id,
          });

          template.sendCount = (template.sendCount || 0) + 1;
          await template.save();

          if (effectiveChannel === 'hostinger') {
            hostingerSent++;
          } else {
            gmailSent++;
          }

          liveExecutionState.processed = liveExecutionState.processed + 1;
          liveExecutionState.sent = hostingerSent + gmailSent;

          addLiveLog(`  ✅ [${effectiveChannel.toUpperCase()}] DELIVERED to ${entry.email} via ${effectiveSenderConfig.user} (250 OK)`, 'success', { lead: entry.email, channel: effectiveChannel });
        } catch (sendError) {
          if (effectiveChannel === 'hostinger') {
            hostingerFailed++;
          } else {
            gmailFailed++;
          }

          await EmailList.updateOne(
            { _id: activeList._id, 'emails._id': entry._id },
            {
              $set: {
                'emails.$.status': 'failed',
                'emails.$.errorMessage': sendError.message,
                'emails.$.senderChannel': effectiveChannel,
                'emails.$.senderEmail': effectiveSenderConfig.user,
              },
              $inc: { failedCount: 1, pendingCount: -1 }
            }
          );

          await EmailLog.create({
            to: entry.email,
            from: effectiveSenderConfig.user,
            senderChannel: effectiveChannel,
            subject: template.subject,
            templateId: template._id,
            templateName: template.name,
            status: 'failed',
            error: sendError.message,
            listId: activeList._id,
          });

          liveExecutionState.processed = liveExecutionState.processed + 1;
          liveExecutionState.failed = hostingerFailed + gmailFailed;

          addLiveLog(`  ❌ [${effectiveChannel.toUpperCase()}] FAILED for ${entry.email}: ${sendError.message}`, 'error', { lead: entry.email, channel: effectiveChannel, error: sendError.message });
        }
      }));
    }

    // 6. Recalculate counts and sync final state
    const syncedList = await EmailList.findById(activeList._id);
    if (syncedList) {
      syncedList.recalcCounts();
      syncedList.markModified('emails');
      await syncedList.save();
    }

    const totalSent = hostingerSent + gmailSent;
    const totalFailed = hostingerFailed + gmailFailed;

    addLiveLog(`🏁 [DUAL-ENGINE] Batch Cycle Complete!`, 'info');
    addLiveLog(`  📊 Summary: ${totalSent} Sent, ${totalFailed} Failed (Hostinger: ${hostingerSent}, Gmail: ${gmailSent})`, totalSent > 0 ? 'success' : 'warn');
    addLiveLog(`  📈 List "${activeList.fileName}" Progress: ${activeList.sentCount}/${activeList.totalEmails} total leads completed`, 'info');

    // 7. Check if list is completed and if any other active list exists
    if (activeList.status === 'completed') {
      const nextActive = await EmailList.findOne({ status: 'active', pendingCount: { $gt: 0 } });
      if (!nextActive) {
        addLiveLog('🚨 ALERT: ALL LEADS IN BATCH COMPLETED! Please upload new leads Excel file.', 'warn');
      }
    }

    liveExecutionState.isRunning = false;
    liveExecutionState.completedTime = new Date().toISOString();
    liveExecutionState.currentLead = null;

    return {
      success: totalSent > 0,
      sent: totalSent,
      failed: totalFailed,
      total: pendingEmails.length,
      hostinger: {
        sent: hostingerSent,
        failed: hostingerFailed,
        quota: HOSTINGER_QUOTA,
        email: hostingerConfig.user,
      },
      gmail: {
        sent: gmailSent,
        failed: gmailFailed,
        quota: GMAIL_QUOTA,
        email: gmailConfig.user,
      },
      listName: activeList.fileName,
      lead: pendingEmails[0]?.email,
      channel: hostingerSent > 0 ? 'hostinger' : (gmailSent > 0 ? 'gmail' : 'unknown'),
      remainingPending: activeList.pendingCount,
      message: `Dual batch processed: ${hostingerSent} sent via Hostinger (${hostingerConfig.user}), ${gmailSent} sent via Gmail (${gmailConfig.user}). Total: ${totalSent} sent, ${totalFailed} failed.`,
    };
  } catch (error) {
    liveExecutionState.isRunning = false;
    addLiveLog(`💥 Fatal Batch Execution Error: ${error.message}`, 'error');
    console.error('[EMAIL CRON] Fatal batch error:', error.message);
    return { success: false, message: error.message };
  }
};

// Schedule: Run every day at USA Morning time (9:00 AM EST / 14:00 UTC) for persistent node environments
const startEmailCron = () => {
  cron.schedule('0 14 * * *', () => {
    sendDailyEmails();
  });
  console.log(`📧 Dual Email Marketing Cron scheduled: Daily at 9:00 AM EST (14:00 UTC) — 12 Hostinger + 12 Gmail = 24 Leads/Day`);
};

module.exports = { 
  startEmailCron, 
  sendDailyEmails, 
  ensureDefaultTemplates, 
  detectLeadSport,
  selectTemplateForLead,
  getLiveExecutionState,
  clearLiveExecutionLogs,
  addLiveLog,
  BATCH_SIZE, 
  HOSTINGER_QUOTA, 
  GMAIL_QUOTA, 
  TOTAL_DAILY_BATCH, 
  DEFAULT_TEMPLATES 
};
