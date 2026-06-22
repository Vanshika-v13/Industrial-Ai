import Asset from '../models/Asset.js';
import Incident from '../models/Incident.js';
import Document from '../models/Document.js';
import Compliance from '../models/Compliance.js';
import Settings from '../models/Settings.js';
import logger from '../utils/logger.js';

const INDEXED_STATUSES = ['Indexed', 'Non-Compliant'];

const EQUIPMENT_PATTERN =
  /\b((?:Pump|Boiler|Compressor|Conveyor|Turbine|Cooling Tower|Motor|Valve|HVAC|ALS|Panel|Chiller|Unit)\s+[A-Z0-9][\w-]*|ALS-\d+)\b/gi;

const INCIDENT_ID_PATTERN = /\b(INC(?:-\d{4})?-\d+)\b/gi;

const ROOT_CAUSE_PATTERN = /root\s+cause[:\s-]+([^.!\n]+)/gi;

const FAILURE_PATTERN =
  /\b((?:mechanical\s+seal\s+wear|seal\s+face\s+wear|improper\s+lubrication|temperature\s+anomaly|vibration\s+anomaly|bearing\s+failure|pressure\s+spike|seal\s+leak|lubrication\s+system\s+(?:failure|misconfig(?:uration|ured)?)|automated\s+lubrication[^.!\n]{0,80}))\b/gi;

const REGULATION_PATTERN =
  /\b((?:EPA\s+40\s+CFR(?:\s+§?\s*[\d.]+)?|OSHA\s+1910(?:\.\d+)?|ISO\s+(?:9001|45001)(?::\d{4})?|LOTO(?:\s+procedures?)?|PPE\s+requirements?|lockout\/tagout))\b/gi;

const COMPLIANCE_REQUIREMENT_PATTERN =
  /\b((?:secondary\s+containment(?:\s+required)?|quarterly\s+hazardous\s+material\s+inventory|annual\s+emergency\s+response\s+drill|emergency\s+drill(?:s)?\s+required|fire\s+watch\s+duration|spill\s+response(?:\s+plan)?|calibration\s+schedule|training\s+records?))\b/gi;

const TYPE_BY_PREFIX = {
  pump: 'Fluid',
  boiler: 'Pressure',
  compressor: 'Rotary',
  conveyor: 'Mechanical',
  turbine: 'Rotary',
  'cooling tower': 'Cooling',
  motor: 'Electrical',
  valve: 'Pressure',
  hvac: 'Cooling',
  als: 'Mechanical',
  panel: 'Electrical',
  chiller: 'Cooling',
  unit: 'Mechanical',
};

const slugify = (value) =>
  value
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .toUpperCase();

const normalizeAssetName = (raw) => {
  const name = raw.trim().replace(/\s+/g, ' ');
  if (/^als-\d+$/i.test(name)) return name.toUpperCase();
  return name
    .split(' ')
    .map((part, i) => {
      if (/^als-\d+$/i.test(part)) return part.toUpperCase();
      if (i === 0) return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
      return part.toUpperCase() === part ? part : part.toUpperCase();
    })
    .join(' ');
};

const isValidAssetName = (name) => {
  if (!name || name.length > 35) return false;
  if (/relationship|graph|knowledge|requirements|compliance|failure type|maintenance date|inspection date|executive summary|system:/i.test(name)) {
    return false;
  }
  const parts = name.toLowerCase().split(/\s+/);
  const invalidTokens = new Set(['lubrication', 'circuits', 'maintenance', 'inspection', 'activity', 'procedure', 'requirements']);
  if (parts.length > 1 && invalidTokens.has(parts[parts.length - 1])) return false;
  return /^(?:Pump|Boiler|Compressor|Conveyor|Turbine|Cooling Tower|Motor|Valve|HVAC|ALS|Panel|Chiller|Unit|Chemical Storage Unit)\b/i.test(name)
    || /^[A-Z]{2,4}-\d+$/i.test(name);
};

const assetCodeFromName = (name) => {
  const match = name.match(/([A-Z]{1,4}-?\d+[A-Z]?|[A-Z]\d+)$/i);
  if (match) return match[1].toUpperCase().replace('-', '');
  const parts = name.split(/\s+/);
  return slugify(parts[parts.length - 1] || name).slice(0, 12);
};

