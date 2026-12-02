const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const os = require('os');
const EmailList = require('../models/EmailList');
const EmailTemplate = require('../models/EmailTemplate');
const EmailLog = require('../models/EmailLog');
const parseExcelFile = require('../utils/parseExcel');
const SiteSetting = require('../models/SiteSetting');
const { createTransporter, createTransporterFromConfig, getChannelConfig, SENDER_ACCOUNTS, getActiveChannels, getGmailAccessToken } = require('../config/email');
const { sendDailyEmails, ensureDefaultTemplates, getLiveExecutionState, clearLiveExecutionLogs, addLiveLog } = require('../cron/emailCron');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/email/test-diag - Diagnostic endpoint to test Gmail REST API token on live Vercel
router.get('/test-diag', async (req, res) => {
  const steps = [];
  const t0 = Date.now();
  try {
    steps.push('1. Diagnostic start');
    const gmailConfig = await getChannelConfig('gmail');
    steps.push(`2. Gmail config: authType=${gmailConfig.authType}, hasRefresh=${!!gmailConfig.refreshToken}, hasClientId=${!!gmailConfig.clientId}, hasSecret=${!!gmailConfig.clientSecret}`);
    
    const token = await getGmailAccessToken(gmailConfig.clientId, gmailConfig.clientSecret, gmailConfig.refreshToken);
    steps.push(`3. Gmail token acquired in ${Date.now() - t0}ms: ${token.slice(0, 15)}...`);
    
    res.json({ success: true, durationMs: Date.now() - t0, steps });
  } catch (err) {
    steps.push(`FAILED: ${err.message}`);
    res.status(500).json({ success: false, durationMs: Date.now() - t0, steps, error: err.message });
  }
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (['.xlsx', '.xls', '.csv'].includes(ext)) return cb(null, true);
    cb(new Error('Only Excel (.xlsx, .xls) or CSV files allowed'));
  },
});

// ── EMAIL LISTS ──

