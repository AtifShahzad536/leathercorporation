const cron = require('node-cron');
const EmailList = require('../models/EmailList');
const EmailTemplate = require('../models/EmailTemplate');
const EmailLog = require('../models/EmailLog');
const SiteSetting = require('../models/SiteSetting');
const { getDynamicTransporter, SENDER_ACCOUNTS } = require('../config/email');

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Dual Channel Quotas: 12 from Hostinger + 12 from Gmail = 24 Leads / Day
const HOSTINGER_QUOTA = parseInt(process.env.HOSTINGER_BATCH_SIZE || '12', 10);
const GMAIL_QUOTA = parseInt(process.env.GMAIL_BATCH_SIZE || '12', 10);
const TOTAL_DAILY_BATCH = HOSTINGER_QUOTA + GMAIL_QUOTA; // 24
const BATCH_SIZE = TOTAL_DAILY_BATCH;

// Ultra-Short 2-3 Line B2B Cold Outreach Templates (No URLs, Direct Pain-Point + Factory Goal)
const wrapShortEmail = (greeting, bodyParagraphs) => `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 14.5px; line-height: 1.5; color: #1e293b; max-width: 560px;">
  <p style="margin: 0 0 8px 0;">${greeting}</p>
  ${bodyParagraphs.map(p => `<p style="margin: 0 0 8px 0;">${p}</p>`).join('\n  ')}
  <p style="margin: 14px 0 0 0; color: #475569; font-size: 13px; line-height: 1.4;">
    <strong>Atif Shahzad</strong> | HAMLO SPORTS (Direct Manufacturer, Pakistan)<br>
    WhatsApp: +92 310 5464116 | sale@hamlosportswear.site
  </p>
</div>
`;

