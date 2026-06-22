import 'dotenv/config';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from '../config/db.js';
import { initChroma } from '../config/chroma.js';
import { initLocalEmbeddings } from '../services/embedding.service.js';
import User from '../models/User.js';
import Document from '../models/Document.js';
import Asset from '../models/Asset.js';
import Incident from '../models/Incident.js';
import Compliance from '../models/Compliance.js';
import Chat from '../models/Chat.js';
import QueryHistory from '../models/QueryHistory.js';
import Settings from '../models/Settings.js';
import DocumentChunk from '../models/DocumentChunk.js';
import { chunkAndStore } from '../services/vectorStore.service.js';
import { rebuildIntelligenceFromDocuments } from '../services/entityExtraction.service.js';
import logger from '../utils/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(__dirname, '../uploads');
const seedDir = path.join(__dirname, 'data');

const DEMO_PASSWORD = 'demo1234';

const SEED_DOCUMENTS = [
  { name: 'LOTO_Procedure_v4.pdf', asset: 'Pump P101', department: 'Safety', status: 'Indexed', content: 'Lockout/Tagout Procedure per OSHA 1910.147. Applies to Pump P101, P102 and all centrifugal pumps. Required steps: notify affected personnel, shut down equipment, isolate energy sources, apply lockout devices, verify zero energy state before maintenance.' },
  { name: 'Turbine_A_Maintenance_Q3.xlsx', asset: 'Turbine A', department: 'Maintenance', status: 'Indexed', content: 'Q3 Maintenance Log Turbine A. ALS-2 lubrication system calibrated May 15 2023. Vibration readings within tolerance. Bearing housing temperature +2C above baseline noted in September inspection.' },
  { name: 'Chem_Storage_SOP.docx', asset: 'Chemical Storage Unit', department: 'EHS', status: 'Non-Compliant', content: 'Chemical Storage Standard Operating Procedure. Missing secondary containment protocol per EPA 40 CFR 264.175. Spill response contacts outdated. Hazardous material inventory requires quarterly update.' },
  { name: 'Boiler_B201_Inspection.pdf', asset: 'Boiler B201', department: 'Operations', status: 'Indexed', content: 'Boiler B201 Annual Inspection Report. Pressure gauges require calibration per ISO 9001. Safety valve test passed. Combustion efficiency 87%. Recommendation: recalibrate pressure sensors within 30 days.' },
  { name: 'Conveyor_C1_Overhaul_Report.pdf', asset: 'Conveyor C1', department: 'Engineering', status: 'Indexed', content: 'Conveyor C1 Major Overhaul Report. Drive motor bearings replaced. Lubrication interval optimized from 30 to 45 days at 60% load capacity. Belt tension adjusted to specification.' },
  { name: 'Q2_Audit_Report_OSHA.pdf', asset: 'All Assets', department: 'Compliance', status: 'Indexed', content: 'Q2 OSHA Compliance Audit Report. 450 SOPs verified against OSHA 1910 standards. 3 minor findings resolved. Overall compliance score 92%. LOTO procedures fully compliant.' },
  { name: 'Pump_P101_Service_Manual.pdf', asset: 'Pump P101', department: 'Engineering', status: 'Indexed', content: 'Pump P101 Service Manual. Torque specifications: impeller bolt 45 Nm, casing bolt 28 Nm. Seal replacement interval 8000 operating hours. Alignment tolerance 0.05mm.' },
  { name: 'Compressor_C301_Operation_SOP.docx', asset: 'Compressor C301', department: 'Operations', status: 'Indexed', content: 'Compressor C301 Operating Procedure. Startup sequence: verify oil level, open inlet valve, start motor, monitor discharge pressure. Maximum operating pressure 8.5 bar. Emergency shutdown procedure documented.' },
  { name: 'Cooling_Tower_CT401_Inspection.pdf', asset: 'Cooling Tower CT401', department: 'Maintenance', status: 'Indexed', content: 'Cooling Tower CT401 Inspection Report. Fan blade condition good. Water treatment chemical levels within range. Basin cleaning scheduled Q4. Fill media condition acceptable.' },
  { name: 'Boiler_B201_Failure_Report.pdf', asset: 'Boiler B201', department: 'Operations', status: 'Indexed', content: 'INC-2023-891 Boiler B201 Failure Analysis. Root cause: misconfigured automated lubrication system delivering 15% below required volume. September inspection noted +4C temperature anomaly deferred. Corrective action: recalibrate ALS-2 to High-Load Profile B.' },
  { name: 'Welding_HotWork_Permit.pdf', asset: 'All Assets', department: 'Safety', status: 'Non-Compliant', content: 'Hot Work Permit Template. Missing fire watch duration clause per OSHA 1910.252. Requires minimum 30-minute post-work monitoring. Fire extinguisher requirements documented.' },
  { name: 'Pump_P102_Maintenance_Log.xlsx', asset: 'Pump P102', department: 'Maintenance', status: 'Indexed', content: 'Pump P102 Maintenance History. Last seal replacement June 2025. Vibration analysis normal. Flow rate 340 GPM at design head. Next scheduled maintenance September 2026.' },
  { name: 'Turbine_B_Vibration_Report.pdf', asset: 'Turbine B', department: 'Engineering', status: 'Indexed', content: 'Turbine B Vibration Analysis. Axis Y vibration increased 14% over 72 hours. Signature matches April 2022 bearing failure pattern. Recommendation: schedule bearing replacement within 48 hours.' },
  { name: 'Safety_Manual_2026.pdf', asset: 'All Assets', department: 'Safety', status: 'Indexed', content: 'Plant Safety Manual 2026 Edition. Covers PPE requirements, confined space entry, chemical handling, emergency response. References OSHA 1910, ISO 45001. Updated January 2026.' },
  { name: 'ISO_9001_Quality_Plan.docx', asset: 'All Assets', department: 'Compliance', status: 'Indexed', content: 'ISO 9001:2015 Quality Management Plan. Document control procedures, calibration schedule, non-conformance reporting. Internal audit schedule quarterly. Management review annually.' },
  { name: 'EPA_Spill_Response_Plan.pdf', asset: 'Chemical Storage Unit', department: 'EHS', status: 'Indexed', content: 'EPA 40 CFR Spill Prevention and Response Plan. Secondary containment requirements. Spill kit locations documented. Training records for spill response team. Annual drill required.' },
  { name: 'Conveyor_C1_Lubrication_Schedule.xlsx', asset: 'Conveyor C1', department: 'Maintenance', status: 'Indexed', content: 'Conveyor C1 Lubrication Schedule. Chain lubrication every 30 days at full load, 45 days at 60% load. Bearing grease every 90 days. Track alignment check monthly.' },
  { name: 'Boiler_B201_Operating_Procedure.docx', asset: 'Boiler B201', department: 'Operations', status: 'Indexed', content: 'Boiler B201 Operating Procedure. Startup: purge combustion chamber, verify fuel supply, ignite pilot, ramp to operating pressure. Maximum pressure 12 bar. Low water cutoff test weekly.' },
  { name: 'Incident_INC-890_Pump_Leak.pdf', asset: 'Pump P101', department: 'Operations', status: 'Indexed', content: 'INC-890 Pump B Seal Leak Report. Mechanical seal failure detected. Leak rate 2 drops/minute. Root cause: seal face wear beyond tolerance. Corrective: replace mechanical seal assembly.' },
  { name: 'Plant_Emergency_Response_Plan.pdf', asset: 'All Assets', department: 'Safety', status: 'Indexed', content: 'Plant Emergency Response Plan. Evacuation routes, assembly points, emergency contacts. Fire brigade procedures. Medical emergency response. Communication protocols during incidents.' },
  { name: 'Industrial_Equipment_Maintenance_and_Safety_Report_2026.pdf', asset: 'All Assets', department: 'Operations', status: 'Indexed', content: null },
];