const inferAssetType = (name) => {
  const lower = name.toLowerCase();
  for (const [prefix, type] of Object.entries(TYPE_BY_PREFIX)) {
    if (lower.startsWith(prefix)) return type;
  }
  return 'Mechanical';
};

const parseDateFromText = (text) => {
  const iso = text.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
  if (iso) return new Date(iso[1]);
  const monthYear = text.match(/\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+20\d{2}\b/i);
  if (monthYear) return new Date(monthYear[0]);
  return null;
};

const severityFromText = (text) => {
  const lower = text.toLowerCase();
  if (/(critical|seized|shutdown|arc flash)/.test(lower)) return 'Critical';
  if (/(high|seal leak|overheat|failure analysis)/.test(lower)) return 'High';
  if (/(medium|warning|deferred|anomaly)/.test(lower)) return 'Medium';
  return 'Low';
};

const riskFromSeverity = (severity) => {
  const map = { Critical: 94, High: 82, Medium: 58, Low: 28 };
  return map[severity] || 50;
};

const riskLevelFromScore = (score) => {
  if (score >= 85) return 'Critical';
  if (score >= 70) return 'High';
  if (score >= 45) return 'Medium';
  return 'Low';
};

const healthFromRisk = (riskScore) => Math.max(20, 100 - Math.round(riskScore * 0.55));

const uniquePush = (arr, item, keyFn) => {
  const key = keyFn(item);
  if (!arr.some((existing) => keyFn(existing) === key)) {
    arr.push(item);
  }
};

