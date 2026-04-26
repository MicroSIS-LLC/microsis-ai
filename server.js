const express = require('express');
const initSqlJs = require('sql.js');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

// --------------- Database Setup ---------------
let db;
const DB_PATH = path.join(__dirname, 'microsis.db');

async function initDB() {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const buf = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buf);
  } else {
    db = new SQL.Database();
  }
  db.run('PRAGMA foreign_keys = ON');
  db.run(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT,
      company TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      customer_id INTEGER NOT NULL,
      product_slug TEXT NOT NULL,
      plan TEXT NOT NULL,
      billing_cycle TEXT NOT NULL DEFAULT 'monthly',
      amount REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      company TEXT,
      product_interest TEXT,
      message TEXT,
      source TEXT DEFAULT 'website',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      subscribed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      active INTEGER DEFAULT 1
    )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS demo_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      company TEXT,
      company_size TEXT,
      product_slug TEXT NOT NULL,
      preferred_date TEXT,
      message TEXT,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  saveDB();
}

function saveDB() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

function getLastInsertRowId() {
  const result = db.exec('SELECT last_insert_rowid() as id');
  return result[0].values[0][0];
}

// --------------- Products Data ---------------
const products = [
  {
    slug: 'docmind',
    name: 'MicroSIS DocMind',
    tagline: 'AI Document Intelligence',
    description: 'Extracts, classifies, and processes any document with superhuman accuracy. From invoices and contracts to medical records and legal filings — DocMind understands them all.',
    icon: '📄',
    color: '#0071E3',
    targets: ['Legal', 'Healthcare', 'Finance', 'Real Estate'],
    features: [
      'Intelligent document classification across 200+ document types',
      'Advanced OCR with 99.7% accuracy on handwritten and printed text',
      'Automated data extraction with custom field mapping',
      'Multi-language support covering 50+ languages',
      'Batch processing — handle thousands of documents per hour',
      'Smart redaction for PII and sensitive information',
      'Seamless integration with existing DMS and ERP systems',
      'Audit trail and compliance-ready output formats'
    ],
    useCases: [
      { title: 'Legal Discovery', desc: 'Automate document review in litigation. Classify and extract key clauses from thousands of contracts in minutes, not weeks.' },
      { title: 'Healthcare Records', desc: 'Digitize and structure patient records, lab results, and insurance claims with HIPAA-compliant processing.' },
      { title: 'Financial Processing', desc: 'Extract line items from invoices, reconcile purchase orders, and automate accounts payable workflows.' },
      { title: 'Real Estate Closings', desc: 'Process title documents, deeds, and closing statements automatically. Reduce closing times by 60%.' }
    ],
    plans: [
      { name: 'Starter', price: 49, annualPrice: 39, features: ['500 documents/month', 'Basic OCR & extraction', '10 document types', 'Email support', 'API access'] },
      { name: 'Pro', price: 199, annualPrice: 159, popular: true, features: ['5,000 documents/month', 'Advanced AI extraction', 'All document types', 'Custom field mapping', 'Priority support', 'Webhook integrations', 'Team collaboration'] },
      { name: 'Enterprise', price: 799, annualPrice: 639, features: ['Unlimited documents', 'Custom AI models', 'On-premise deployment', 'Dedicated account manager', 'SLA guarantee', 'SSO & RBAC', 'Custom integrations', 'White-label option'] }
    ]
  },
  {
    slug: 'voiceforge',
    name: 'MicroSIS VoiceForge',
    tagline: 'AI Voice & Speech Platform',
    description: 'Real-time voice cloning, multilingual text-to-speech, and intelligent voice agents. Give your business a voice that sounds unmistakably human.',
    icon: '🎙️',
    color: '#5856D6',
    targets: ['Call Centers', 'Content Creators', 'E-learning', 'Telehealth'],
    features: [
      'Ultra-realistic voice cloning from just 30 seconds of audio',
      'Multilingual TTS in 40+ languages with native accents',
      'Real-time speech-to-text with speaker diarization',
      'Conversational AI voice agents for customer service',
      'Emotion and tone control for natural-sounding output',
      'Voice-to-voice translation in real time',
      'Custom voice creation and brand voice design',
      'Low-latency streaming for live applications'
    ],
    useCases: [
      { title: 'AI Call Centers', desc: 'Deploy voice agents that handle tier-1 support calls with natural conversation. Reduce wait times to zero.' },
      { title: 'Content at Scale', desc: 'Turn blog posts into podcasts, create voiceovers for videos, and produce audiobooks — all with your cloned voice.' },
      { title: 'E-learning Narration', desc: 'Generate professional course narration in any language. Update content without re-recording.' },
      { title: 'Telehealth', desc: 'Real-time translation for patient consultations. Break language barriers in healthcare delivery.' }
    ],
    plans: [
      { name: 'Creator', price: 20, annualPrice: 16, features: ['2 hours of generation/month', '5 voice clones', '10 languages', 'Standard quality', 'API access', 'Email support'] },
      { name: 'Business', price: 149, annualPrice: 119, popular: true, features: ['20 hours of generation/month', '25 voice clones', '40+ languages', 'HD quality', 'Voice agents (5 concurrent)', 'Priority support', 'Analytics dashboard'] },
      { name: 'Enterprise', price: 599, annualPrice: 479, features: ['Unlimited generation', 'Unlimited voice clones', 'All languages', 'Ultra-HD quality', 'Unlimited voice agents', 'Custom model training', 'On-premise option', 'Dedicated support'] }
    ]
  },
  {
    slug: 'complianceai',
    name: 'MicroSIS ComplianceAI',
    tagline: 'Regulatory Compliance Automation',
    description: 'Stay ahead of every regulation. ComplianceAI monitors regulatory changes in real time, generates audit-ready reports, and automates your entire compliance workflow.',
    icon: '🛡️',
    color: '#34C759',
    targets: ['Banking', 'Healthcare', 'Insurance', 'Pharma'],
    features: [
      'Real-time monitoring of 10,000+ regulatory sources worldwide',
      'AI-powered impact analysis for new regulations',
      'Automated compliance report generation',
      'Risk scoring and heat map visualization',
      'Policy gap analysis with remediation recommendations',
      'Audit trail with tamper-proof logging',
      'Multi-framework support (SOX, HIPAA, GDPR, PCI-DSS, Basel III)',
      'Regulatory change alerts with plain-English summaries'
    ],
    useCases: [
      { title: 'Banking Compliance', desc: 'Automate BSA/AML monitoring, SOX reporting, and Basel III compliance. Reduce compliance costs by 70%.' },
      { title: 'Healthcare HIPAA', desc: 'Continuous HIPAA compliance monitoring, automated risk assessments, and breach notification management.' },
      { title: 'Insurance Regulation', desc: 'Track state-by-state insurance regulations, automate rate filing compliance, and manage producer licensing.' },
      { title: 'Pharma & FDA', desc: 'Monitor FDA guidance changes, automate 21 CFR Part 11 compliance, and manage clinical trial documentation.' }
    ],
    plans: [
      { name: 'Starter', price: 299, annualPrice: 239, features: ['1 regulatory framework', '50 monitoring sources', 'Monthly reports', 'Basic risk scoring', '5 users', 'Email support'] },
      { name: 'Professional', price: 799, annualPrice: 639, popular: true, features: ['5 regulatory frameworks', '500 monitoring sources', 'Weekly reports', 'Advanced risk analytics', '25 users', 'Priority support', 'API access', 'Custom alerts'] },
      { name: 'Enterprise', price: 2499, annualPrice: 1999, features: ['Unlimited frameworks', 'All 10,000+ sources', 'Real-time reports', 'Predictive risk modeling', 'Unlimited users', 'Dedicated compliance advisor', 'Custom integrations', 'On-premise option'] }
    ]
  },
  {
    slug: 'predictflow',
    name: 'MicroSIS PredictFlow',
    tagline: 'Predictive Analytics Engine',
    description: 'No-code predictive models that anyone can build. Forecast demand, predict churn, optimize pricing — all without writing a single line of code.',
    icon: '📊',
    color: '#FF9500',
    targets: ['Retail', 'Manufacturing', 'SaaS', 'Logistics'],
    features: [
      'Drag-and-drop model builder — no coding required',
      'AutoML engine that tests 50+ algorithms automatically',
      'Real-time prediction APIs with sub-100ms latency',
      'Built-in data connectors for 100+ data sources',
      'Explainable AI with feature importance and SHAP values',
      'Model monitoring with automatic drift detection',
      'A/B testing framework for model comparison',
      'Collaborative workspace with version control'
    ],
    useCases: [
      { title: 'Demand Forecasting', desc: 'Predict product demand across SKUs, stores, and seasons. Reduce inventory costs by 30% and stockouts by 85%.' },
      { title: 'Churn Prediction', desc: 'Identify at-risk customers before they leave. Increase retention by targeting the right customers with the right offers.' },
      { title: 'Pricing Optimization', desc: 'Dynamic pricing models that maximize revenue. Test pricing strategies with simulation before going live.' },
      { title: 'Supply Chain', desc: 'Predict lead times, optimize routes, and forecast supply disruptions before they impact your business.' }
    ],
    plans: [
      { name: 'Growth', price: 99, annualPrice: 79, features: ['3 predictive models', '100K predictions/month', '10 data connectors', 'Basic AutoML', '3 users', 'Community support'] },
      { name: 'Scale', price: 399, annualPrice: 319, popular: true, features: ['15 predictive models', '1M predictions/month', '50 data connectors', 'Advanced AutoML', '15 users', 'Priority support', 'Model monitoring', 'A/B testing'] },
      { name: 'Enterprise', price: 1299, annualPrice: 1039, features: ['Unlimited models', 'Unlimited predictions', 'All 100+ connectors', 'Custom algorithms', 'Unlimited users', 'Dedicated data scientist', 'On-premise deployment', 'Custom SLA'] }
    ]
  },
  {
    slug: 'guardnet',
    name: 'MicroSIS GuardNet',
    tagline: 'AI Cybersecurity Shield',
    description: 'Proactive AI-powered cybersecurity that detects threats before they strike. Real-time protection, automated response, and 24/7 vigilance for your digital assets.',
    icon: '🔒',
    color: '#FF3B30',
    targets: ['SMBs', 'Healthcare', 'Finance', 'Government'],
    features: [
      'Real-time threat detection with AI behavioral analysis',
      'Continuous vulnerability scanning across your infrastructure',
      'AI-powered phishing prevention with email analysis',
      'Automated incident response playbooks',
      'Dark web monitoring for credential leaks',
      'Network traffic anomaly detection',
      'Compliance-ready security reporting (SOC 2, ISO 27001)',
      'Threat intelligence feeds with contextualized alerts'
    ],
    useCases: [
      { title: 'SMB Protection', desc: 'Enterprise-grade security without the enterprise price tag. Protect your business from ransomware, phishing, and data breaches.' },
      { title: 'Healthcare Security', desc: 'HIPAA-compliant security monitoring, medical device vulnerability scanning, and patient data protection.' },
      { title: 'Financial Services', desc: 'Protect against financial fraud, secure transactions, and maintain PCI-DSS compliance with continuous monitoring.' },
      { title: 'Government & Defense', desc: 'FedRAMP-ready security operations, NIST framework compliance, and advanced persistent threat detection.' }
    ],
    plans: [
      { name: 'Shield', price: 79, annualPrice: 63, features: ['Up to 50 endpoints', 'Real-time threat detection', 'Email phishing protection', 'Weekly vulnerability scans', 'Basic incident response', 'Email support'] },
      { name: 'Fortress', price: 349, annualPrice: 279, popular: true, features: ['Up to 500 endpoints', 'Advanced AI threat detection', 'Full email security suite', 'Daily vulnerability scans', 'Automated incident response', 'Dark web monitoring', '24/7 support', 'SIEM integration'] },
      { name: 'Enterprise', price: 999, annualPrice: 799, features: ['Unlimited endpoints', 'Custom AI threat models', 'Complete email security', 'Continuous scanning', 'Full SOC operations', 'Threat hunting team', 'Custom integrations', 'Dedicated CISO advisor'] }
    ]
  }
];

