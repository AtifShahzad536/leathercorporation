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

// Conversational, Spam-Safe, Plain-Text First Outreach Templates (Zero links, zero hype words, natural 1-on-1 tone)
const wrapShortEmail = (bodyParagraphs) => `<p>{{greeting}}</p>
${bodyParagraphs.map(p => `<p>${p}</p>`).join('\n')}
<p>Best,<br>Atif Shahzad<br>Hamlo Sportswear</p>`;

const buildPersonalGreeting = (entry = {}, isCoachSport = false) => {
  const rawName = (entry.name || '').trim();
  if (rawName && !/^(team\s*director|coach|director|admin|info|contact)$/i.test(rawName)) {
    const firstName = rawName.split(/\s+/)[0];
    return isCoachSport ? `Hi Coach ${firstName},` : `Hi ${firstName},`;
  }
  const company = (entry.company || '').trim();
  if (company) {
    return `Hi ${company} team,`;
  }
  return 'Hi there,';
};

const htmlToPlainText = (html = '') => {
  return html
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&rsquo;/g, "'")
    .replace(/&ndash;/g, '-')
    .replace(/&mdash;/g, '-')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

const DEFAULT_TEMPLATES = [
  {
    name: 'Template 1: Direct Custom Sportswear Manufacturer',
    sportCategory: 'general',
    subject: 'Quick question about {{company}} uniforms',
    htmlBody: wrapShortEmail([
      'I hope your season prep is going smoothly. I oversee custom team apparel manufacturing and wanted to see if {{company}} already has a supplier lined up for upcoming uniforms or warmups.',
      'We produce custom sublimated team gear directly in our workshop starting at 12 pieces with 2 to 3 week delivery, so programs avoid long lead times and large minimums.',
      'Happy to put together a sample design or pricing sheet for {{company}} if it would be useful.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 2: Factory-Direct Custom Baseball Uniforms',
    sportCategory: 'baseball',
    subject: '{{company}} baseball uniforms for the upcoming season',
    htmlBody: wrapShortEmail([
      'I hope everything is going well with {{company}}. I run custom baseball apparel manufacturing and wanted to check if you are still finalizing jerseys or pants for the upcoming season.',
      'We sew and sublimate full-button jerseys, double-knee knickers, and cage jackets directly in-house starting at 12 pieces with a 2 to 3 week turnaround.',
      'Let me know if you would like to look at sample mockups or a quick quote for your roster.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 3: Custom Basketball Uniforms & Reversible Kits',
    sportCategory: 'basketball',
    subject: 'Custom basketball uniforms for {{company}}',
    htmlBody: wrapShortEmail([
      'I hope things are going well at {{company}}. I manage custom basketball uniform manufacturing and wanted to reach out ahead of your next roster order.',
      'We make breathable micro-mesh game kits and reversible practice pinnies directly in our production workshop starting at 12 pieces with 2 to 3 week delivery.',
      'If you ever want to compare samples or pricing for {{company}}, just reply here.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 4: Custom Soccer Kits & Training Tracksuits',
    sportCategory: 'soccer',
    subject: 'Upcoming season kits for {{company}}',
    htmlBody: wrapShortEmail([
      'I hope the season prep is going well. I work with custom soccer apparel production and wanted to check if {{company}} already has a supplier set for upcoming match kits or warmups.',
      'We make sublimated soccer jerseys, goalkeeper kits, and training tracksuits directly in our workshop starting at 12 pieces with 2 to 3 week delivery.',
      'Happy to share a couple sample designs or pricing for {{company}} if helpful.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 5: Custom Lacrosse Uniforms & Reversible Pinnies',
    sportCategory: 'lacrosse',
    subject: '{{company}} lacrosse uniforms & pinnies',
    htmlBody: wrapShortEmail([
      'I hope your planning for the next lacrosse season is going well. I handle custom lacrosse apparel manufacturing and wanted to connect with {{company}}.',
      'We produce heavyweight tear-resistant mesh uniforms and reversible tournament pinnies directly in-house starting at 12 pieces with a 2 to 3 week turnaround.',
      'Let me know if you would like to review fabric specs or sample pricing for your squads.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 6: Custom Wrestling Singlets & Compression Gear',
    sportCategory: 'wrestling',
    subject: 'Custom wrestling singlets for {{company}}',
    htmlBody: wrapShortEmail([
      'I hope training is going strong for {{company}}. I oversee custom wrestling apparel manufacturing and wanted to check if you need singlets or warmups this season.',
      'We craft 4-way stretch NFHS-compliant singlets with silicone leg grippers directly in our workshop starting at 12 pieces with 2 to 3 week delivery.',
      'Would you like me to send over sample singlet designs or sizing details for {{company}}?'
    ]),
    isActive: true,
  },
  {
    name: 'Template 7: Factory Direct Team Uniform Packages',
    sportCategory: 'general',
    subject: '{{company}} team apparel for next season',
    htmlBody: wrapShortEmail([
      'I hope you are having a good week. I work directly in custom team uniform manufacturing and wanted to introduce myself to {{company}}.',
      'We handle full-dye jerseys, shorts, and warmups directly in-house starting around 12 pieces per style with 2 to 3 week delivery across the US.',
      'Happy to send a few sample mockups or a quick quote whenever you next review team gear.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 8: Low Minimum Orders (MOQ: 12 Pieces)',
    sportCategory: 'general',
    subject: 'Small-batch custom uniforms (12+ pcs) for {{company}}',
    htmlBody: wrapShortEmail([
      'I hope things are going well with {{company}}. Many coaches tell us it is tough finding suppliers who handle smaller roster orders without steep fees.',
      'We manufacture custom team uniforms directly in our workshop with orders starting at just 12 pieces and 2 to 3 week delivery, including player names and numbers.',
      'Let me know if it would help to keep our pricing sheet on file for upcoming teams.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 9: Fast 2-3 Week USA Delivery Guarantee',
    sportCategory: 'general',
    subject: 'Quick question on {{company}} uniform timeline',
    htmlBody: wrapShortEmail([
      'I hope your season schedule is coming together nicely. Waiting 8 to 10 weeks for custom gear can put programs in a tight spot right before opening day.',
      'We manufacture custom uniforms directly in our workshop and ship air-express to the US in 2 to 3 weeks total, starting at 12 pieces per style.',
      'Let me know if {{company}} has any upcoming deadlines you want a quick quote for.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 10: Club & League Wholesale Manufacturer Partnership',
    sportCategory: 'general',
    subject: 'Apparel question for {{company}}',
    htmlBody: wrapShortEmail([
      'I hope your club planning is going well. I manage custom teamwear manufacturing and wanted to see how {{company}} currently sources uniforms across your squads.',
      'Working directly with our workshop gives clubs consistent color matching, 12-piece minimums, and predictable 2 to 3 week delivery.',
      'Open to seeing a couple sample designs or pricing for {{company}}?'
    ]),
    isActive: true,
  },
  {
    name: 'Template 11: Custom Softball & Fastpitch Uniforms',
    sportCategory: 'softball',
    subject: '{{company}} softball uniforms for upcoming season',
    htmlBody: wrapShortEmail([
      'I hope everything is going well with {{company}}. I handle custom fastpitch apparel manufacturing and wanted to check if you are still ordering jerseys or pants for the upcoming schedule.',
      'We produce sublimated softball jerseys, racerbacks, and reinforced double-knee pants directly in-house starting at 12 pieces with 2 to 3 week delivery.',
      'Happy to send a sample mockup in {{company}} colors if you would like to take a look.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 12: Custom American Football & Flag Football Uniforms',
    sportCategory: 'football',
    subject: 'Custom football uniforms for {{company}}',
    htmlBody: wrapShortEmail([
      'I hope offseason prep is going well for {{company}}. I run custom football uniform production and wanted to reach out before you finalize gear for next season.',
      'We manufacture both padded tackle uniforms and lightweight 7v7 flag kits directly in our workshop starting at 12 pieces with 2 to 3 week delivery.',
      'Let me know if you want to review a couple mockup ideas or pricing for your squads.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 13: Custom Volleyball Jerseys & Teamwear',
    sportCategory: 'volleyball',
    subject: '{{company}} volleyball jerseys',
    htmlBody: wrapShortEmail([
      'I hope the club season is going well at {{company}}. I oversee custom volleyball uniform production and wanted to introduce myself.',
      'We make 4-way stretch sublimated jerseys, libero tops, and warmups directly in our workshop starting at 12 pieces with 2 to 3 week US delivery.',
      'Happy to share sample pricing or a design mockup if you are still planning kits.'
    ]),
    isActive: true,
  },
  {
    name: 'Template 14: Custom Ice Hockey Jerseys & Socks',
    sportCategory: 'hockey',
    subject: 'Custom hockey jerseys for {{company}}',
    htmlBody: wrapShortEmail([
      'I hope the ice schedule is going smoothly for {{company}}. I manage custom hockey jersey manufacturing and wanted to reach out for your upcoming team orders.',
      'We produce heavyweight reinforced hockey jerseys and matching socks directly in-house starting at 12 pieces with 2 to 3 week turnaround.',
      'Let me know if you would like to see sample specs or pricing for your association.'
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

      const isCoachSport = ['baseball', 'softball', 'football', 'wrestling'].includes(detectedSport);
      const greeting = buildPersonalGreeting(entry, isCoachSport);
      const companyDisplay = (entry.company || '').trim() || 'your program';
      const firstNameDisplay = (entry.name || '').trim().split(/\s+/)[0] || 'there';

      const renderedHtml = template.htmlBody
        .replace(/{{greeting}}/gi, greeting)
        .replace(/{{name}}/gi, firstNameDisplay)
        .replace(/{{email}}/gi, entry.email)
        .replace(/{{company}}/gi, companyDisplay);

      const plainText = htmlToPlainText(renderedHtml);

      const subject = template.subject
        .replace(/{{name}}/gi, firstNameDisplay)
        .replace(/{{company}}/gi, companyDisplay);

      try {
        await transporter.sendMail({
          from: senderConfig.from,
          replyTo: senderConfig.replyTo,
          to: entry.email,
          subject,
          text: plainText,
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
  buildPersonalGreeting,
  htmlToPlainText,
  getLiveExecutionState,
  clearLiveExecutionLogs,
  addLiveLog,
  BATCH_SIZE, 
  HOSTINGER_QUOTA, 
  GMAIL_QUOTA, 
  TOTAL_DAILY_BATCH, 
  DEFAULT_TEMPLATES 
};