export const extractEntitiesFromText = (text, documentMeta = {}) => {
  const content = text || '';
  const lower = content.toLowerCase();
  const assets = [];
  const incidents = [];
  const failures = [];
  const regulations = [];
  const requirements = [];
  const relationships = [];

  let match;
  const assetSet = new Set();

  EQUIPMENT_PATTERN.lastIndex = 0;
  while ((match = EQUIPMENT_PATTERN.exec(content)) !== null) {
    const name = normalizeAssetName(match[1]);
    if (!isValidAssetName(name)) continue;
    const key = name.toLowerCase();
    if (assetSet.has(key)) continue;
    assetSet.add(key);

    const code = assetCodeFromName(name);
    const hasFailure = /failure|leak|wear|anomaly|misconfig|deferred|incident|root cause/i.test(content);
    const severity = severityFromText(content);
    const riskScore = hasFailure ? riskFromSeverity(severity) : Math.max(24, riskFromSeverity('Low') - 10);

    uniquePush(
      assets,
      {
        name,
        code,
        type: inferAssetType(name),
        riskScore,
        riskLevel: riskLevelFromScore(riskScore),
        healthScore: healthFromRisk(riskScore),
        status: 'Operational',
        location: documentMeta.department ? `${documentMeta.department} Zone` : 'Plant',
        maintenanceRecords: [],
        inspectionRecords: [],
        recommendations: [],
        sourceDocument: documentMeta.documentName,
      },
      (a) => a.name.toLowerCase(),
    );
  }

  if (documentMeta.asset && documentMeta.asset !== 'All Assets') {
    const name = normalizeAssetName(documentMeta.asset);
    if (isValidAssetName(name) && !assetSet.has(name.toLowerCase())) {
      assetSet.add(name.toLowerCase());
      uniquePush(
        assets,
        {
          name,
          code: assetCodeFromName(name),
          type: inferAssetType(name),
          riskScore: 45,
          riskLevel: 'Medium',
          healthScore: 75,
          status: 'Operational',
          location: documentMeta.department ? `${documentMeta.department} Zone` : 'Plant',
          maintenanceRecords: [],
          inspectionRecords: [],
          recommendations: [],
          sourceDocument: documentMeta.documentName,
        },
        (a) => a.name.toLowerCase(),
      );
    }
  }

  ROOT_CAUSE_PATTERN.lastIndex = 0;
  while ((match = ROOT_CAUSE_PATTERN.exec(content)) !== null) {
    const cause = match[1].trim();
    uniquePush(failures, { name: cause, type: 'failure' }, (f) => f.name.toLowerCase());
  }

  FAILURE_PATTERN.lastIndex = 0;
  while ((match = FAILURE_PATTERN.exec(content)) !== null) {
    const name = match[1].trim().replace(/\s+/g, ' ');
    uniquePush(failures, { name, type: 'failure' }, (f) => f.name.toLowerCase());
  }

  INCIDENT_ID_PATTERN.lastIndex = 0;
  const incidentIds = [...content.matchAll(INCIDENT_ID_PATTERN)].map((m) => m[1].toUpperCase());

  const titleFromContent = () => {
    if (/seal leak|seal failure/i.test(content)) return 'Seal Failure';
    if (/failure analysis/i.test(content)) return 'Equipment Failure Analysis';
    if (/pressure spike/i.test(content)) return 'Pressure Anomaly';
    if (/vibration/i.test(content)) return 'Vibration Anomaly';
    if (/overheat/i.test(content)) return 'Overheat Alarm';
    return 'Operational Incident';
  };

  const assetSections = [...content.matchAll(/Asset:\s*([^\n]+)\n([\s\S]*?)(?=\nAsset:|\nSystem:|\nCompliance|\nKnowledge Graph|\nRegulatory|$)/gi)];
  assetSections.forEach((section, index) => {
    const assetName = normalizeAssetName(section[1].trim());
    if (!isValidAssetName(assetName)) return;
    const body = section[2];
    const sectionFailure = body.match(/failure type[:\s-]+([^.!\n]+)/i)?.[1]?.trim();
    const sectionRootCause = body.match(/root\s+cause[:\s-]+([^.!\n]+)/i)?.[1]?.trim();
    if (!sectionFailure && !sectionRootCause) return;

    const incidentId = body.match(INCIDENT_ID_PATTERN)?.[1]?.toUpperCase()
      || `INC-${assetCodeFromName(assetName)}-${index + 1}`;
    uniquePush(
      incidents,
      {
        incidentId,
        title: `${assetName} — ${sectionFailure || 'Operational Incident'}`,
        description: body.trim().slice(0, 400),
        assetName,
        severity: severityFromText(body),
        status: 'Open',
        detectedAt: parseDateFromText(body) || documentMeta.createdAt || new Date(),
        rootCause: sectionRootCause || sectionFailure,
        riskScore: riskFromSeverity(severityFromText(body)),
        aiConfidence: 86,
        contributingFactors: failures.slice(0, 3).map((f) => f.name),
        correctiveActions: extractActionLines(body, 'corrective'),
        preventiveActions: extractActionLines(body, 'preventive'),
        evidence: [{
          title: documentMeta.documentName || 'Source Document',
          date: documentMeta.createdAt || new Date(),
          body: sectionRootCause || sectionFailure,
          type: 'Document',
        }],
        sourceDocument: documentMeta.documentName,
      },
      (i) => i.incidentId,
    );
  });

  const isIncidentDocument =
    incidentIds.length > 0 ||
    /failure analysis|seal leak|seal failure|incident report|equipment failure|pressure spike|vibration anomaly|overheat alarm/i.test(
      content,
    ) ||
    (/\broot\s+cause\b/i.test(content) && /failure|leak|wear|anomaly|misconfig|deferred|shutdown/i.test(content));

  if (isIncidentDocument && !assetSections.length) {
    const incidentId = incidentIds[0] || `INC-${slugify(documentMeta.documentName || 'DOC').slice(0, 8)}`;
    const rootCauseMatch = [...content.matchAll(ROOT_CAUSE_PATTERN)][0];
    const rootCause = rootCauseMatch?.[1]?.trim() || failures[0]?.name || null;
    const assetName =
      assets[0]?.name ||
      (documentMeta.asset && documentMeta.asset !== 'All Assets' ? normalizeAssetName(documentMeta.asset) : 'Unknown Asset');
    const severity = severityFromText(content);

    uniquePush(
      incidents,
      {
        incidentId,
        title: `${assetName} — ${titleFromContent()}`,
        description: content.slice(0, 400).trim(),
        assetName,
        severity,
        status: /resolved|closed/i.test(content) ? 'Resolved' : 'Open',
        detectedAt: parseDateFromText(content) || documentMeta.createdAt || new Date(),
        rootCause,
        riskScore: riskFromSeverity(severity),
        aiConfidence: rootCause ? 88 : 72,
        contributingFactors: failures.slice(0, 3).map((f) => f.name),
        correctiveActions: extractActionLines(content, 'corrective'),
        preventiveActions: extractActionLines(content, 'preventive'),
        evidence: [
          {
            title: documentMeta.documentName || 'Source Document',
            date: documentMeta.createdAt || new Date(),
            body: rootCause || content.slice(0, 280),
            type: /inspection/i.test(content) ? 'Inspection' : /maintenance|overhaul|log/i.test(content) ? 'Maintenance' : 'Document',
          },
        ],
        sourceDocument: documentMeta.documentName,
      },
      (i) => i.incidentId,
    );
  }

  REGULATION_PATTERN.lastIndex = 0;
  while ((match = REGULATION_PATTERN.exec(content)) !== null) {
    uniquePush(regulations, { name: match[1].trim(), type: 'regulation' }, (r) => r.name.toLowerCase());
  }

  COMPLIANCE_REQUIREMENT_PATTERN.lastIndex = 0;
  while ((match = COMPLIANCE_REQUIREMENT_PATTERN.exec(content)) !== null) {
    uniquePush(requirements, { name: match[1].trim(), type: 'requirement' }, (r) => r.name.toLowerCase());
  }

  const failureTypeMatches = [...content.matchAll(/failure type[:\s-]+([^.!\n]+)/gi)];
  failureTypeMatches.forEach((m) => {
    uniquePush(failures, { name: m[1].trim(), type: 'failure' }, (f) => f.name.toLowerCase());
  });

  const arrowRelations = [
    ...content.matchAll(
      /((?:Pump|Boiler|ALS|Compressor|Turbine|Conveyor|Motor|Valve|HVAC)\s+[A-Z0-9-]+|[A-Z]{2,4}-\d+)\s*(?:→|->)\s*([^→\n.]{3,60})/gi,
    ),
  ];
  arrowRelations.forEach((m) => {
    const source = normalizeAssetName(m[1].trim());
    const target = m[2].trim().replace(/\s+/g, ' ');
    if (!isValidAssetName(source)) return;
    relationships.push({ source, target, label: 'Related To', type: 'incident' });
    if (!assetSet.has(source.toLowerCase())) {
      assetSet.add(source.toLowerCase());
      uniquePush(
        assets,
        {
          name: source,
          code: assetCodeFromName(source),
          type: inferAssetType(source),
          riskScore: 58,
          riskLevel: 'Medium',
          healthScore: 72,
          status: 'Operational',
          location: documentMeta.department ? `${documentMeta.department} Zone` : 'Plant',
          maintenanceRecords: [],
          inspectionRecords: [],
          recommendations: [],
          sourceDocument: documentMeta.documentName,
        },
        (a) => a.name.toLowerCase(),
      );
    }
    if (target.length <= 60) {
      uniquePush(failures, { name: target, type: 'failure' }, (f) => f.name.toLowerCase());
    }
  });

  if (/missing|non-?compliant|outdated|requires? (?:quarterly|annual)/i.test(content)) {
    const gapMatch = content.match(/(?:missing|requires?|outdated)\s+([^.!\n]{10,120})/i);
    if (gapMatch) {
      uniquePush(
        requirements,
        { name: gapMatch[1].trim(), type: 'gap', status: 'Fail' },
        (r) => r.name.toLowerCase(),
      );
    }
  }

  assets.forEach((asset) => {
    regulations.forEach((reg) => {
      if (lower.includes(asset.name.toLowerCase()) && lower.includes(reg.name.toLowerCase().slice(0, 8))) {
        relationships.push({ source: asset.name, target: reg.name, label: 'Governed By', type: 'compliance' });
      }
    });

    if (documentMeta.documentName) {
      relationships.push({
        source: asset.name,
        target: documentMeta.documentName,
        label: /procedure|sop|manual/i.test(documentMeta.documentName) ? 'Has Procedure' : 'Referenced In',
        type: 'document',
      });
    }
  });

  failures.slice(0, 12).forEach((failure) => {
    const relatedAsset = assets.find((asset) => {
      const assetIndex = lower.indexOf(asset.name.toLowerCase());
      const failureIndex = lower.indexOf(failure.name.toLowerCase().slice(0, 20));
      return assetIndex !== -1 && failureIndex !== -1 && Math.abs(assetIndex - failureIndex) < 500;
    });
    if (relatedAsset) {
      relationships.push({ source: relatedAsset.name, target: failure.name, label: 'Experienced', type: 'incident' });
    }
  });

  failures.forEach((failure) => {
    const relatedSystem = assets.find((a) => /als|lubrication|seal/i.test(a.name) || /lubrication|als/i.test(failure.name));
    if (relatedSystem && relatedSystem.name !== failure.name) {
      relationships.push({ source: relatedSystem.name, target: failure.name, label: 'Related To', type: 'maintenance' });
    }
  });

  if (/maintenance|overhaul|lubrication schedule|inspection report/i.test(content) && assets[0]) {
    const activity = /inspection/i.test(content) ? 'Inspection Activity' : 'Maintenance Activity';
    relationships.push({ source: assets[0].name, target: activity, label: 'Has Record', type: 'maintenance' });
  }

  if (/recommendation/i.test(content)) {
    const recMatch = content.match(/recommendation[:\s-]+([^.!\n]+)/i);
    if (recMatch && assets[0]) {
      assets[0].recommendations.push(recMatch[1].trim());
    }
  }

  if (/inspection/i.test(content)) {
    assets.forEach((asset) => {
      asset.inspectionRecords.push({
        title: `Inspection — ${documentMeta.documentName || asset.name}`,
        date: parseDateFromText(content) || new Date(),
        findings: content.slice(0, 200),
        status: /deferred|warning|anomaly/i.test(content) ? 'Warning' : 'Pass',
      });
    });
  }

  if (/maintenance|overhaul|service manual|lubrication/i.test(content)) {
    assets.forEach((asset) => {
      asset.maintenanceRecords.push({
        title: `Maintenance — ${documentMeta.documentName || asset.name}`,
        date: parseDateFromText(content) || new Date(),
        description: content.slice(0, 200),
      });
    });
  }

  return { assets, incidents, failures, regulations, requirements, relationships };
};