// --------------- Middleware ---------------
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' }
});
app.use('/api/', limiter);

app.use(express.static(path.join(__dirname, 'public')));
app.use('/marketing', express.static(path.join(__dirname, 'marketing')));

// --------------- Helper ---------------
function generateOrderNumber() {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `MS-${ts}-${rand}`;
}

// --------------- API Routes ---------------

// GET /api/products
app.get('/api/products', (req, res) => {
  res.json({ success: true, products });
});

// GET /api/products/:slug
app.get('/api/products/:slug', (req, res) => {
  const product = products.find(p => p.slug === req.params.slug);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json({ success: true, product });
});

// POST /api/leads
app.post('/api/leads', (req, res) => {
  const { firstName, lastName, email, phone, company, productInterest, message } = req.body;
  if (!firstName || !lastName || !email) {
    return res.status(400).json({ error: 'First name, last name, and email are required.' });
  }
  try {
    db.run(`INSERT INTO leads (first_name, last_name, email, phone, company, product_interest, message) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [firstName, lastName, email, phone || null, company || null, productInterest || null, message || null]);
    const id = getLastInsertRowId();
    saveDB();
    res.json({ success: true, id, message: 'Thank you! We\'ll be in touch shortly.' });
  } catch (err) {
    console.error('Lead error:', err);
    res.status(500).json({ error: 'Failed to submit. Please try again.' });
  }
});

// POST /api/orders
app.post('/api/orders', (req, res) => {
  const { firstName, lastName, email, phone, company, productSlug, plan, billingCycle } = req.body;
  if (!firstName || !lastName || !email || !productSlug || !plan) {
    return res.status(400).json({ error: 'All required fields must be provided.' });
  }
  const product = products.find(p => p.slug === productSlug);
  if (!product) return res.status(400).json({ error: 'Invalid product.' });
  const selectedPlan = product.plans.find(p => p.name.toLowerCase() === plan.toLowerCase());
  if (!selectedPlan) return res.status(400).json({ error: 'Invalid plan.' });

  const amount = billingCycle === 'annual' ? selectedPlan.annualPrice : selectedPlan.price;

  try {
    let customerId;
    const existing = db.exec('SELECT id FROM customers WHERE email = ?', [email]);
    if (existing.length && existing[0].values.length) {
      customerId = existing[0].values[0][0];
      db.run('UPDATE customers SET first_name = ?, last_name = ?, phone = ?, company = ? WHERE id = ?',
        [firstName, lastName, phone || null, company || null, customerId]);
    } else {
      db.run('INSERT INTO customers (first_name, last_name, email, phone, company) VALUES (?, ?, ?, ?, ?)',
        [firstName, lastName, email, phone || null, company || null]);
      customerId = getLastInsertRowId();
    }

    const orderNumber = generateOrderNumber();
    db.run('INSERT INTO orders (order_number, customer_id, product_slug, plan, billing_cycle, amount) VALUES (?, ?, ?, ?, ?, ?)',
      [orderNumber, customerId, productSlug, plan, billingCycle || 'monthly', amount]);
    saveDB();

    res.json({
      success: true,
      orderNumber,
      message: `Order ${orderNumber} confirmed! You'll receive setup instructions at ${email}.`,
      amount,
      billingCycle: billingCycle || 'monthly'
    });
  } catch (err) {
    console.error('Order error:', err);
    res.status(500).json({ error: 'Failed to process order. Please try again.' });
  }
});

