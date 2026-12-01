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
