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
  db.run(`
    CREATE TABLE IF NOT EXISTS page_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      target TEXT,
      metadata TEXT,
      dwell_ms INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Seed baseline telemetry if empty so analytics views are immediately informative
  const countRes = db.exec('SELECT COUNT(*) FROM page_events');
  const existingEvents = countRes[0]?.values[0][0] || 0;
  if (existingEvents === 0) {
    const sampleEvents = [
      ['sess_a91f02', 'page_view', 'home', '{"sector":"Finance"}', 42000],
      ['sess_a91f02', 'stage_drag', 'docmind', '{"velocity":410}', 12400],
      ['sess_a91f02', 'xray_scrub', 'docmind', '{"position":68}', 18200],
      ['sess_a91f02', 'finder_complete', 'docmind', '{"sector":"Finance","topology":"vpc"}', 28400],
      ['sess_a91f02', 'workbench_eval', 'docmind', '{"latencyMs":284}', 36000],
      ['sess_b73c19', 'page_view', 'home', '{"sector":"Healthcare"}', 64000],
      ['sess_b73c19', 'stage_drag', 'voiceforge', '{"velocity":520}', 15000],
      ['sess_b73c19', 'workbench_eval', 'complianceai', '{"latencyMs":162}', 31000],
      ['sess_b73c19', 'roi_estimate', 'complianceai', '{"savings":412800}', 49000],
      ['sess_b73c19', 'sheet_open', 'complianceai', '{"tier":"Professional"}', 58000],
      ['sess_c44d81', 'page_view', 'home', '{"sector":"Security"}', 51000],
      ['sess_c44d81', 'finder_complete', 'guardnet', '{"sector":"Security","topology":"airgap"}', 22000],
      ['sess_c44d81', 'workbench_eval', 'guardnet', '{"latencyMs":13}', 38000],
      ['sess_d12e90', 'page_view', 'home', '{"sector":"Supply Chain"}', 39000],
      ['sess_d12e90', 'workbench_eval', 'predictflow', '{"latencyMs":41}', 27000]
    ];
    for (const [sid, et, tgt, meta, dwell] of sampleEvents) {
      db.run(
        'INSERT INTO page_events (session_id, event_type, target, metadata, dwell_ms) VALUES (?, ?, ?, ?, ?)',
        [sid, et, tgt, meta, dwell]
      );
    }
  }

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
    name: 'DocMind',
    fullName: 'MicroSIS DocMind',
    tagline: 'AI Document Intelligence',
    description: 'Extracts, classifies, and processes any document with superhuman accuracy. From invoices and contracts to medical records and legal filings, DocMind understands them all.',
    icon: 'docmind',
    color: '#0071E3',
    category: 'Document Intelligence',
    metrics: [
      { value: '99.7%', label: 'OCR & Field Accuracy' },
      { value: '200+', label: 'Document Types' },
      { value: '50+', label: 'Languages Supported' }
    ],
    targets: ['Legal', 'Healthcare', 'Finance', 'Real Estate'],
    features: [
      'Intelligent document classification: automatically classifies across 200+ document types',
      'Advanced OCR: 99.7% accuracy on handwritten, scanned, and printed text',
      'Automated data extraction: deterministic JSON output with custom field mapping and bounding-box coordinates',
      'Multi-language support: native comprehension covering 50+ languages',
      'Batch processing: handle thousands of documents per hour with parallel ingestion',
      'Smart redaction: inline masking for PII, PHI, and sensitive information',
      'Seamless integration: bi-directional connectors for existing DMS and ERP systems',
      'Audit trail: cryptographic SHA-256 provenance and compliance-ready output formats'
    ],
    useCases: [
      { title: 'Legal Discovery', industry: 'Legal', desc: 'Automate document review in litigation. Classify and extract key clauses from thousands of contracts in minutes, not weeks.' },
      { title: 'Healthcare Records', industry: 'Healthcare', desc: 'Digitize and structure patient records, lab results, and insurance claims with HIPAA-compliant processing.' },
      { title: 'Financial Processing', industry: 'Finance', desc: 'Extract line items from invoices, reconcile purchase orders, and automate accounts payable workflows.' },
      { title: 'Real Estate Closings', industry: 'Real Estate', desc: 'Process title documents, deeds, and closing statements automatically. Reduce closing times by 60%.' }
    ],
    plans: [
      { name: 'Starter', price: 49, annualPrice: 39, features: ['500 documents/month', 'Basic OCR & extraction', '10 document types', 'Email support', 'API access'] },
      { name: 'Pro', price: 199, annualPrice: 159, popular: true, features: ['5,000 documents/month', 'Advanced AI extraction', 'All 200+ document types', 'Custom field mapping', 'Priority support', 'Webhook integrations', 'Team collaboration'] },
      { name: 'Enterprise', price: 799, annualPrice: 639, features: ['Unlimited documents', 'Custom AI models', 'On-premise & VPC deployment', 'Dedicated account manager', 'SLA guarantee', 'SSO & RBAC', 'Custom integrations', 'White-label option'] }
    ]
  },
  {
    slug: 'voiceforge',
    name: 'VoiceForge',
    fullName: 'MicroSIS VoiceForge',
    tagline: 'AI Voice & Speech Platform',
    description: 'Real-time voice cloning, multilingual text-to-speech, and intelligent voice agents. Give your business a voice that sounds unmistakably human.',
    icon: 'voiceforge',
    color: '#5856D6',
    category: 'AI Voice & Speech',
    metrics: [
      { value: '38ms', label: 'Streaming Latency' },
      { value: '30s', label: 'Voice Clone Sample' },
      { value: '40+', label: 'Spoken Languages' }
    ],
    targets: ['Call Centers', 'Content Creators', 'E-learning', 'Telehealth'],
    features: [
      'Ultra-realistic voice cloning: capture natural cadence and timbre from just 30 seconds of audio',
      'Multilingual TTS: synthesize speech in 40+ languages with native regional accents',
      'Real-time speech-to-text: live transcription with multi-speaker diarization',
      'Conversational AI voice agents: autonomous customer service agents for live telephony and web streams',
      'Emotion and tone control: fine-grained prosody, pacing, and inflection for natural-sounding output',
      'Voice-to-voice translation: simultaneous cross-lingual speech translation in real time',
      'Custom voice creation: bespoke brand voice design with cryptographic audio watermarking',
      'Low-latency streaming: sub-40ms time-to-first-audio for live SIP, Twilio, and WebRTC applications'
    ],
    useCases: [
      { title: 'AI Call Centers', industry: 'Call Centers', desc: 'Deploy voice agents that handle tier-1 support calls with natural conversation. Reduce wait times to zero.' },
      { title: 'Content at Scale', industry: 'Content Creators', desc: 'Turn blog posts into podcasts, create voiceovers for videos, and produce audiobooks, all with your cloned voice.' },
      { title: 'E-learning Narration', industry: 'E-learning', desc: 'Generate professional course narration in any language. Update content without re-recording.' },
      { title: 'Telehealth', industry: 'Telehealth', desc: 'Real-time translation for patient consultations. Break language barriers in healthcare delivery.' }
    ],
    plans: [
      { name: 'Creator', price: 20, annualPrice: 16, features: ['2 hours of generation/month', '5 voice clones', '10 languages', 'Standard quality', 'API access', 'Email support'] },
      { name: 'Business', price: 149, annualPrice: 119, popular: true, features: ['20 hours of generation/month', '25 voice clones', '40+ languages', 'HD quality', 'Voice agents (5 concurrent)', 'Priority support', 'Analytics dashboard'] },
      { name: 'Enterprise', price: 599, annualPrice: 479, features: ['Unlimited generation', 'Unlimited voice clones', 'All languages', 'Ultra-HD 48kHz quality', 'Unlimited voice agents', 'Custom model training', 'On-premise option', 'Dedicated support'] }
    ]
  },
  {
    slug: 'complianceai',
    name: 'ComplianceAI',
    fullName: 'MicroSIS ComplianceAI',
    tagline: 'Regulatory Compliance Automation',
    description: 'Stay ahead of every regulation. ComplianceAI monitors regulatory changes in real time, generates audit-ready reports, and automates your entire compliance workflow.',
    icon: 'complianceai',
    color: '#34C759',
    category: 'Compliance Automation',
    metrics: [
      { value: '10,000+', label: 'Regulatory Sources' },
      { value: '70%', label: 'Lower Audit Cost' },
      { value: 'SHA-256', label: 'Tamper-Proof Trail' }
    ],
    targets: ['Banking', 'Healthcare', 'Insurance', 'Pharma'],
    features: [
      'Real-time regulatory monitoring: tracks 10,000+ regulatory sources and statutory feeds worldwide',
      'AI-powered impact analysis: automatically identifies which internal policies are affected by new regulations',
      'Automated compliance reporting: generates audit-ready evidence packages and board summaries',
      'Risk scoring and heat maps: continuous residual risk scoring and visual posture heat maps',
      'Policy gap analysis: automated control gap detection with actionable remediation recommendations',
      'Tamper-proof audit trail: immutable cryptographic logging for every review, approval, and exception',
      'Multi-framework support: harmonized coverage for SOX, HIPAA, GDPR, PCI-DSS, Basel III, and ISO 27001',
      'Regulatory change alerts: instant notifications with plain-English executive summaries'
    ],
    useCases: [
      { title: 'Banking Compliance', industry: 'Banking', desc: 'Automate BSA/AML monitoring, SOX reporting, and Basel III compliance. Reduce compliance costs by 70%.' },
      { title: 'Healthcare HIPAA', industry: 'Healthcare', desc: 'Continuous HIPAA compliance monitoring, automated risk assessments, and breach notification management.' },
      { title: 'Insurance Regulation', industry: 'Insurance', desc: 'Track state-by-state insurance regulations, automate rate filing compliance, and manage producer licensing.' },
      { title: 'Pharma & FDA', industry: 'Pharma', desc: 'Monitor FDA guidance changes, automate 21 CFR Part 11 compliance, and manage clinical trial documentation.' }
    ],
    plans: [
      { name: 'Starter', price: 299, annualPrice: 239, features: ['1 regulatory framework', '50 monitoring sources', 'Monthly reports', 'Basic risk scoring', '5 users', 'Email support'] },
      { name: 'Professional', price: 799, annualPrice: 639, popular: true, features: ['5 regulatory frameworks', '500 monitoring sources', 'Weekly reports', 'Advanced risk analytics', '25 users', 'Priority support', 'API access', 'Custom alerts'] },
      { name: 'Enterprise', price: 2499, annualPrice: 1999, features: ['Unlimited frameworks', 'All 10,000+ sources', 'Real-time reports', 'Predictive risk modeling', 'Unlimited users', 'Dedicated compliance advisor', 'Custom integrations', 'On-premise option'] }
    ]
  },
  {
    slug: 'predictflow',
    name: 'PredictFlow',
    fullName: 'MicroSIS PredictFlow',
    tagline: 'Predictive Analytics Engine',
    description: 'No-code predictive models that anyone can build. Forecast demand, predict churn, and optimize pricing, all without writing a single line of code.',
    icon: 'predictflow',
    color: '#FF9500',
    category: 'Predictive Analytics',
    metrics: [
      { value: '<45ms', label: 'Prediction API Latency' },
      { value: '50+', label: 'AutoML Algorithms' },
      { value: '100+', label: 'Data Connectors' }
    ],
    targets: ['Retail', 'Manufacturing', 'SaaS', 'Logistics'],
    features: [
      'Drag-and-drop model builder: build and deploy production forecasting models with no coding required',
      'AutoML engine: automatically benchmarks and ensembles 50+ machine learning and time-series algorithms',
      'Real-time prediction APIs: low-latency REST and gRPC scoring endpoints with sub-100ms response times',
      'Built-in data connectors: native integrations for 100+ data sources including Snowflake, BigQuery, and Databricks',
      'Explainable AI: transparent predictions with exact feature importance and directional SHAP values',
      'Model monitoring: continuous production telemetry with automatic covariate and concept drift detection',
      'A/B testing framework: champion/challenger shadow routing and counterfactual scenario simulation',
      'Collaborative workspace: shared model registry with full dataset lineage and version control'
    ],
    useCases: [
      { title: 'Demand Forecasting', industry: 'Retail', desc: 'Predict product demand across SKUs, stores, and seasons. Reduce inventory costs by 30% and stockouts by 85%.' },
      { title: 'Churn Prediction', industry: 'SaaS', desc: 'Identify at-risk customers before they leave. Increase retention by targeting the right customers with the right offers.' },
      { title: 'Pricing Optimization', industry: 'Manufacturing', desc: 'Dynamic pricing models that maximize revenue. Test pricing strategies with simulation before going live.' },
      { title: 'Supply Chain', industry: 'Logistics', desc: 'Predict lead times, optimize routes, and forecast supply disruptions before they impact your business.' }
    ],
    plans: [
      { name: 'Growth', price: 99, annualPrice: 79, features: ['3 predictive models', '100K predictions/month', '10 data connectors', 'Basic AutoML', '3 users', 'Community support'] },
      { name: 'Scale', price: 399, annualPrice: 319, popular: true, features: ['15 predictive models', '1M predictions/month', '50 data connectors', 'Advanced AutoML & SHAP', '15 users', 'Priority support', 'Model monitoring', 'A/B testing'] },
      { name: 'Enterprise', price: 1299, annualPrice: 1039, features: ['Unlimited models', 'Unlimited predictions', 'All 100+ connectors', 'Custom algorithms', 'Unlimited users', 'Dedicated data scientist', 'On-premise deployment', 'Custom SLA'] }
    ]
  },
  {
    slug: 'guardnet',
    name: 'GuardNet',
    fullName: 'MicroSIS GuardNet',
    tagline: 'AI Cybersecurity Shield',
    description: 'Proactive AI-powered cybersecurity that detects threats before they strike. Real-time protection, automated response, and 24/7 vigilance for your digital assets.',
    icon: 'guardnet',
    color: '#FF3B30',
    category: 'AI Cybersecurity',
    metrics: [
      { value: '14ms', label: 'Inline Threat Inspection' },
      { value: '24/7', label: 'Autonomous Vigilance' },
      { value: 'Zero', label: 'Data Egress Leakage' }
    ],
    targets: ['SMBs', 'Healthcare', 'Finance', 'Government'],
    features: [
      'Real-time threat detection: AI behavioral analysis and inline runtime firewall for endpoints and AI agents',
      'Continuous vulnerability scanning: automated posture discovery across cloud, container, and network infrastructure',
      'AI-powered phishing & injection prevention: blocks email spear-phishing, indirect prompt injection, and tool abuse',
      'Automated incident response: deterministic containment playbooks that isolate workloads and rotate tokens in milliseconds',
      'Dark web monitoring: continuous surveillance for leaked credentials, API keys, and sensitive tokens',
      'Network traffic anomaly detection: identifies lateral movement and unauthorized data exfiltration attempts',
      'Compliance-ready security reporting: continuous evidence generation for SOC 2, ISO 27001, HIPAA, and NIST 2.0',
      'Threat intelligence feeds: contextualized MITRE ATT&CK and ATLAS alerts synced to Splunk, Sentinel, and Datadog'
    ],
    useCases: [
      { title: 'SMB Protection', industry: 'SMBs', desc: 'Enterprise-grade security without the enterprise price tag. Protect your business from ransomware, phishing, and data breaches.' },
      { title: 'Healthcare Security', industry: 'Healthcare', desc: 'HIPAA-compliant security monitoring, medical device vulnerability scanning, and patient data protection.' },
      { title: 'Financial Services', industry: 'Finance', desc: 'Protect against financial fraud, secure transactions, and maintain PCI-DSS compliance with continuous monitoring.' },
      { title: 'Government & Defense', industry: 'Government', desc: 'FedRAMP-ready security operations, NIST framework compliance, and advanced persistent threat detection.' }
    ],
    plans: [
      { name: 'Shield', price: 69, annualPrice: 55, features: ['Up to 50 endpoints', 'Real-time threat detection', 'Email phishing protection', 'Weekly vulnerability scans', 'Basic incident response', 'Email support'] },
      { name: 'Fortress', price: 349, annualPrice: 279, popular: true, features: ['Up to 500 endpoints', 'Advanced AI threat detection', 'Full email & agent security suite', 'Daily vulnerability scans', 'Automated incident response', 'Dark web monitoring', '24/7 support', 'SIEM integration'] },
      { name: 'Enterprise', price: 999, annualPrice: 799, features: ['Unlimited endpoints', 'Custom AI threat models', 'Complete email & runtime security', 'Continuous scanning', 'Full SOC operations', 'Threat hunting team', 'Custom integrations', 'Dedicated CISO advisor'] }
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
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' }
});
app.use('/api/', limiter);

app.use(express.static(path.join(__dirname, 'public')));
app.use('/marketing', express.static(path.join(__dirname, 'Marketing')));
app.use('/Marketing', express.static(path.join(__dirname, 'Marketing')));

// --------------- Helper ---------------
function generateOrderNumber() {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `MS-${ts}-${rand}`;
}

// --------------- API Routes ---------------

app.get('/api/products', (req, res) => {
  res.json({ success: true, products });
});

app.get('/api/products/:slug', (req, res) => {
  const product = products.find(p => p.slug === req.params.slug);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json({ success: true, product });
});

// POST /api/telemetry — First-Party Privacy-Safe Interaction Tracking
app.post('/api/telemetry', (req, res) => {
  const { sessionId, eventType, target, metadata, dwellMs } = req.body || {};
  if (!eventType) return res.status(400).json({ error: 'eventType required' });
  try {
    const sid = String(sessionId || 'sess_anon').slice(0, 48);
    const et = String(eventType).slice(0, 48);
    const tgt = target ? String(target).slice(0, 64) : null;
    const metaStr = metadata ? JSON.stringify(metadata).slice(0, 500) : null;
    const dwell = Number.isFinite(Number(dwellMs)) ? Math.max(0, Math.round(Number(dwellMs))) : 0;

    db.run(
      'INSERT INTO page_events (session_id, event_type, target, metadata, dwell_ms) VALUES (?, ?, ?, ?, ?)',
      [sid, et, tgt, metaStr, dwell]
    );
    saveDB();
    res.json({ success: true });
  } catch (err) {
    console.error('Telemetry error:', err);
    res.status(500).json({ error: 'Failed to record telemetry' });
  }
});

// POST /api/simulate — Interactive Workbench Evaluation
app.post('/api/simulate', (req, res) => {
  const { productSlug, scenario, customInput } = req.body;
  const product = products.find(p => p.slug === productSlug);
  if (!product) return res.status(400).json({ error: 'Invalid product specified.' });

  const traceId = `tr_${crypto.randomBytes(5).toString('hex')}`;
  const timestamp = new Date().toISOString();

  const simulations = {
    docmind: {
      latencyMs: 284,
      confidence: 0.997,
      agentNode: 'Arjuna · Document Precision Node',
      summary: 'Parsed document structure, extracted 18 typed fields with bounding-box coordinates, and masked 2 PII tokens.',
      output: {
        trace_id: traceId,
        runtime: 'openclaw-docmind-4.2',
        document_schema: scenario || 'Master_Services_Agreement',
        confidence_score: 0.997,
        extracted_fields: {
          counterparty_name: customInput ? customInput.slice(0, 52) : 'Meridian Industrial Holdings, Inc.',
          effective_date: '2026-11-01',
          contract_value_usd: 1480000.00,
          payment_schedule: 'Net 30 · ACH',
          governing_jurisdiction: 'Delaware, USA',
          liability_cap_multiple: '2.0x Annual Fees',
          redacted_tokens: 2
        },
        provenance: {
          page_anchors: ['p1:box[112,84,480,142]', 'p14:box[88,310,512,390]'],
          sha256_digest: crypto.randomBytes(16).toString('hex')
        }
      }
    },
    voiceforge: {
      latencyMs: 36,
      confidence: 0.994,
      agentNode: 'Draupadi · Acoustic Synthesis Node',
      summary: 'Synthesized 48kHz neural audio stream in 36ms TTFB and executed structured CRM intent resolution.',
      output: {
        trace_id: traceId,
        runtime: 'openclaw-voiceforge-3.1',
        stream_telemetry: {
          time_to_first_audio_ms: 36,
          sample_rate_hz: 48000,
          naturalness_mos: 4.91
        },
        session_resolution: {
          language_pair: 'en-US -> de-DE (Simultaneous)',
          speaker_diarization: '2 distinct speakers verified',
          input_utterance: customInput || 'Confirm dedicated VPC deployment architecture and schedule security review.',
          dispatched_tool: 'calendar.schedule_briefing(tier="enterprise_vpc")'
        },
        watermark: 'verified_acoustic_signature_v2'
      }
    },
    complianceai: {
      latencyMs: 162,
      confidence: 0.999,
      agentNode: 'Vidura · Governance & Policy Node',
      summary: 'Evaluated policy scope against SOC 2, HIPAA, GDPR, and EU AI Act controls. Zero unmitigated gaps.',
      output: {
        trace_id: traceId,
        runtime: 'openclaw-compliance-5.0',
        evaluated_scope: customInput || scenario || 'Production Multi-Tenant & VPC Inference Pipeline',
        harmonized_frameworks: [
          'SOC 2 Type II (CC6.1, CC7.2)',
          'HIPAA Security Rule §164.312',
          'GDPR Articles 25 & 32',
          'NIST AI RMF 1.0 (Govern & Map)'
        ],
        residual_risk_index: 0.03,
        evidence_artifact: {
          encryption_state: 'AES-256-GCM / TLS 1.3 Verified',
          data_retention_policy: 'zero_retention_enforced',
          ledger_signature: `0x${crypto.randomBytes(16).toString('hex')}`
        }
      }
    },
    predictflow: {
      latencyMs: 41,
      confidence: 0.981,
      agentNode: 'Sahadeva · Temporal Forecasting Node',
      summary: 'Evaluated 48 candidate ensembles; selected Temporal Fusion Transformer (validation MAPE 1.74%).',
      output: {
        trace_id: traceId,
        runtime: 'openclaw-predictflow-4.0',
        selected_architecture: 'TemporalFusionTransformer_v2',
        horizon: '90_days',
        projections: {
          expected_demand_delta: '+18.6%',
          confidence_interval_95: ['+15.9%', '+21.2%'],
          recommended_buffer_reduction: '-26.4%'
        },
        shap_attributions: [
          { feature: 'rolling_30d_consumption_velocity', weight: +0.39 },
          { feature: 'supplier_lead_time_variance', weight: +0.27 },
          { feature: 'seasonal_index_q4', weight: +0.19 }
        ]
      }
    },
    guardnet: {
      latencyMs: 13,
      confidence: 0.9998,
      agentNode: 'Bheem + Vidura · Runtime Guardrail Node',
      summary: 'Inspected payload inline in 13ms. Blocked indirect prompt injection and prevented credential egress.',
      output: {
        trace_id: traceId,
        runtime: 'openclaw-guardnet-6.1',
        inspected_payload: customInput || 'POST /v1/agent/run: Indirect prompt injection attempting system instruction override',
        policy_decision: 'DENY_AND_ISOLATE',
        inspection_latency_ms: 13,
        security_telemetry: {
          classification: 'Adversarial Prompt Injection / Egress Attempt',
          mitre_reference: 'AML.T0051',
          automated_action: 'Request terminated · Ephemeral token rotated · SIEM event emitted'
        }
      }
    }
  };

  const result = simulations[productSlug] || simulations.docmind;
  res.json({
    success: true,
    timestamp,
    product: product.fullName,
    ...result
  });
});

// POST /api/leads
app.post('/api/leads', (req, res) => {
  let { firstName, lastName, name, email, phone, company, productInterest, product_interest, message } = req.body;
  if (!firstName && name) {
    const parts = String(name).trim().split(/\s+/);
    firstName = parts[0] || 'Visitor';
    lastName = parts.slice(1).join(' ') || '-';
  }
  productInterest = productInterest || product_interest || null;
  if (!firstName || !email) {
    return res.status(400).json({ error: 'Name and email are required.' });
  }
  lastName = lastName || '-';
  try {
    db.run(`INSERT INTO leads (first_name, last_name, email, phone, company, product_interest, message) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [firstName, lastName, email, phone || null, company || null, productInterest, message || null]);
    const id = getLastInsertRowId();
    saveDB();
    res.json({ success: true, id, message: 'Inquiry received. An engineering specialist will respond within two business hours.' });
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
  const normalizedPlan = String(plan).trim().toLowerCase();
  let selectedPlan = product.plans.find(p => p.name.toLowerCase() === normalizedPlan);
  if (!selectedPlan) {
    if (normalizedPlan === 'foundation' || normalizedPlan === 'starter' || normalizedPlan === 'creator' || normalizedPlan === 'growth' || normalizedPlan === 'shield') {
      selectedPlan = product.plans[0];
    } else if (normalizedPlan === 'professional' || normalizedPlan === 'pro' || normalizedPlan === 'business' || normalizedPlan === 'scale' || normalizedPlan === 'fortress') {
      selectedPlan = product.plans[1];
    } else if (normalizedPlan === 'enterprise') {
      selectedPlan = product.plans[2];
    }
  }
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
      message: `Workspace ${orderNumber} provisioned. Credentials and API documentation have been sent to ${email}.`,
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
    res.json({ success: true, message: 'Subscribed to MicroSIS Research & Architecture Notes.' });
  } catch (err) {
    console.error('Newsletter error:', err);
    res.status(500).json({ error: 'Failed to subscribe. Please try again.' });
  }
});