// POST /api/newsletter
app.post('/api/newsletter', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required.' });
  try {
    db.run('INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)', [email]);
    saveDB();
    res.json({ success: true, message: 'Welcome aboard! Check your inbox for a confirmation.' });
  } catch (err) {
    console.error('Newsletter error:', err);
    res.status(500).json({ error: 'Failed to subscribe. Please try again.' });
  }
});

// POST /api/demo-request
app.post('/api/demo-request', (req, res) => {
  const { firstName, lastName, email, phone, company, companySize, productSlug, preferredDate, message } = req.body;
  if (!firstName || !lastName || !email || !productSlug) {
    return res.status(400).json({ error: 'First name, last name, email, and product selection are required.' });
  }
  try {
    db.run('INSERT INTO demo_requests (first_name, last_name, email, phone, company, company_size, product_slug, preferred_date, message) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [firstName, lastName, email, phone || null, company || null, companySize || null, productSlug, preferredDate || null, message || null]);
    const id = getLastInsertRowId();
    saveDB();
    res.json({ success: true, id, message: 'Demo request received! Our team will contact you within 24 hours to schedule.' });
  } catch (err) {
    console.error('Demo request error:', err);
    res.status(500).json({ error: 'Failed to submit. Please try again.' });
  }
});

// --------------- Admin Routes (password protected) ---------------
const ADMIN_PASS = process.env.ADMIN_PASS || 'microsis2026';

function adminAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || auth !== `Bearer ${ADMIN_PASS}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

// GET /api/admin/leads
app.get('/api/admin/leads', adminAuth, (req, res) => {
  const results = db.exec('SELECT * FROM leads ORDER BY created_at DESC');
  if (!results.length) return res.json({ success: true, leads: [] });
  const cols = results[0].columns;
  const leads = results[0].values.map(row => {
    const obj = {};
    cols.forEach((c, i) => obj[c] = row[i]);
    return obj;
  });
  res.json({ success: true, leads });
});

// GET /api/admin/demo-requests
app.get('/api/admin/demo-requests', adminAuth, (req, res) => {
  const results = db.exec('SELECT * FROM demo_requests ORDER BY created_at DESC');
  if (!results.length) return res.json({ success: true, demos: [] });
  const cols = results[0].columns;
  const demos = results[0].values.map(row => {
    const obj = {};
    cols.forEach((c, i) => obj[c] = row[i]);
    return obj;
  });
  res.json({ success: true, demos });
});

// GET /api/admin/orders
app.get('/api/admin/orders', adminAuth, (req, res) => {
  const results = db.exec('SELECT o.*, c.first_name, c.last_name, c.email, c.phone, c.company FROM orders o JOIN customers c ON o.customer_id = c.id ORDER BY o.created_at DESC');
  if (!results.length) return res.json({ success: true, orders: [] });
  const cols = results[0].columns;
  const orders = results[0].values.map(row => {
    const obj = {};
    cols.forEach((c, i) => obj[c] = row[i]);
    return obj;
  });
  res.json({ success: true, orders });
});

// GET /api/admin/newsletter
app.get('/api/admin/newsletter', adminAuth, (req, res) => {
  const results = db.exec('SELECT * FROM newsletter_subscribers ORDER BY subscribed_at DESC');
  if (!results.length) return res.json({ success: true, subscribers: [] });
  const cols = results[0].columns;
  const subscribers = results[0].values.map(row => {
    const obj = {};
    cols.forEach((c, i) => obj[c] = row[i]);
    return obj;
  });
  res.json({ success: true, subscribers });
});

// GET /api/admin/stats
app.get('/api/admin/stats', adminAuth, (req, res) => {
  const leadsCount = db.exec('SELECT COUNT(*) FROM leads')[0]?.values[0][0] || 0;
  const demosCount = db.exec('SELECT COUNT(*) FROM demo_requests')[0]?.values[0][0] || 0;
  const ordersCount = db.exec('SELECT COUNT(*) FROM orders')[0]?.values[0][0] || 0;
  const subsCount = db.exec('SELECT COUNT(*) FROM newsletter_subscribers')[0]?.values[0][0] || 0;
  res.json({ success: true, stats: { leads: leadsCount, demos: demosCount, orders: ordersCount, subscribers: subsCount } });
});

// Serve admin page
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Fallback to index.html for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// --------------- Start ---------------
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`\n  🚀 MicroSIS.ai is live at http://localhost:${PORT}\n`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