// GET /api/email/lists - All lists (returns status & whether new leads are needed)
router.get('/lists', protect, async (req, res) => {
  try {
    const lists = await EmailList.find()
      .select('-emails')
      .sort('-createdAt');
    
    // Check if any active list exists with pending leads
    const hasActivePending = lists.some(l => l.status === 'active' && l.pendingCount > 0);
    
    res.json({
      success: true,
      data: lists,
      needsLeadsList: !hasActivePending,
      alertMessage: !hasActivePending ? '⚠️ All email lead lists completed or none active. Please upload a new leads list.' : null
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/email/lists/:id - Single list with emails
router.get('/lists/:id', protect, async (req, res) => {
  try {
    const list = await EmailList.findById(req.params.id);
    if (!list) return res.status(404).json({ success: false, message: 'List not found' });
    res.json({ success: true, data: list });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/email/lists/upload - Upload Excel or CSV file
router.post('/lists/upload', protect, (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      console.error('[MULTER UPLOAD ERROR]:', err.message);
      return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
    }
    next();
  });
}, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file received by server. Please select a valid Excel (.xlsx, .xls) or CSV file.' });
    }

    const fileData = req.file.buffer || req.file.path;
    const emails = parseExcelFile(fileData);

    if (emails.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No valid email addresses found in file. Ensure the file has an "email", "name", or "company" column header.' 
      });
    }

    const list = await EmailList.create({
      fileName: req.file.originalname,
      totalEmails: emails.length,
      pendingCount: emails.length,
      emails,
    });

    res.status(201).json({
      success: true,
      message: `🎉 Successfully ingested ${emails.length} leads from ${req.file.originalname}!`,
      data: {
        id: list._id,
        fileName: list.fileName,
        totalEmails: list.totalEmails,
        pendingCount: list.pendingCount,
        status: list.status,
      },
    });
  } catch (error) {
    console.error('[UPLOAD ERROR]:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// PATCH /api/email/lists/:id/status - Pause/Resume list
router.patch('/lists/:id/status', protect, async (req, res) => {
  try {
    const list = await EmailList.findById(req.params.id);
    if (!list) return res.status(404).json({ success: false, message: 'Not found' });

    list.status = req.body.status;
    await list.save();

    res.json({ success: true, data: { id: list._id, status: list.status } });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE /api/email/lists/:id - Delete list
router.delete('/lists/:id', protect, async (req, res) => {
  try {
    await EmailList.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'List deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ── EMAIL TEMPLATES ──

// GET /api/email/templates
router.get('/templates', protect, async (req, res) => {
  try {
    await ensureDefaultTemplates();
    const templates = await EmailTemplate.find().sort('-createdAt');
    res.json({ success: true, data: templates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/email/templates/seed-defaults - Force sync/seed all 10 templates
router.post('/templates/seed-defaults', protect, async (req, res) => {
  try {
    await ensureDefaultTemplates();
    const templates = await EmailTemplate.find().sort('-createdAt');
    res.json({
      success: true,
      message: `Successfully synced ${templates.length} distinct marketing templates!`,
      data: templates,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/email/templates
router.post('/templates', protect, async (req, res) => {
  try {
    const template = await EmailTemplate.create(req.body);
    res.status(201).json({ success: true, data: template });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// PUT /api/email/templates/:id
router.put('/templates/:id', protect, async (req, res) => {
  try {
    const template = await EmailTemplate.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });
    res.json({ success: true, data: template });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE /api/email/templates/:id
router.delete('/templates/:id', protect, async (req, res) => {
  try {
    await EmailTemplate.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Template deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ── EMAIL LOGS ──

// GET /api/email/logs
router.get('/logs', protect, async (req, res) => {
  try {
    const { page = 1, limit = 50, status } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const total = await EmailLog.countDocuments(filter);
    const logs = await EmailLog.find(filter)
      .sort('-createdAt')
      .skip(skip)
      .limit(parseInt(limit, 10));

    res.json({
      success: true,
      data: logs,
      pagination: {
        total,
        page: parseInt(page, 10),
        pages: Math.ceil(total / parseInt(limit, 10)),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/email/stats - Email dashboard metrics
router.get('/stats', protect, async (req, res) => {
  try {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const totalSent = await EmailLog.countDocuments({ status: 'sent' });
    const [sentToday, hostingerSentToday, gmailSentToday] = await Promise.all([
      EmailLog.countDocuments({ status: 'sent', createdAt: { $gte: today } }),
      EmailLog.countDocuments({ status: 'sent', senderChannel: 'hostinger', createdAt: { $gte: today } }),
      EmailLog.countDocuments({ status: 'sent', senderChannel: 'gmail', createdAt: { $gte: today } }),
    ]);
    const totalFailed = await EmailLog.countDocuments({ status: 'failed' });

    const hostingerQuota = 12;
    const gmailQuota = 12;
    const dailyQuota = hostingerQuota + gmailQuota;
    const hostingerRemaining = Math.max(0, hostingerQuota - hostingerSentToday);
    const gmailRemaining = Math.max(0, gmailQuota - gmailSentToday);
    const dailyQuotaReached = hostingerRemaining === 0 && gmailRemaining === 0;

    const activeLists = await EmailList.find({ status: 'active' });
    const totalPending = activeLists.reduce((sum, l) => sum + l.pendingCount, 0);
    const needsLeadsList = totalPending === 0;

    // Last 30 days send history
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const dailySends = await EmailLog.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo }, status: 'sent' } },
      { $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      }},
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      data: {
        totalSent,
        sentToday,
        hostingerSentToday,
        gmailSentToday,
        hostingerRemaining,
        gmailRemaining,
        dailyQuotaReached,
        totalFailed,
        totalPending,
        needsLeadsList,
        dailySends,
        dailyQuota,
        hostingerQuota,
        gmailQuota,
        channels: await getActiveChannels(),
        schedule: 'Daily at 9:00 AM EST (USA Morning) • Dual Channels (24 Leads/Day)',
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ── LIVE ENGINE REAL-TIME LOGS CONSOLE ──

// GET /api/email/live-logs - Stream or poll real-time dual engine dispatch console logs
router.get('/live-logs', protect, (req, res) => {
  try {
    const state = getLiveExecutionState();
    res.json({ success: true, data: state });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/email/clear-live-logs - Clear console logs buffer
router.post('/clear-live-logs', protect, (req, res) => {
  try {
    clearLiveExecutionLogs();
    res.json({ success: true, message: 'Live engine console logs cleared.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/email/stats/reset - Reset sent counters and email delivery logs
router.post('/stats/reset', protect, async (req, res) => {
  try {
    await EmailLog.deleteMany({});
    res.json({ success: true, message: 'All sent logs cleared and counters reset to 0.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ── EMAIL CONNECTORS & SETTINGS ──

// GET /api/email/connectors - Retrieve live connection status for Hostinger & Gmail
router.get('/connectors', protect, async (req, res) => {
  try {
    const channels = await getActiveChannels();
    res.json({
      success: true,
      data: channels,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/email/connect-smtp - Verify and save dynamic credentials for Hostinger or Gmail
router.post('/connect-smtp', protect, async (req, res) => {
  try {
    const { channel = 'hostinger', user, pass, host, port, secure, dailyQuota = 12 } = req.body;

    if (!user || !pass) {
      return res.status(400).json({
        success: false,
        message: 'Email address and password/app-password are required.',
      });
    }

    const targetHost = host || (channel === 'hostinger' ? 'smtp.hostinger.com' : 'smtp.gmail.com');
    const targetPort = parseInt(port || (channel === 'hostinger' ? '465' : '587'), 10);
    const targetSecure = secure !== undefined ? Boolean(secure) : (targetPort === 465);

    console.log(`[CONNECT SMTP] 🔌 Verifying credentials for ${channel}: ${user} on ${targetHost}:${targetPort}...`);

    // 1. Live test credentials via Nodemailer
    const testTransporter = createTransporterFromConfig({
      host: targetHost,
      port: targetPort,
      secure: targetSecure,
      user,
      pass,
    });

    try {
      await testTransporter.verify();
      console.log(`[CONNECT SMTP] ✅ Verification SUCCESS for ${channel} (${user})!`);
    } catch (authErr) {
      console.error(`[CONNECT SMTP] ❌ Verification FAILED for ${channel} (${user}):`, authErr.message);
      return res.status(400).json({
        success: false,
        message: `Verification failed: ${authErr.message}. Please check your email and password.`,
      });
    }

    // 2. Persist verified connection in SiteSetting
    const displayName = channel === 'hostinger' ? 'Hostinger Business Mail' : 'Google Workspace / Gmail';
    await SiteSetting.findOneAndUpdate(
      { key: `email_channel_${channel}` },
      {
        key: `email_channel_${channel}`,
        value: {
          key: channel,
          displayName,
          user,
          pass,
          host: targetHost,
          port: targetPort,
          secure: targetSecure,
          dailyQuota: parseInt(dailyQuota, 10),
          connected: true,
          authType: 'smtp',
          lastVerified: new Date().toISOString(),
        },
        description: `Verified dynamic SMTP settings for ${channel}`,
      },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      message: `🎉 Successfully verified and connected ${displayName} (${user})!`,
      data: {
        channel,
        user,
        host: targetHost,
        port: targetPort,
        connected: true,
        lastVerified: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('[CONNECT SMTP] Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/email/disconnect - Disconnect an email channel
router.post('/disconnect', protect, async (req, res) => {
  try {
    const { channel = 'hostinger' } = req.body;
    await SiteSetting.findOneAndUpdate(
      { key: `email_channel_${channel}` },
      {
        key: `email_channel_${channel}`,
        value: {
          connected: false,
          pass: '',
          refreshToken: '',
          disconnectedAt: new Date().toISOString(),
        },
      },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      message: `Successfully disconnected ${channel} channel.`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Helper to retrieve Google OAuth Client ID and Secret (from env or DB SiteSetting)
const getGoogleOAuthCredentials = async () => {
  let clientId = process.env.GOOGLE_CLIENT_ID;
  let clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  let redirectUri = process.env.GOOGLE_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    try {
      const setting = await SiteSetting.findOne({ key: 'google_oauth_credentials' });
      if (setting && setting.value) {
        clientId = clientId || setting.value.clientId;
        clientSecret = clientSecret || setting.value.clientSecret;
        redirectUri = redirectUri || setting.value.redirectUri;
      }
    } catch (e) {}
  }

  return { clientId, clientSecret, redirectUri };
};

const getEffectiveRedirectUri = async (req) => {
  const { redirectUri: customUri } = await getGoogleOAuthCredentials();
  if (customUri) return customUri.trim();

  const host = req.headers['x-forwarded-host'] || req.get('host');
  const protocol = req.protocol === 'https' || req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
  return `${protocol}://${host}/api/email/oauth/google/callback`;
};

// POST /api/email/oauth/google/config - Save Google OAuth Client ID and Secret dynamically
router.post('/oauth/google/config', protect, async (req, res) => {
  try {
    const { clientId, clientSecret } = req.body;
    if (!clientId || !clientSecret) {
      return res.status(400).json({ success: false, message: 'Client ID and Client Secret are required.' });
    }

    await SiteSetting.findOneAndUpdate(
      { key: 'google_oauth_credentials' },
      {
        key: 'google_oauth_credentials',
        value: { clientId: clientId.trim(), clientSecret: clientSecret.trim() },
        description: 'Dynamic Google OAuth Client ID and Secret',
      },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      message: 'Google OAuth Client ID & Secret saved successfully in database!',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/email/oauth/google/url - Generate Google OAuth consent URL for Gmail
router.get('/oauth/google/url', protect, async (req, res) => {
  try {
    const { clientId } = await getGoogleOAuthCredentials();
    if (!clientId) {
      return res.json({
        success: false,
        configured: false,
        message: 'Google Client ID is not configured yet. Please enter Client ID & Secret below or set GOOGLE_CLIENT_ID.',
      });
    }

    const redirectUri = await getEffectiveRedirectUri(req);
    const scopes = encodeURIComponent('https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/userinfo.email');
    const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${scopes}&access_type=offline&prompt=consent`;

    res.json({
      success: true,
      configured: true,
      url,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/email/oauth/google/callback - Google OAuth callback handler
router.get('/oauth/google/callback', async (req, res) => {
  try {
    const { code } = req.query;
    if (!code) {
      return res.status(400).send('OAuth authorization code missing.');
    }

    const { clientId, clientSecret } = await getGoogleOAuthCredentials();
    const redirectUri = await getEffectiveRedirectUri(req);

    // Exchange authorization code for tokens
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenData.refresh_token && !tokenData.access_token) {
      throw new Error(tokenData.error_description || 'Failed to exchange code for tokens with Google.');
    }

    // Fetch user email from Google Profile
    let userEmail = 'hamlosportswear@gmail.com';
    if (tokenData.access_token) {
      try {
        const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });
        const userInfo = await userInfoRes.json();
        if (userInfo.email) userEmail = userInfo.email;
      } catch (e) {}
    }

    // Save OAuth tokens into SiteSetting
    await SiteSetting.findOneAndUpdate(
      { key: 'email_channel_gmail' },
      {
        key: 'email_channel_gmail',
        value: {
          key: 'gmail',
          displayName: 'Google Workspace / Gmail',
          user: userEmail,
          authType: 'oauth2',
          clientId,
          clientSecret,
          refreshToken: tokenData.refresh_token,
          accessToken: tokenData.access_token,
          connected: true,
          dailyQuota: 12,
          lastVerified: new Date().toISOString(),
        },
        description: 'Dynamic Google OAuth2 Connector for Gmail',
      },
      { upsert: true }
    );

    let adminUrl = process.env.ADMIN_URL;
    if (!adminUrl || (adminUrl.includes('localhost') && (process.env.VERCEL || req.headers.host?.includes('vercel.app')))) {
      adminUrl = 'https://leathercorporation-oi7z.vercel.app';
    }
    adminUrl = (adminUrl || 'https://leathercorporation-oi7z.vercel.app').replace(/\/+$/, '');
    res.redirect(`${adminUrl}/?page=leads&oauth=success&channel=gmail`);
  } catch (error) {
    console.error('[GOOGLE OAUTH CALLBACK ERROR]:', error.message);
    let adminUrl = process.env.ADMIN_URL;
    if (!adminUrl || (adminUrl.includes('localhost') && (process.env.VERCEL || req.headers.host?.includes('vercel.app')))) {
      adminUrl = 'https://leathercorporation-oi7z.vercel.app';
    }
    adminUrl = (adminUrl || 'https://leathercorporation-oi7z.vercel.app').replace(/\/+$/, '');
    res.redirect(`${adminUrl}/?page=leads&oauth=error&message=${encodeURIComponent(error.message)}`);
  }
});

// GET / POST /api/email/cron-trigger - Automated cron trigger (Vercel Cron / External Scheduler)
router.all('/cron-trigger', async (req, res) => {
  try {
    const cronSecret = process.env.CRON_SECRET;
    const authHeader = req.headers.authorization;
    const userAgent = req.headers['user-agent'] || '';
    const isVercelCronAgent = userAgent.includes('vercel-cron');

    if (cronSecret) {
      const isAuthorized = 
        authHeader === `Bearer ${cronSecret}` || 
        req.query.secret === cronSecret;

      if (!isAuthorized && !isVercelCronAgent) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized cron trigger. Provide valid CRON_SECRET.',
        });
      }
    }

    console.log(`[CRON TRIGGER] ⏰ Triggered daily dual batch (24 leads) at ${new Date().toISOString()} (Agent: ${userAgent})`);
    const result = await sendDailyEmails();

    res.json({
      success: result.success !== false,
      schedule: '09:00 AM EST (14:00 UTC) • 12 Hostinger + 12 Gmail = 24 Leads/Day',
      timestamp: new Date().toISOString(),
      result,
    });
  } catch (error) {
    console.error('[CRON TRIGGER] Fatal error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/email/send-single - Admin trigger: immediately dispatch the next single lead (alternating channel)
router.post('/send-single', protect, async (req, res) => {
  try {
    const channel = req.body?.channel;
    const result = await sendDailyEmails({ limit: 1, channel });
    res.json({
      success: result.success !== false,
      message: result.message || 'Single lead dispatched successfully',
      data: result,
    });
  } catch (error) {
    console.error('[SEND SINGLE ERROR]:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/email/log - Append a live message to the console buffer
router.post('/log', protect, (req, res) => {
  try {
    const { message, level = 'info', meta = {} } = req.body;
    if (message) {
      addLiveLog(message, level, meta);
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/email/send-batch - Admin trigger: immediately dispatch the next dual pending batch (fast parallel execution)
router.post('/send-batch', protect, async (req, res) => {
  try {
    const limit = parseInt(req.body?.limit || req.query?.limit || '24', 10);
    const result = await sendDailyEmails({ limit });
    res.json({
      success: result.success !== false,
      message: result.message || 'Dual batch dispatched successfully',
      data: result,
    });
  } catch (error) {
    console.error('[SEND BATCH ERROR]:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/email/test-send - Admin trigger: send a test email to verify Hostinger or Gmail SMTP
router.post('/test-send', protect, async (req, res) => {
  try {
    const { to, templateId, customSubject, customBody, channel = 'hostinger' } = req.body;
    if (!to) {
      return res.status(400).json({ success: false, message: 'Recipient email address (to) is required.' });
    }

    const selectedChannel = channel === 'gmail' ? 'gmail' : 'hostinger';
    const senderConfig = await getChannelConfig(selectedChannel);

    if (selectedChannel === 'gmail' && !senderConfig.pass && !senderConfig.refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Gmail account not connected yet. Please connect via Google OAuth or enter App Password in Mail Connectors.',
      });
    }

    let subject = customSubject || `HAMLO SPORTS • ${senderConfig.displayName} Delivery Verification`;
    let html = customBody;

    if (templateId) {
      const tpl = await EmailTemplate.findById(templateId);
      if (tpl) {
        subject = tpl.subject.replace(/{{name}}/gi, 'Valued Partner').replace(/{{company}}/gi, 'Hamlo Athletic');
        html = tpl.htmlBody.replace(/{{name}}/gi, 'Valued Partner').replace(/{{email}}/gi, to).replace(/{{company}}/gi, 'Hamlo Athletic');
      }
    }

    if (!html) {
      html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #1E1B6E; margin-bottom: 8px;">HAMLO SPORTS • Delivery Verification</h2>
          <p style="color: #475569; font-size: 14px; line-height: 1.6;">
            This is a real-time verification email confirming that your <strong>${senderConfig.displayName}</strong> (${senderConfig.user}) is configured and functioning correctly.
          </p>
          <div style="background: #f8fafc; padding: 12px; border-left: 4px solid #F26522; margin: 16px 0; font-size: 12px; font-family: monospace;">
            Channel: ${selectedChannel.toUpperCase()}<br/>
            Sender Account: ${senderConfig.user}<br/>
            Gateway: ${senderConfig.host}:${senderConfig.port}<br/>
            Delivered To: ${to}<br/>
            Timestamp: ${new Date().toISOString()}
          </div>
          <p style="color: #64748b; font-size: 12px;">HAMLO SPORTS • Sialkot, Pakistan • High Performance Custom Teamwear</p>
        </div>
      `;
    }

    const transporter = createTransporterFromConfig(senderConfig);

    await transporter.sendMail({
      from: senderConfig.from,
      replyTo: senderConfig.replyTo,
      to,
      subject,
      html,
    });

    await EmailLog.create({
      to,
      from: senderConfig.user,
      senderChannel: selectedChannel,
      subject,
      templateName: templateId ? 'Template Test' : `${senderConfig.displayName} Test`,
      status: 'sent',
    });

    res.json({
      success: true,
      message: `Test email successfully delivered via ${senderConfig.displayName} (${senderConfig.user}) to ${to}! Check your inbox.`,
    });
  } catch (error) {
    console.error('[Email Test] Send error:', error);
    await EmailLog.create({
      to: req.body.to || 'unknown',
      from: req.body.channel === 'gmail' ? SENDER_ACCOUNTS.gmail.user : SENDER_ACCOUNTS.hostinger.user,
      senderChannel: req.body.channel || 'hostinger',
      subject: 'Test Email (Failed)',
      status: 'failed',
      error: error.message,
    });

    res.status(500).json({
      success: false,
      message: `Delivery failed via ${req.body.channel || 'hostinger'}: ${error.message}.`,
    });
  }
});

module.exports = router;