const extractActionLines = (text, kind) => {
  const pattern = new RegExp(`${kind}(?:\\s+action)?[:\\s-]+([^.!\\n]+)`, 'gi');
  const actions = [];
  let m;
  while ((m = pattern.exec(text)) !== null) {
    actions.push(m[1].trim());
  }
  return actions.slice(0, 4);
};

const mergeAssets = (target, incoming) => {
  incoming.forEach((asset) => {
    const existing = target.find((a) => a.name.toLowerCase() === asset.name.toLowerCase());
    if (!existing) {
      target.push({ ...asset });
      return;
    }
    existing.riskScore = Math.max(existing.riskScore, asset.riskScore);
    existing.riskLevel = riskLevelFromScore(existing.riskScore);
    existing.healthScore = healthFromRisk(existing.riskScore);
    existing.maintenanceRecords.push(...asset.maintenanceRecords);
    existing.inspectionRecords.push(...asset.inspectionRecords);
    existing.recommendations.push(...asset.recommendations);
  });
};

const mergeIncidents = (target, incoming) => {
  incoming.forEach((inc) => {
    const existing = target.find((i) => i.incidentId === inc.incidentId);
    if (!existing) {
      target.push({ ...inc });
      return;
    }
    if (!existing.rootCause && inc.rootCause) existing.rootCause = inc.rootCause;
    existing.contributingFactors = [...new Set([...(existing.contributingFactors || []), ...(inc.contributingFactors || [])])];
    existing.correctiveActions = [...new Set([...(existing.correctiveActions || []), ...(inc.correctiveActions || [])])];
    existing.preventiveActions = [...new Set([...(existing.preventiveActions || []), ...(inc.preventiveActions || [])])];
    existing.evidence = [...(existing.evidence || []), ...(inc.evidence || [])];
  });
};