const SAMPLE_QUERIES = [
  { query: 'What caused Boiler B201 failure in Q3?', module: 'RCA' },
  { query: 'Show maintenance history of Pump P101', module: 'Copilot' },
  { query: 'What safety procedures apply to chemical storage?', module: 'Compliance' },
  { query: 'Which assets have overdue inspections?', module: 'Assets' },
  { query: 'LOTO procedure for centrifugal pumps', module: 'Copilot' },
  { query: 'Turbine A vibration analysis results', module: 'RCA' },
  { query: 'OSHA compliance status for lockout procedures', module: 'Compliance' },
  { query: 'Compressor C301 startup sequence', module: 'Copilot' },
  { query: 'Cooling tower CT401 maintenance schedule', module: 'Assets' },
  { query: 'EPA spill response requirements', module: 'Compliance' },
];

async function clearDatabase() {
  await Promise.all([
    User.deleteMany({}),
    Document.deleteMany({}),
    DocumentChunk.deleteMany({}),
    Asset.deleteMany({}),
    Incident.deleteMany({}),
    Compliance.deleteMany({}),
    Chat.deleteMany({}),
    QueryHistory.deleteMany({}),
    Settings.deleteMany({}),
  ]);
}

async function seedUsers() {
  const usersData = [
    { name: 'Sarah Jenkins', email: 'admin@industrialbrain.com', password: DEMO_PASSWORD, role: 'Admin', department: 'Operations' },
    { name: 'Marcus Chen', email: 'engineer@industrialbrain.com', password: DEMO_PASSWORD, role: 'Engineer', department: 'Maintenance' },
    { name: 'David Miller', email: 'compliance@industrialbrain.com', password: DEMO_PASSWORD, role: 'Compliance Officer', department: 'Compliance' },
    { name: 'Elena Rostova', email: 'manager@industrialbrain.com', password: DEMO_PASSWORD, role: 'Manager', department: 'Operations' },
  ];

  const users = [];
  for (const data of usersData) {
    let user = await User.findOne({ email: data.email });
    if (!user) {
      user = await User.create(data);
    }
    users.push(user);
  }
  return users;
}

