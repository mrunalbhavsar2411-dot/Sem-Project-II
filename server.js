const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');
const cron = require('node-cron');
const { DateTime } = require('luxon');
const { generateEmailHTML } = require('./EmailTemplate');
require('dotenv').config();

const app = express();
const PORT = 3001;
const CONTRACTS_FILE = path.join(__dirname, 'contracts.json');

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── Hardcoded Admin Credentials ─────────────────────────────────────────────
const ADMIN_USERNAME = 'Mrunal';
const ADMIN_PASSWORD = 'Mrunal123';

// ─── Nodemailer Transporter (configure SMTP here) ────────────────────────────
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER || 'email@gmail.com',
    pass: process.env.SMTP_PASS || 'password',
  },
});

// ─── Helpers ──────────────────────────────────────────────────────────────────
function readContracts() {
  if (!fs.existsSync(CONTRACTS_FILE)) {
    const seed = getSeedContracts();
    fs.writeFileSync(CONTRACTS_FILE, JSON.stringify(seed, null, 2));
    return seed;
  }
  try {
    return JSON.parse(fs.readFileSync(CONTRACTS_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function writeContracts(contracts) {
  fs.writeFileSync(CONTRACTS_FILE, JSON.stringify(contracts, null, 2));
}

function nowIST() {
  return DateTime.now().setZone('Asia/Kolkata');
}

function parseExpiryIST(dateStr) {
  // dateStr is expected as YYYY-MM-DD (date in IST)
  return DateTime.fromISO(dateStr, { zone: 'Asia/Kolkata' }).endOf('day');
}

function daysUntilExpiry(expiryDateStr) {
  const expiry = parseExpiryIST(expiryDateStr);
  const now = nowIST();
  return Math.ceil(expiry.diff(now, 'days').days);
}

function computeStatus(expiryDateStr) {
  const days = daysUntilExpiry(expiryDateStr);
  if (days < 0) return 'Expired';
  if (days <= 7) return 'Critical';
  if (days <= 30) return 'Expiring Soon';
  return 'Active';
}

function getSeedContracts() {
  const now = nowIST();
  return [
    {
      id: '1',
      name: 'Annual Software License — Microsoft 365',
      vendor: 'Microsoft India Pvt. Ltd.',
      vendorEmail: 'procurement@microsoft.com',
      value: '₹12,40,000',
      category: 'Software',
      expiryDate: now.plus({ days: 5 }).toISODate(),
      notified: [],
    },
    {
      id: '2',
      name: 'Cloud Infrastructure Agreement — AWS',
      vendor: 'Amazon Web Services',
      vendorEmail: 'contracts@aws.amazon.com',
      value: '₹48,00,000',
      category: 'Infrastructure',
      expiryDate: now.plus({ days: 28 }).toISODate(),
      notified: [],
    },
    {
      id: '3',
      name: 'Legal Retainer — Corporate Compliance',
      vendor: 'Khaitan & Co.',
      vendorEmail: 'partners@khaitanco.com',
      value: '₹8,50,000',
      category: 'Legal',
      expiryDate: now.plus({ days: 65 }).toISODate(),
      notified: [],
    },
    {
      id: '4',
      name: 'Office Premises Lease Agreement',
      vendor: 'DLF Commercial Developers',
      vendorEmail: 'leasing@dlf.in',
      value: '₹96,00,000',
      category: 'Real Estate',
      expiryDate: now.plus({ days: 180 }).toISODate(),
      notified: [],
    },
    {
      id: '5',
      name: 'Security Services Contract',
      vendor: 'G4S Secure Solutions India',
      vendorEmail: 'contracts@g4s.com',
      value: '₹18,00,000',
      category: 'Services',
      expiryDate: now.minus({ days: 3 }).toISODate(),
      notified: ['30d', '7d', '1d'],
    },
    {
      id: '6',
      name: 'Enterprise CRM Platform — Salesforce',
      vendor: 'Salesforce India',
      vendorEmail: 'renewal@salesforce.com',
      value: '₹22,80,000',
      category: 'Software',
      expiryDate: now.plus({ days: 1 }).toISODate(),
      notified: ['30d', '7d'],
    },
    {
      id: '7',
      name: 'IT Support & Maintenance SLA',
      vendor: 'Wipro Infrastructure Services',
      vendorEmail: 'sla@wipro.com',
      value: '₹14,40,000',
      category: 'IT Services',
      expiryDate: now.plus({ days: 92 }).toISODate(),
      notified: [],
    },
    {
      id: '8',
      name: 'Annual Insurance Policy — Commercial',
      vendor: 'HDFC ERGO General Insurance',
      vendorEmail: 'corporate@hdfcergo.com',
      value: '₹5,20,000',
      category: 'Insurance',
      expiryDate: now.plus({ days: 15 }).toISODate(),
      notified: ['30d'],
    },
  ];
}

// ─── Cron: Daily at 09:00 AM IST ──────────────────────────────────────────────
// node-cron uses server local time for scheduling. To ensure IST, we check the
// IST hour inside the job. The cron expression triggers every minute and the
// handler validates the IST time, OR configure TZ env for the process.
// For reliability, we schedule at 09:00 using a TZ-aware approach.
cron.schedule(
  // '0 9 * * *',
  '50 14 * * *',
  async () => {
    const istNow = nowIST();
    console.log(`[CRON] Daily contract check triggered at ${istNow.toFormat('dd/MM/yyyy HH:mm:ss')} IST`);
    await runDailyCheck();
  },
  {
    timezone: 'Asia/Kolkata',
  }
);

async function runDailyCheck() {
  const contracts = readContracts();
  const updated = [...contracts];
  const results = [];

  for (let i = 0; i < updated.length; i++) {
    const contract = updated[i];
    const days = daysUntilExpiry(contract.expiryDate);
    const checkpoints = [
      { key: '30d', days: 31, label: '30 Days' },
      { key: '7d',  days: 8,  label: '7 Days'  },
      { key: '1d',  days: 2,  label: '1 Day'   },
    ];


    for (const cp of checkpoints) {
      if (days === cp.days && !contract.notified.includes(cp.key)) {
        try {
          await sendExpiryEmail(contract, days-1, cp.label);
          updated[i] = {
            ...contract,
            notified: [...contract.notified, cp.key],
          };
          contract.notified = updated[i].notified;
          results.push({ contract: contract.name, checkpoint: cp.key, status: 'sent' });
          console.log(`[CRON] Email sent: ${contract.name} — ${cp.key}`);
        } catch (err) {
          console.error(`[CRON] Email failed: ${contract.name} — ${cp.key}`, err.message);
          results.push({ contract: contract.name, checkpoint: cp.key, status: 'failed', error: err.message });
        }
      }
    }
  }

  writeContracts(updated);
  return results;
}

async function sendExpiryEmail(contract, daysLeft, intervalLabel) {
  const html = generateEmailHTML(contract, daysLeft, intervalLabel);
  await transporter.sendMail({
    from: `"Contract Intelligence System" <${process.env.SMTP_USER || 'noreply@company.com'}>`,
    to: contract.vendorEmail,
    subject: `CONTRACT NOTICE — ${intervalLabel} to Expiry: ${contract.name}`,
    html,
  });
}

// ─── API Routes ───────────────────────────────────────────────────────────────

// Admin Login
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    return res.json({ success: true, token: 'admin-session-token', username });
  }
  return res.status(401).json({ success: false, message: 'Invalid credentials.' });
});

// Get all contracts with computed status
app.get('/api/contracts', (req, res) => {
  const contracts = readContracts();
  const enriched = contracts.map((c) => ({
    ...c,
    status: computeStatus(c.expiryDate),
    daysUntilExpiry: daysUntilExpiry(c.expiryDate),
    expiryDateIST: parseExpiryIST(c.expiryDate).toFormat('dd MMM yyyy'),
  }));
  res.json(enriched);
});

// Add contract
app.post('/api/contracts', (req, res) => {
  const contracts = readContracts();
  const newContract = {
    id: Date.now().toString(),
    name: req.body.name,
    vendor: req.body.vendor,
    vendorEmail: req.body.vendorEmail,
    value: req.body.value || '',
    category: req.body.category || 'General',
    expiryDate: req.body.expiryDate,
    notified: [],
  };
  contracts.push(newContract);
  writeContracts(contracts);
  res.json({ success: true, contract: { ...newContract, status: computeStatus(newContract.expiryDate), daysUntilExpiry: daysUntilExpiry(newContract.expiryDate) } });
});

// Update contract
app.put('/api/contracts/:id', (req, res) => {
  const contracts = readContracts();
  const idx = contracts.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  contracts[idx] = { ...contracts[idx], ...req.body, id: req.params.id };
  writeContracts(contracts);
  const updated = contracts[idx];
  res.json({ ...updated, status: computeStatus(updated.expiryDate), daysUntilExpiry: daysUntilExpiry(updated.expiryDate) });
});

// Delete contract
app.delete('/api/contracts/:id', (req, res) => {
  const contracts = readContracts();
  const filtered = contracts.filter((c) => c.id !== req.params.id);
  writeContracts(filtered);
  res.json({ success: true });
});

// Analytics
app.get('/api/analytics', (req, res) => {
  const contracts = readContracts();
  const enriched = contracts.map((c) => ({ ...c, days: daysUntilExpiry(c.expiryDate), status: computeStatus(c.expiryDate) }));

  const totalActive = enriched.filter((c) => c.status !== 'Expired').length;
  const expiringIn30 = enriched.filter((c) => c.days >= 0 && c.days <= 30).length;
  const actionRequired = enriched.filter((c) => c.status === 'Critical' || c.status === 'Expired').length;

  // Monthly expiry trend: next 6 months
  const now = nowIST();
  const monthlyTrend = [];
  for (let m = 0; m < 6; m++) {
    const month = now.plus({ months: m });
    const count = contracts.filter((c) => {
      const exp = parseExpiryIST(c.expiryDate);
      return exp.month === month.month && exp.year === month.year;
    }).length;
    monthlyTrend.push({ month: month.toFormat('MMM yy'), count });
  }

  res.json({ totalActive, expiringIn30, actionRequired, totalContracts: contracts.length, monthlyTrend });
});

// Manual trigger cron (for testing)
app.post('/api/cron/trigger', async (req, res) => {
  try {
    const results = await runDailyCheck();
    res.json({ success: true, results });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n╔══════════════════════════════════════════════╗`);
  console.log(`║   Contract Intelligence System — Backend     ║`);
  console.log(`║   Server running on http://localhost:${PORT}    ║`);
  console.log(`║   Timezone: Asia/Kolkata (IST)               ║`);
  console.log(`║   Cron: Daily @ 09:00 AM IST                 ║`);
  console.log(`╚══════════════════════════════════════════════╝\n`);
});