export const extractFromDocumentCorpus = (documents) => {
  const assets = [];
  const incidents = [];
  const failures = [];
  const regulations = [];
  const requirements = [];
  const relationships = [];
  const docNodes = [];

  documents.forEach((doc) => {
    const text = doc.extractedText || '';
    if (!text.trim()) return;

    const extracted = extractEntitiesFromText(text, {
      documentName: doc.name,
      asset: doc.asset,
      department: doc.department,
      createdAt: doc.createdAt,
    });

    mergeAssets(assets, extracted.assets);
    mergeIncidents(incidents, extracted.incidents);
    extracted.failures.forEach((f) => uniquePush(failures, f, (x) => x.name.toLowerCase()));
    extracted.regulations.forEach((r) => uniquePush(regulations, r, (x) => x.name.toLowerCase()));
    extracted.requirements.forEach((r) => uniquePush(requirements, r, (x) => x.name.toLowerCase()));
    extracted.relationships.forEach((r) => relationships.push(r));

    docNodes.push({
      id: `DOC-${doc._id}`,
      name: doc.name.replace(/\.[^.]+$/, ''),
      group: /procedure|sop|manual|plan/i.test(doc.name) ? 'maintenance' : 'document',
      val: 12,
      details: doc.aiInsights?.summary || `${doc.type} — ${doc.department}`,
      refId: doc._id,
      refModel: 'Document',
    });
  });

  return { assets, incidents, failures, regulations, requirements, relationships, docNodes };
};