async function seedDocuments(users) {
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.mkdir(seedDir, { recursive: true });

  const docs = [];
  for (const seed of SEED_DOCUMENTS) {
    const filePath = path.join(uploadDir, seed.name.replace(/\.pdf$|\.docx$|\.xlsx$/i, '.txt'));
    let content = seed.content;
    if (!content) {
      try {
        content = await fs.readFile(filePath, 'utf-8');
      } catch {
        content = `${seed.name} indexed placeholder.`;
      }
    } else {
      await fs.writeFile(filePath, content, 'utf-8');
    }

    const doc = await Document.create({
      name: seed.name,
      originalName: seed.name,
      type: seed.name.split('.').pop()?.toUpperCase() || 'PDF',
      mimeType: 'text/plain',
      size: Buffer.byteLength(content),
      filePath,
      asset: seed.asset,
      department: seed.department,
      status: seed.status,
      uploadedBy: users[0]._id,
      aiInsights: {
        summary: content.slice(0, 200),
        complianceNote: seed.status === 'Non-Compliant' ? 'Potential compliance gaps detected.' : 'No compliance gaps detected.',
        linkedAssets: seed.asset === 'All Assets' ? 4 : 1,
        references: content.includes('OSHA') ? ['OSHA 1910'] : [],
      },
    });

    try {
      const chunkCount = await chunkAndStore(doc._id, content, {
        asset: seed.asset,
        department: seed.department,
        documentName: seed.name,
      });
      await Document.findByIdAndUpdate(doc._id, { chunkCount, extractedText: content });
    } catch (err) {
      logger.warn(`Chunking failed for ${seed.name}: ${err.message}`);
    }

    docs.push(doc);
  }
  return docs;
}