const DEFAULT_TEMPLATES = [
  {
    name: 'Template 1: Direct Custom Sportswear Manufacturer',
    sportCategory: 'general',
    subject: 'Direct uniform pricing for {{company}}?',
    htmlBody: wrapShortEmail('Hi <strong>{{name}}</strong>,', [
      'Still paying 40% middleman markups or waiting 8+ weeks for custom uniforms? We manufacture custom teamwear directly in our factory — <strong>12-piece MOQ</strong> & <strong>2–3 week USA delivery</strong>.',
      'Want a free 3D mockup and price list for <strong>{{company}}</strong>? Just reply here.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 2: Factory-Direct Custom Baseball Uniforms',
    sportCategory: 'baseball',
    subject: 'Custom Baseball Kits for {{company}} (MOQ 12)',
    htmlBody: wrapShortEmail('Coach <strong>{{name}}</strong>,', [
      'Domestic baseball suppliers overcharge and delay opening-day gear. We manufacture sublimated jerseys, knickers & cage jackets factory-direct — <strong>12-piece MOQ</strong> & <strong>2–3 week USA delivery</strong>.',
      'Can I send a free 3D mockup in <strong>{{company}}</strong>’s colors? Just reply.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 3: Custom Basketball Uniforms & Reversible Kits',
    sportCategory: 'basketball',
    subject: 'Factory-direct Basketball Kits for {{company}}?',
    htmlBody: wrapShortEmail('Hi <strong>{{name}}</strong>,', [
      'Tired of heavy, peeling jerseys and high dealer markups? We manufacture breathable micro-mesh basketball kits & reversible pinnies factory-direct — <strong>12-piece MOQ</strong> & <strong>2–3 week USA delivery</strong>.',
      'Open to a free 3D mockup for <strong>{{company}}</strong>? Reply here.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 4: Custom Soccer Kits & Training Tracksuits',
    sportCategory: 'soccer',
    subject: 'Direct Factory Soccer Kits for {{company}} (MOQ 12)',
    htmlBody: wrapShortEmail('Hello <strong>{{name}}</strong>,', [
      'Middleman markups and 6–8 week wait times drain club budgets. We manufacture custom soccer kits & tracksuits directly in our factory — <strong>12-piece MOQ</strong> & <strong>2–3 week USA delivery</strong>.',
      'Want a free 3D mockup for <strong>{{company}}</strong>? Just reply with your colors.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 5: Custom Lacrosse Uniforms & Reversible Pinnies',
    sportCategory: 'lacrosse',
    subject: 'Tear-resistant Lacrosse Kits for {{company}}',
    htmlBody: wrapShortEmail('Hello <strong>{{name}}</strong>,', [
      'Thin jerseys tear fast and retail brokers charge double. We manufacture 220 GSM tear-resistant lacrosse uniforms & reversible pinnies factory-direct — <strong>12-piece MOQ</strong> & <strong>2–3 week USA delivery</strong>.',
      'Can I send a free 3D mockup for <strong>{{company}}</strong>? Just reply.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 6: Custom Wrestling Singlets & Compression Gear',
    sportCategory: 'wrestling',
    subject: 'NFHS Wrestling Singlets for {{company}} (Direct Factory)',
    htmlBody: wrapShortEmail('Coach <strong>{{name}}</strong>,', [
      'Cheap singlets ride up or fade, while distributors charge double. We manufacture 4-way stretch NFHS singlets with anti-slip grippers factory-direct — <strong>12-piece MOQ</strong> & <strong>2–3 week USA delivery</strong>.',
      'Want a free 3D mockup with <strong>{{company}}</strong>’s logo? Just reply here.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 7: Factory Direct Team Uniform Packages',
    sportCategory: 'general',
    subject: 'Save 30–50% on {{company}} Uniforms (Direct Factory)',
    htmlBody: wrapShortEmail('Hi <strong>{{name}}</strong>,', [
      'Ordering through brokers adds 40%+ in hidden markups. We manufacture custom team uniforms directly in our factory — <strong>12-piece MOQ</strong> & <strong>2–3 week USA delivery</strong>.',
      'Want a quick factory quote and free 3D mockup for <strong>{{company}}</strong>? Just reply.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 8: Low Minimum Orders (MOQ: 12 Pieces)',
    sportCategory: 'general',
    subject: 'Only 12-piece minimum for {{company}} uniforms',
    htmlBody: wrapShortEmail('Hi <strong>{{name}}</strong>,', [
      'Most suppliers force 50–100 piece minimums or charge penalty fees for small rosters. As a direct manufacturer, our minimum is <strong>only 12 pieces</strong> at factory rates with <strong>2–3 week USA delivery</strong>.',
      'Want a free 3D mockup for <strong>{{company}}</strong>? Simply reply.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 9: Fast 2-3 Week USA Delivery Guarantee',
    sportCategory: 'general',
    subject: '{{company}} uniforms delivered in 2–3 weeks?',
    htmlBody: wrapShortEmail('Hello <strong>{{name}}</strong>,', [
      'Waiting 8–10 weeks for uniforms puts teams in a bind before season start. We manufacture and deliver custom uniforms straight to the USA in <strong>2–3 weeks</strong> — starting at <strong>12 pieces</strong>.',
      'Open to a free 3D mockup for <strong>{{company}}</strong>? Hit reply.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 10: Club & League Wholesale Manufacturer Partnership',
    sportCategory: 'general',
    subject: 'Factory partnership for {{company}}?',
    htmlBody: wrapShortEmail('Hello <strong>{{name}}</strong>,', [
      'High vendor markups and late deliveries hurt club budgets. We supply clubs factory-direct with locked-in wholesale pricing, <strong>12-piece MOQ</strong>, and <strong>2–3 week USA delivery</strong>.',
      'Can I send a wholesale price list and free 3D mockup for <strong>{{company}}</strong>? Just reply.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 11: Custom Softball & Fastpitch Uniforms',
    sportCategory: 'softball',
    subject: 'Custom Fastpitch Uniforms for {{company}} (MOQ 12)',
    htmlBody: wrapShortEmail('Coach <strong>{{name}}</strong>,', [
      'Stop overpaying dealers or waiting months for fastpitch gear. We manufacture sublimated softball jerseys & double-knee pants factory-direct — <strong>12-piece MOQ</strong> & <strong>2–3 week USA delivery</strong>.',
      'Want a free 3D mockup in <strong>{{company}}</strong>’s colors? Just reply.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 12: Custom American Football & Flag Football Uniforms',
    sportCategory: 'football',
    subject: 'Custom Football & 7v7 Kits for {{company}} — Direct Factory',
    htmlBody: wrapShortEmail('Coach <strong>{{name}}</strong>,', [
      'Retail football suppliers charge huge markups and miss preseason deadlines. We manufacture tackle & 7v7 flag kits directly in our factory — <strong>12-piece MOQ</strong> & <strong>2–3 week USA delivery</strong>.',
      'Can I make a free 3D mockup for <strong>{{company}}</strong>? Reply with your colors.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 13: Custom Volleyball Jerseys & Teamwear',
    sportCategory: 'volleyball',
    subject: 'Factory-direct Volleyball Kits for {{company}} (MOQ 12)',
    htmlBody: wrapShortEmail('Hello <strong>{{name}}</strong>,', [
      'Stiff fabric and middleman markups shouldn’t hold <strong>{{company}}</strong> back. We manufacture 4-way stretch volleyball jerseys & libero kits factory-direct — <strong>12-piece MOQ</strong> & <strong>2–3 week USA delivery</strong>.',
      'Want a free 3D mockup and factory quote? Just reply here.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 14: Custom Ice Hockey Jerseys & Socks',
    sportCategory: 'hockey',
    subject: 'Custom Hockey Sweaters for {{company}} — Direct Factory',
    htmlBody: wrapShortEmail('Hello <strong>{{name}}</strong>,', [
      'Traditional hockey vendors take 8+ weeks and charge double. We manufacture heavyweight reinforced hockey jerseys & socks directly in our factory — <strong>12-piece MOQ</strong> & <strong>2–3 week USA delivery</strong>.',
      'Want a free 3D mockup for <strong>{{company}}</strong>? Reply here.'
    ]),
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

/**
 * Picks a diverse, mixed-sport batch of pending leads (round-robin across all sports in the queue)
 * so daily sends NEVER hit 12 or 24 clubs of the same sport (e.g. Softball/Baseball) consecutively.
 */
const pickDiversifiedLeads = (pendingPool, count, recentSports = []) => {
  if (!pendingPool || pendingPool.length === 0 || count <= 0) return [];

  const buckets = new Map();
  for (const entry of pendingPool) {
    const sport = detectLeadSport(entry);
    if (!buckets.has(sport)) buckets.set(sport, []);
    buckets.get(sport).push(entry);
  }

  // Order sport buckets so sports NOT sent recently go first, keeping maximum variety
  const allSports = Array.from(buckets.keys());
  const preferredOrder = [
    ...allSports.filter(s => !recentSports.includes(s)),
    ...recentSports.filter((s, idx, arr) => buckets.has(s) && arr.indexOf(s) === idx),
  ];

  const selected = [];
  const cursors = new Map(preferredOrder.map(s => [s, 0]));

  while (selected.length < count) {
    let addedInRound = false;
    for (const sport of preferredOrder) {
      if (selected.length >= count) break;
      const list = buckets.get(sport) || [];
      const idx = cursors.get(sport) || 0;
      if (idx < list.length) {
        selected.push(list[idx]);
        cursors.set(sport, idx + 1);
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
  }

  return selected;
};

const sendDailyEmails = async (options = {}) => {
  const sessionStart = new Date();
  const lockKey = 'email_dispatch_lock';
  const lockOwner = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const lockTtlMs = 90000; // 90 seconds mutex TTL so stale locks auto-expire

  // Acquire distributed MongoDB mutex lock to prevent concurrent cron / browser double-triggers
  try {
    const now = new Date();
    const expiredBefore = new Date(now.getTime() - lockTtlMs);
    await SiteSetting.findOneAndUpdate(
      { key: lockKey },
      { $setOnInsert: { key: lockKey, value: { lockedAt: null, owner: null } } },
      { upsert: true }
    );
    const acquired = await SiteSetting.findOneAndUpdate(
      {
        key: lockKey,
        $or: [
          { 'value.owner': null },
          { 'value.lockedAt': { $lt: expiredBefore } },
          { 'value.lockedAt': null },
        ],
      },
      { $set: { value: { lockedAt: now, owner: lockOwner } } },
      { new: true }
    );
    if (!acquired) {
      addLiveLog('🔒 [LOCKED] Another dispatch session is currently active. Skipping duplicate trigger to prevent over-sending.', 'warn');
      return {
        success: false,
        locked: true,
        message: 'Dispatch already running in another process. Duplicate trigger blocked safely.',
      };
    }
  } catch (lockErr) {
    console.warn('[DISPATCH LOCK WARNING]:', lockErr.message);
  }

  liveExecutionState.isRunning = true;
  liveExecutionState.startTime = sessionStart.toISOString();
  liveExecutionState.completedTime = null;
  liveExecutionState.processed = 0;
  liveExecutionState.sent = 0;
  liveExecutionState.failed = 0;

  const requestedLimit = parseInt(options.limit || process.env.DISPATCH_BATCH_SIZE || String(TOTAL_DAILY_BATCH), 10);

  addLiveLog(`🚀 [DUAL-ENGINE] Initialized dispatch run at ${sessionStart.toLocaleTimeString('en-US')}`, 'info');

  try {
    // 1. Verify transporters first so we know which channels are active
    addLiveLog('🔌 Verifying SMTP / OAuth channels & Daily Quota...', 'info');
    const { transporter: hostingerTransporter, config: hostingerConfig } = await getDynamicTransporter('hostinger');
    const { transporter: gmailTransporter, config: gmailConfig } = await getDynamicTransporter('gmail');

    const hostingerReady = Boolean(hostingerConfig.pass);
    const gmailReady = Boolean(gmailConfig.pass || gmailConfig.refreshToken);

    if (!hostingerReady && !gmailReady) {
      addLiveLog('❌ Connection Failure: Neither Hostinger nor Gmail is connected!', 'error');
      liveExecutionState.isRunning = false;
      return { success: false, message: 'No email channels connected. Please connect Hostinger or Gmail in Admin Panel.' };
    }

    // 2. STRICT DAILY PER-CHANNEL QUOTA CHECK (12 Hostinger + 12 Gmail = 24 Max/Day)
    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);

    const [hostingerSentToday, gmailSentToday] = await Promise.all([
      EmailLog.countDocuments({ status: 'sent', senderChannel: 'hostinger', createdAt: { $gte: todayStart } }),
      EmailLog.countDocuments({ status: 'sent', senderChannel: 'gmail', createdAt: { $gte: todayStart } }),
    ]);

    const hostingerRemaining = hostingerReady ? Math.max(0, HOSTINGER_QUOTA - hostingerSentToday) : 0;
    const gmailRemaining = gmailReady ? Math.max(0, GMAIL_QUOTA - gmailSentToday) : 0;
    const totalRemainingToday = hostingerRemaining + gmailRemaining;

    addLiveLog(
      `🛡️ Daily Quota Status: Hostinger ${hostingerSentToday}/${HOSTINGER_QUOTA} (${hostingerRemaining} left) • Gmail ${gmailSentToday}/${GMAIL_QUOTA} (${gmailRemaining} left)`,
      totalRemainingToday > 0 ? 'info' : 'warn'
    );

    if (totalRemainingToday <= 0) {
      addLiveLog(`🛑 [QUOTA CAP REACHED] Already sent ${hostingerSentToday} Hostinger + ${gmailSentToday} Gmail today. Halting to prevent account block!`, 'warn');
      liveExecutionState.isRunning = false;
      return {
        success: false,
        quotaReached: true,
        hostingerSentToday,
        gmailSentToday,
        message: `Daily safe quota already reached (${hostingerSentToday}/${HOSTINGER_QUOTA} Hostinger + ${gmailSentToday}/${GMAIL_QUOTA} Gmail = ${hostingerSentToday + gmailSentToday} sent today). Resets tomorrow at 00:00 UTC.`,
      };
    }

    // Build exact channel schedule capped strictly to remaining daily quota
    let targetCount = Math.min(requestedLimit, totalRemainingToday);
    const channelSchedule = [];

    if (options.channel === 'hostinger') {
      if (hostingerRemaining <= 0) {
        liveExecutionState.isRunning = false;
        return { success: false, quotaReached: true, message: `Hostinger daily quota reached (${hostingerSentToday}/${HOSTINGER_QUOTA}).` };
      }
      for (let k = 0; k < Math.min(targetCount, hostingerRemaining); k++) channelSchedule.push('hostinger');
    } else if (options.channel === 'gmail') {
      if (gmailRemaining <= 0) {
        liveExecutionState.isRunning = false;
        return { success: false, quotaReached: true, message: `Gmail daily quota reached (${gmailSentToday}/${GMAIL_QUOTA}).` };
      }
      for (let k = 0; k < Math.min(targetCount, gmailRemaining); k++) channelSchedule.push('gmail');
    } else {
      // Interleave Hostinger & Gmail strictly within each channel's remaining quota
      let hLeft = hostingerRemaining;
      let gLeft = gmailRemaining;
      // If limit === 1, pick whichever channel has more remaining quota (or alternate vs last sent)
      let preferHostingerFirst = hLeft >= gLeft;
      if (targetCount === 1 && hLeft > 0 && gLeft > 0) {
        const lastSentLog = await EmailLog.findOne({ status: 'sent' }).sort({ createdAt: -1 });
        if (lastSentLog?.senderChannel === 'hostinger') preferHostingerFirst = false;
      }

      let turn = preferHostingerFirst ? 0 : 1;
      while (channelSchedule.length < targetCount && (hLeft > 0 || gLeft > 0)) {
        if (turn % 2 === 0 && hLeft > 0) {
          channelSchedule.push('hostinger');
          hLeft--;
        } else if (turn % 2 === 1 && gLeft > 0) {
          channelSchedule.push('gmail');
          gLeft--;
        } else if (hLeft > 0) {
          channelSchedule.push('hostinger');
          hLeft--;
        } else if (gLeft > 0) {
          channelSchedule.push('gmail');
          gLeft--;
        }
        turn++;
      }
    }

    targetCount = channelSchedule.length;

    // 3. Find first active list with pending leads
    addLiveLog('🔍 Scanning MongoDB for active lead batches with pending contacts...', 'info');
    const activeList = await EmailList.findOne({ status: 'active', pendingCount: { $gt: 0 } });

    if (!activeList) {
      addLiveLog('⚠️ No active lead batches with pending leads found! Status: NEEDS LEADS LIST', 'warn');
      liveExecutionState.isRunning = false;
      return { success: false, message: 'All email lists completed or none active. Please upload a new leads list.' };
    }

    addLiveLog(`📁 Active Lead Batch Selected: "${activeList.fileName}" (${activeList.pendingCount} pending leads in list)`, 'info');

    // 4. Ensure active sport-matched templates exist
    await ensureDefaultTemplates();
    let templates = await EmailTemplate.find({ isActive: true });

    if (templates.length === 0) {
      addLiveLog('❌ No active email templates found in database!', 'error');
      liveExecutionState.isRunning = false;
      return { success: false, message: 'No active email templates found.' };
    }

    // 5. Look at last 6 sent emails so single-mode & round-robin avoid repeating the same sport consecutively
    const recentLogs = await EmailLog.find({ status: 'sent' }).sort({ createdAt: -1 }).limit(6);
    const recentSports = recentLogs.map(log => {
      const tMeta = log.templateName || '';
      if (/wrestl/i.test(tMeta)) return 'wrestling';
      if (/soccer/i.test(tMeta)) return 'soccer';
      if (/softball|fastpitch/i.test(tMeta)) return 'softball';
      if (/baseball/i.test(tMeta)) return 'baseball';
      if (/basketball/i.test(tMeta)) return 'basketball';
      if (/lacrosse/i.test(tMeta)) return 'lacrosse';
      if (/football/i.test(tMeta)) return 'football';
      if (/volleyball/i.test(tMeta)) return 'volleyball';
      if (/hockey/i.test(tMeta)) return 'hockey';
      return 'general';
    });

    // 6. Pick DIVERSIFIED mixed-sport batch (never all baseball or all softball!)
    const allPending = activeList.emails.filter(e => e.status === 'pending');
    const pendingEmails = pickDiversifiedLeads(allPending, targetCount, recentSports);

    if (pendingEmails.length === 0) {
      activeList.recalcCounts();
      await activeList.save();
      addLiveLog(`⚠️ List "${activeList.fileName}" has 0 pending emails to send.`, 'warn');
      liveExecutionState.isRunning = false;
      return { success: false, message: `List "${activeList.fileName}" has no pending leads.` };
    }

    const sportMixSummary = pendingEmails.reduce((acc, e) => {
      const s = detectLeadSport(e);
      acc[s] = (acc[s] || 0) + 1;
      return acc;
    }, {});

    liveExecutionState.total = pendingEmails.length;
    addLiveLog(`🎯 Mixed Sport Selection (${pendingEmails.length} leads): ${Object.entries(sportMixSummary).map(([k, v]) => `${k}:${v}`).join(' • ')}`, 'info');
    addLiveLog(`  • Channel 1 [HOSTINGER]: ${hostingerConfig.user} (${hostingerReady ? 'CONNECTED ✓' : 'OFFLINE'})`, hostingerReady ? 'hostinger' : 'warn');
    addLiveLog(`  • Channel 2 [GMAIL]: ${gmailConfig.user} (${gmailReady ? 'CONNECTED ✓' : 'OFFLINE'})`, gmailReady ? 'gmail' : 'warn');

    let hostingerSent = 0;
    let hostingerFailed = 0;
    let gmailSent = 0;
    let gmailFailed = 0;

    // 7. Sequential paced dispatch (1 by 1 — NO burst connections & NO Mongoose parallel .save() collisions!)
    const deadline = Date.now() + 50000; // 50s safe ceiling within Vercel 60s maxDuration

    for (let i = 0; i < pendingEmails.length; i++) {
      if (Date.now() >= deadline) {
        addLiveLog(`⏱️ Vercel execution window safeguard triggered at ${i}/${pendingEmails.length}. Concluded cleanly with ${hostingerSent + gmailSent} leads dispatched.`, 'info');
        break;
      }

      const entry = pendingEmails[i];
      const channel = channelSchedule[i];
      liveExecutionState.currentLead = entry.email;

      const senderConfig = channel === 'hostinger' ? hostingerConfig : gmailConfig;
      const transporter = channel === 'hostinger' ? hostingerTransporter : gmailTransporter;

      const rotationOffset = recentLogs.length + i;
      const { template, detectedSport } = selectTemplateForLead(entry, templates, rotationOffset);

      addLiveLog(`[${i + 1}/${pendingEmails.length}] [${channel.toUpperCase()}] [SPORT: ${detectedSport.toUpperCase()}] Preparing: ${entry.email} (${entry.company || 'Club'}) → "${template.name}"`, channel);

      let html = template.htmlBody
        .replace(/{{name}}/gi, entry.name || 'Team Director')
        .replace(/{{email}}/gi, entry.email)
        .replace(/{{company}}/gi, entry.company || 'Athletic Program');

      let subject = template.subject
        .replace(/{{name}}/gi, entry.name || 'Team Director')
        .replace(/{{company}}/gi, entry.company || 'Athletic Program');

      try {
        await transporter.sendMail({
          from: senderConfig.from,
          replyTo: senderConfig.replyTo,
          to: entry.email,
          subject,
          html,
        });

        // Atomically update lead status in MongoDB
        await EmailList.updateOne(
          { _id: activeList._id, 'emails._id': entry._id },
          {
            $set: {
              'emails.$.status': 'sent',
              'emails.$.sentAt': new Date(),
              'emails.$.templateUsed': template.name,
              'emails.$.senderEmail': senderConfig.user,
              'emails.$.senderChannel': channel,
            },
            $inc: { sentCount: 1, pendingCount: -1 }
          }
        );

        await EmailLog.create({
          to: entry.email,
          from: senderConfig.user,
          senderChannel: channel,
          subject,
          templateId: template._id,
          templateName: template.name,
          status: 'sent',
          listId: activeList._id,
        });

        // Atomic non-blocking template counter increment (eliminates Mongoose parallel save errors)
        await EmailTemplate.updateOne({ _id: template._id }, { $inc: { sendCount: 1 } }).catch(() => {});

        if (channel === 'hostinger') {
          hostingerSent++;
        } else {
          gmailSent++;
        }

        liveExecutionState.processed = liveExecutionState.processed + 1;
        liveExecutionState.sent = hostingerSent + gmailSent;

        addLiveLog(`  ✅ [${channel.toUpperCase()}] DELIVERED to ${entry.email} via ${senderConfig.user} (250 OK)`, 'success', { lead: entry.email, channel });
      } catch (sendError) {
        if (channel === 'hostinger') {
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
              'emails.$.senderChannel': channel,
              'emails.$.senderEmail': senderConfig.user,
            },
            $inc: { failedCount: 1, pendingCount: -1 }
          }
        );

        await EmailLog.create({
          to: entry.email,
          from: senderConfig.user,
          senderChannel: channel,
          subject,
          templateId: template._id,
          templateName: template.name,
          status: 'failed',
          error: sendError.message,
          listId: activeList._id,
        });

        liveExecutionState.processed = liveExecutionState.processed + 1;
        liveExecutionState.failed = hostingerFailed + gmailFailed;

        addLiveLog(`  ❌ [${channel.toUpperCase()}] FAILED for ${entry.email}: ${sendError.message}`, 'error', { lead: entry.email, channel, error: sendError.message });
      }

      // Gentle 1.4s pacing between consecutive sends in multi-lead batch mode to avoid burst spam triggers
      if (i < pendingEmails.length - 1 && Date.now() + 2000 < deadline) {
        await sleep(1400);
      }
    }

    // 8. Recalculate counts and sync final state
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
    addLiveLog(`  📈 Today Total: Hostinger ${hostingerSentToday + hostingerSent}/${HOSTINGER_QUOTA} • Gmail ${gmailSentToday + gmailSent}/${GMAIL_QUOTA}`, 'info');

    // 9. Check if list is completed and if any other active list exists
    if (syncedList?.status === 'completed') {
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
        sentToday: hostingerSentToday + hostingerSent,
        email: hostingerConfig.user,
      },
      gmail: {
        sent: gmailSent,
        failed: gmailFailed,
        quota: GMAIL_QUOTA,
        sentToday: gmailSentToday + gmailSent,
        email: gmailConfig.user,
      },
      sportMix: sportMixSummary,
      listName: activeList.fileName,
      lead: pendingEmails[0]?.email,
      channel: hostingerSent > 0 ? 'hostinger' : (gmailSent > 0 ? 'gmail' : 'unknown'),
      remainingPending: syncedList ? syncedList.pendingCount : activeList.pendingCount,
      message: `Dispatched ${totalSent} mixed-sport leads (Hostinger: ${hostingerSent}, Gmail: ${gmailSent}). Today: ${hostingerSentToday + hostingerSent}/${HOSTINGER_QUOTA} Hostinger + ${gmailSentToday + gmailSent}/${GMAIL_QUOTA} Gmail.`,
    };
  } catch (error) {
    liveExecutionState.isRunning = false;
    addLiveLog(`💥 Fatal Batch Execution Error: ${error.message}`, 'error');
    console.error('[EMAIL CRON] Fatal batch error:', error.message);
    return { success: false, message: error.message };
  } finally {
    // Always release distributed lock if owned by this execution
    await SiteSetting.updateOne(
      { key: lockKey, 'value.owner': lockOwner },
      { $set: { value: { lockedAt: null, owner: null } } }
    ).catch(() => {});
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
  pickDiversifiedLeads,
  getLiveExecutionState,
  clearLiveExecutionLogs,
  addLiveLog,
  BATCH_SIZE, 
  HOSTINGER_QUOTA, 
  GMAIL_QUOTA, 
  TOTAL_DAILY_BATCH, 
  DEFAULT_TEMPLATES 
};