const buildGraph = ({ assets, incidents, failures, regulations, requirements, relationships, docNodes }) => {
  const nodes = [];
  const edges = [];
  const nodeIds = new Set();

  const addNode = (node) => {
    const id = node.id || slugify(node.name);
    if (nodeIds.has(id)) return id;
    nodeIds.add(id);
    nodes.push({ ...node, id });
    return id;
  };

  assets.forEach((asset) => {
    addNode({
      id: asset.code,
      name: asset.name,
      group: 'equipment',
      val: asset.riskScore > 70 ? 28 : 20,
      details: `${asset.type} — Risk ${asset.riskLevel}, Health ${asset.healthScore}/100`,
    });
  });

  failures.forEach((failure) => {
    addNode({
      id: slugify(failure.name),
      name: failure.name,
      group: 'incident',
      val: 16,
      details: 'Failure mode extracted from indexed documents',
    });
  });

  regulations.forEach((reg) => {
    addNode({
      id: slugify(reg.name),
      name: reg.name,
      group: 'compliance',
      val: 14,
      details: 'Regulatory reference from document corpus',
    });
  });

  requirements.forEach((req) => {
    addNode({
      id: slugify(req.name),
      name: req.name,
      group: 'compliance',
      val: 12,
      details: req.status === 'Fail' ? 'Compliance gap identified' : 'Compliance requirement',
    });
  });

  incidents.forEach((inc) => {
    addNode({
      id: inc.incidentId,
      name: inc.title,
      group: 'incident',
      val: 18,
      details: inc.rootCause || inc.description?.slice(0, 120) || inc.severity,
    });
  });

  docNodes.forEach((doc) => addNode(doc));

  relationships.forEach((rel) => {
    const sourceId =
      assets.find((a) => a.name === rel.source)?.code ||
      slugify(rel.source);
    const targetAsset = assets.find((a) => a.name === rel.target);
    const targetId = targetAsset?.code || slugify(rel.target);
    if (nodeIds.has(sourceId) && nodeIds.has(targetId)) {
      edges.push({ source: sourceId, target: targetId, label: rel.label, type: rel.type || 'related' });
    }
  });

  incidents.forEach((inc) => {
    const asset = assets.find((a) => a.name === inc.assetName);
    if (asset && nodeIds.has(asset.code) && nodeIds.has(inc.incidentId)) {
      edges.push({ source: asset.code, target: inc.incidentId, label: 'Involved In', type: 'incident' });
    }
    if (inc.rootCause) {
      const failureId = slugify(inc.rootCause);
      if (nodeIds.has(failureId) && nodeIds.has(inc.incidentId)) {
        edges.push({ source: inc.incidentId, target: failureId, label: 'Root Cause', type: 'incident' });
      }
    }
  });

  return { nodes, edges };
};