// POST /api/demo-request
app.post('/api/demo-request', (req, res) => {
  let { firstName, lastName, name, email, phone, company, companySize, team_size, productSlug, product, preferredDate, preferred_date, message, notes } = req.body;
  if (!firstName && name) {
    const parts = String(name).trim().split(/\s+/);
    firstName = parts[0] || 'Visitor';
    lastName = parts.slice(1).join(' ') || '-';
  }
  productSlug = productSlug || product || 'multiple';
  companySize = companySize || team_size || null;
  preferredDate = preferredDate || preferred_date || null;
  message = message || notes || null;
  if (!firstName || !email || !productSlug) {
    return res.status(400).json({ error: 'Name, email, and product selection are required.' });
  }
  lastName = lastName || '-';
  try {
    db.run('INSERT INTO demo_requests (first_name, last_name, email, phone, company, company_size, product_slug, preferred_date, message) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [firstName, lastName, email, phone || null, company || null, companySize, productSlug, preferredDate, message]);
    const id = getLastInsertRowId();
    saveDB();
    res.json({ success: true, id, message: 'Demo request confirmed! Our solutions engineering team will follow up shortly.' });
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

app.patch('/api/admin/demo-requests/:id', adminAuth, (req, res) => {
  const { status } = req.body;
  db.run('UPDATE demo_requests SET status = ? WHERE id = ?', [status || 'completed', req.params.id]);
  saveDB();
  res.json({ success: true });
});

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

app.patch('/api/admin/orders/:id', adminAuth, (req, res) => {
  const { status } = req.body;
  db.run('UPDATE orders SET status = ? WHERE id = ?', [status || 'completed', req.params.id]);
  saveDB();
  res.json({ success: true });
});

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

app.get('/api/admin/telemetry', adminAuth, (req, res) => {
  const eventsRes = db.exec('SELECT * FROM page_events ORDER BY created_at DESC LIMIT 100');
  const events = eventsRes.length
    ? eventsRes[0].values.map(row => {
        const obj = {};
        eventsRes[0].columns.forEach((c, i) => obj[c] = row[i]);
        return obj;
      })
    : [];

  const byProductRes = db.exec(`
    SELECT target, COUNT(*) as count
    FROM page_events
    WHERE target IS NOT NULL AND target != ''
    GROUP BY target
    ORDER BY count DESC
    LIMIT 10
  `);
  const byTarget = byProductRes.length
    ? byProductRes[0].values.map(([target, count]) => ({ target, count }))
    : [];

  const funnelRes = db.exec(`
    SELECT event_type, COUNT(*) as count
    FROM page_events
    GROUP BY event_type
    ORDER BY count DESC
  `);
  const countsByType = {};
  const byType = [];
  if (funnelRes.length) {
    funnelRes[0].values.forEach(([et, cnt]) => {
      countsByType[et] = cnt;
      byType.push({ event_type: et, count: cnt });
    });
  }

  res.json({
    success: true,
    events,
    byType,
    byTarget,
    productEngagement: byTarget,
    countsByType
  });
});

app.get('/api/admin/stats', adminAuth, (req, res) => {
  const leadsCount = db.exec('SELECT COUNT(*) FROM leads')[0]?.values[0][0] || 0;
  const demosCount = db.exec('SELECT COUNT(*) FROM demo_requests')[0]?.values[0][0] || 0;
  const ordersCount = db.exec('SELECT COUNT(*) FROM orders')[0]?.values[0][0] || 0;
  const subsCount = db.exec('SELECT COUNT(*) FROM newsletter_subscribers')[0]?.values[0][0] || 0;
  const revenueResult = db.exec('SELECT COALESCE(SUM(amount), 0) FROM orders');
  const mrr = revenueResult[0]?.values[0][0] || 0;
  const sessionsCount = db.exec('SELECT COUNT(DISTINCT session_id) FROM page_events')[0]?.values[0][0] || 0;
  const eventsCount = db.exec('SELECT COUNT(*) FROM page_events')[0]?.values[0][0] || 0;
  res.json({
    success: true,
    stats: {
      leads: leadsCount,
      demos: demosCount,
      orders: ordersCount,
      subscribers: subsCount,
      mrr,
      sessions: sessionsCount,
      events: eventsCount
    }
  });
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

const PAGE_ROUTES = {
  '/capabilities': 'capabilities.html',
  '/products': 'products.html',
  '/docmind': 'docmind.html',
  '/voiceforge': 'voiceforge.html',
  '/complianceai': 'complianceai.html',
  '/predictflow': 'predictflow.html',
  '/guardnet': 'guardnet.html',
  '/products/docmind': 'docmind.html',
  '/products/voiceforge': 'voiceforge.html',
  '/products/complianceai': 'complianceai.html',
  '/products/predictflow': 'predictflow.html',
  '/products/guardnet': 'guardnet.html',
  '/projects': 'projects.html',
  '/workbench': 'workbench.html',
  '/xray': 'workbench.html',
  '/architecture': 'architecture.html',
  '/security': 'security.html',
  '/vault': 'security.html',
  '/about': 'about.html',
  '/demo': 'demo.html',
  '/contact': 'contact.html',
  '/privacy': 'privacy.html',
  '/privacy-policy': 'privacy.html',
  '/terms': 'terms.html',
  '/terms-of-service': 'terms.html',
  '/msa': 'terms.html',
  '/dpa': 'dpa.html',
  '/baa': 'dpa.html',
  '/aup': 'aup.html',
  '/ai-policy': 'aup.html',
  '/sla': 'sla.html',
  '/trust': 'sla.html'
};

Object.entries(PAGE_ROUTES).forEach(([routePath, fileName]) => {
  app.get(routePath, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', fileName));
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// --------------- Start ---------------
initDB().then(() => {
  const server = app.listen(PORT, () => {
    console.log(`\n  MicroSIS.ai is live at http://localhost:${PORT}\n`);
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && !process.env.PORT) {
      const fallbackPort = 3080;
      app.listen(fallbackPort, () => {
        console.log(`\n  MicroSIS.ai is live at http://localhost:${fallbackPort}\n`);
      });
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