async function seedChatsAndQueries(users) {
  const chats = [];
  const chatTitles = ['Boiler B201 failure analysis', 'Pump P101 maintenance history', 'Chemical storage procedures'];

  for (let i = 0; i < 50; i++) {
    const user = users[i % users.length];
    const sample = SAMPLE_QUERIES[i % SAMPLE_QUERIES.length];

    await QueryHistory.create({
      user: user._id,
      userName: user.name,
      query: sample.query,
      module: sample.module,
      answer: 'Analysis complete based on indexed knowledge base documents.',
      status: 'answered',
      createdAt: new Date(Date.now() - i * 3600000 * 2),
    });

    if (i < 3) {
      const chat = await Chat.create({
        user: user._id,
        title: chatTitles[i],
        module: 'Copilot',
        messages: [
          { role: 'user', content: sample.query },
          { role: 'assistant', content: `Based on cross-referencing indexed documents, here is the analysis for "${sample.query}".`, confidence: 92, sources: [{ name: 'Knowledge Base', type: 'Document' }], followups: ['Show related procedures', 'Which assets are affected?'] },
        ],
      });
      chats.push(chat);
    }
  }
  return chats;
}

async function seedSettings() {
  return Settings.create({
    organization: { name: 'Global Manufacturing Inc.', enterpriseId: 'ORG-992-811', plan: 'Enterprise Plan' },
    divisions: [
      { name: 'North America Division', users: 240, plants: 3, active: true },
      { name: 'EMEA Division', users: 120, plants: 2, active: false },
    ],
    confidentialityTiers: [
      { tier: 'Tier 1: Restricted', count: '24 Documents', description: 'Financial audits, proprietary machine schematics.', access: 'Admins, Operations Leaders only' },
      { tier: 'Tier 2: Internal', count: '12,400 Documents', description: 'Maintenance logs, SOPs, safety procedures.', access: 'All authenticated employees' },
    ],
    integrations: [
      { name: 'SharePoint Sync', description: 'Syncs /Engineering/Manuals daily', enabled: true },
      { name: 'SAP Maintenance Module', description: 'Live API Connection', enabled: true },
      { name: 'Legacy Drive (Z:)', description: 'Manual upload only', enabled: false },
    ],
    security: { mfaEnforcement: '100%', failedLogins24h: 3, aiQueriesProcessed: 1204 },
    auditLogs: [
      { user: 'Sarah Jenkins', action: 'Exported Asset Report', target: 'Turbine B Primary Core', success: true, createdAt: new Date(Date.now() - 600000) },
      { user: 'System', action: 'Automated OCR Process', target: '45 new documents indexed', success: true, createdAt: new Date(Date.now() - 3600000) },
      { user: 'David Miller', action: 'Failed Login Attempt', target: 'IP: 192.168.1.45', success: false, createdAt: new Date(Date.now() - 7200000) },
      { user: 'Marcus Chen', action: 'AI Query', target: '"Show Lockout Procedure for Pump 101"', success: true, createdAt: new Date(Date.now() - 14400000) },
      { user: 'Admin', action: 'Modified Role', target: 'Elena Rostova → Compliance Mgr', success: true, createdAt: new Date(Date.now() - 86400000) },
    ],
    graphNodes: [],
    graphEdges: [],
  });
}

async function runSeed() {
  try {
    await connectDB();
    await initChroma();
    await initLocalEmbeddings();

    logger.info('Clearing existing data...');
    await clearDatabase();

    logger.info('Seeding users...');
    const users = await seedUsers();

    logger.info('Seeding documents...');
    await seedDocuments(users);

    logger.info('Extracting intelligence from document corpus...');
    await rebuildIntelligenceFromDocuments();

    logger.info('Seeding chat history and queries...');
    await seedChatsAndQueries(users);

    logger.info('Seeding settings...');
    await seedSettings();

    logger.info('Seed completed successfully!');
    logger.info('Demo credentials: admin@industrialbrain.com / demo1234');
    process.exit(0);
  } catch (error) {
    logger.error(`Seed failed: ${error.message}`);
    process.exit(1);
  }
}

runSeed();