const buildComplianceSnapshot = (documents, extracted) => {
  const { regulations, requirements, relationships } = extracted;
  const nonCompliantDocs = documents.filter((d) => d.status === 'Non-Compliant');
  const gaps = requirements.filter((r) => r.status === 'Fail' || r.type === 'gap');

  const frameworks = [];
  const regGroups = {
    OSHA: { name: 'OSHA 1910 — General Industry Safety', hits: 0, fails: 0 },
    ISO: { name: 'ISO 9001:2015 — Quality Management', hits: 0, fails: 0 },
    EPA: { name: 'EPA 40 CFR — Environmental Compliance', hits: 0, fails: 0 },
  };

  regulations.forEach((reg) => {
    const lower = reg.name.toLowerCase();
    if (lower.includes('osha') || lower.includes('loto')) regGroups.OSHA.hits += 1;
    if (lower.includes('iso')) regGroups.ISO.hits += 1;
    if (lower.includes('epa')) regGroups.EPA.hits += 1;
  });

  requirements.forEach((req) => {
    const lower = req.name.toLowerCase();
    if (/spill|inventory|containment|epa|drill/.test(lower)) regGroups.EPA.hits += 1;
    if (/loto|ppe|lockout|osha|fire watch/.test(lower)) regGroups.OSHA.hits += 1;
    if (/calibration|quality|iso/.test(lower)) regGroups.ISO.hits += 1;
    if (req.status === 'Fail') {
      if (/epa|containment|inventory|drill/.test(lower)) regGroups.EPA.fails += 1;
      if (/loto|ppe|osha|fire/.test(lower)) regGroups.OSHA.fails += 1;
      if (/iso|calibration/.test(lower)) regGroups.ISO.fails += 1;
    }
  });

  Object.values(regGroups).forEach((fw) => {
    if (fw.hits === 0) return;
    const score = Math.max(55, 100 - fw.fails * 12 - nonCompliantDocs.length * 5);
    frameworks.push({
      name: fw.name,
      score,
      status: score >= 85 ? 'Pass' : score >= 70 ? 'Warning' : 'Fail',
    });
  });

  const missingRequirements = gaps.map((gap) => ({
    document: gap.sourceDocument || documents.find((d) => d.status === 'Non-Compliant')?.name || 'Indexed Document',
    issue: gap.name,
    framework: /epa|containment|inventory|drill/i.test(gap.name)
      ? 'EPA 40 CFR'
      : /loto|ppe|osha|fire/i.test(gap.name)
        ? 'OSHA 1910'
        : 'ISO 9001:2015',
  }));

  requirements
    .filter((r) => r.type === 'requirement')
    .slice(0, 5)
    .forEach((req) => {
      if (missingRequirements.some((m) => m.issue.toLowerCase() === req.name.toLowerCase())) return;
      missingRequirements.push({
        document: 'Document corpus',
        issue: req.name,
        framework: /epa|inventory|drill|containment/i.test(req.name)
          ? 'EPA 40 CFR'
          : /loto|ppe|lockout|fire/i.test(req.name)
            ? 'OSHA 1910'
            : 'ISO 9001:2015',
      });
    });

  const riskAreas = [];
  if (gaps.length) {
    riskAreas.push({
      area: 'Regulatory Gaps',
      description: `${gaps.length} compliance gap(s) identified across indexed documents.`,
      severity: gaps.length > 2 ? 'High' : 'Medium',
    });
  }
  if (nonCompliantDocs.length) {
    riskAreas.push({
      area: 'Non-Compliant Documents',
      description: `${nonCompliantDocs.length} document(s) flagged during indexing.`,
      severity: 'High',
    });
  }

  const recentScans = documents.slice(0, 8).map((doc) => ({
    document: doc._id,
    documentName: doc.name,
    framework:
      doc.department === 'EHS' || /epa|spill|containment/i.test(doc.extractedText || '')
        ? 'EPA 40 CFR'
        : doc.department === 'Compliance' || /osha|loto|safety manual/i.test(doc.extractedText || '')
          ? 'OSHA 1910'
          : 'ISO 9001:2015',
    findings:
      doc.status === 'Non-Compliant'
        ? `${(doc.extractedText || '').match(/missing|outdated/gi)?.length || 1} gap(s) found`
        : doc.aiInsights?.complianceNote?.includes('gaps')
          ? 'Potential gaps'
          : 'Requirements mapped',
    status: doc.status === 'Non-Compliant' ? 'Fail' : doc.aiInsights?.complianceNote?.includes('gaps') ? 'Warning' : 'Pass',
  }));

  const overallScore =
    frameworks.length > 0
      ? Math.round(frameworks.reduce((sum, f) => sum + f.score, 0) / frameworks.length)
      : Math.max(0, 100 - gaps.length * 8 - nonCompliantDocs.length * 10);

  return {
    title: `Document Intelligence — ${new Date().toLocaleDateString()}`,
    overallScore,
    auditReadiness: overallScore >= 85 ? 'High' : overallScore >= 70 ? 'Medium' : 'Low',
    activeRiskAreas: riskAreas.length,
    missingRequirementsCount: missingRequirements.length,
    frameworks,
    missingRequirements,
    riskAreas,
    recentScans,
    requirementCount: requirements.length,
  };
};

export const rebuildIntelligenceFromDocuments = async () => {
  const documents = await Document.find({
    status: { $in: INDEXED_STATUSES },
    extractedText: { $exists: true, $ne: '' },
  }).sort({ createdAt: -1 });

  if (!documents.length) {
    await Promise.all([
      Asset.deleteMany({}),
      Incident.deleteMany({}),
      Compliance.deleteMany({}),
      Settings.findOneAndUpdate({}, { graphNodes: [], graphEdges: [] }, { upsert: true }),
    ]);
    logger.info('[Assets] Extracted 0 assets');
    logger.info('[RCA] Generated 0 incidents');
    logger.info('[Graph] Generated 0 nodes and 0 edges');
    logger.info('[Compliance] Generated 0 requirements');
    return { assetCount: 0, incidentCount: 0, nodeCount: 0, edgeCount: 0, requirementCount: 0 };
  }

  const extracted = extractFromDocumentCorpus(documents);
  const graph = buildGraph(extracted);
  const complianceSnapshot = buildComplianceSnapshot(documents, extracted);

  await Asset.deleteMany({});
  await Incident.deleteMany({});

  const assetDocs = [];
  for (const asset of extracted.assets) {
    const relatedDocIds = documents
      .filter(
        (d) =>
          (d.extractedText || '').toLowerCase().includes(asset.name.toLowerCase()) ||
          d.asset === asset.name,
      )
      .map((d) => d._id);

    assetDocs.push(
      await Asset.create({
        name: asset.name,
        code: asset.code,
        type: asset.type,
        location: asset.location,
        healthScore: asset.healthScore,
        riskLevel: asset.riskLevel,
        riskScore: asset.riskScore,
        status: asset.status,
        maintenanceRecords: asset.maintenanceRecords,
        inspectionRecords: asset.inspectionRecords,
        documents: relatedDocIds,
        lastInspection: asset.inspectionRecords[0]?.date,
        nextMaintenance: asset.maintenanceRecords[0]?.date,
      }),
    );
  }

  const assetByName = Object.fromEntries(assetDocs.map((a) => [a.name.toLowerCase(), a]));

  for (const inc of extracted.incidents) {
    const asset = assetByName[inc.assetName?.toLowerCase()];
    const relatedDocs = documents
      .filter((d) => (d.extractedText || '').includes(inc.incidentId) || d.name === inc.sourceDocument)
      .map((d) => d._id);

    const created = await Incident.create({
      incidentId: inc.incidentId,
      title: inc.title,
      description: inc.description,
      asset: asset?._id,
      assetName: inc.assetName,
      severity: inc.severity,
      status: inc.status,
      detectedAt: inc.detectedAt,
      rootCause: inc.rootCause,
      evidence: inc.evidence,
      contributingFactors: inc.contributingFactors,
      correctiveActions: inc.correctiveActions,
      preventiveActions: inc.preventiveActions,
      riskScore: inc.riskScore,
      aiConfidence: inc.aiConfidence,
      relatedDocuments: relatedDocs,
    });

    if (asset) {
      await Asset.findByIdAndUpdate(asset._id, { $addToSet: { incidents: created._id } });
    }
  }

  await Compliance.deleteMany({});
  await Compliance.create(complianceSnapshot);

  await Settings.findOneAndUpdate(
    {},
    { graphNodes: graph.nodes, graphEdges: graph.edges },
    { upsert: true },
  );

  logger.info(`[Assets] Extracted ${assetDocs.length} assets`);
  logger.info(`[RCA] Generated ${extracted.incidents.length} incidents`);
  logger.info(`[Graph] Generated ${graph.nodes.length} nodes and ${graph.edges.length} edges`);
  logger.info(`[Compliance] Generated ${complianceSnapshot.requirementCount ?? complianceSnapshot.missingRequirementsCount} requirements`);

  return {
    assetCount: assetDocs.length,
    incidentCount: extracted.incidents.length,
    nodeCount: graph.nodes.length,
    edgeCount: graph.edges.length,
    requirementCount: complianceSnapshot.missingRequirementsCount,
  };
};

export default {
  extractEntitiesFromText,
  extractFromDocumentCorpus,
  rebuildIntelligenceFromDocuments,
};
