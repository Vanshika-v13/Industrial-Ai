import Incident from '../models/Incident.js';
import Document from '../models/Document.js';
import { searchSimilarChunks } from '../services/vectorStore.service.js';
import { generateLLMResponse } from '../services/llm.service.js';

export const analyzeRootCause = async (incidentId, options = {}) => {
  const incident = await Incident.findById(incidentId).populate('asset').populate('relatedDocuments');
  if (!incident) throw new Error('Incident not found');

  const searchQuery = `${incident.title} ${incident.description || ''} ${incident.assetName || ''} ${incident.rootCause || ''}`;
  const chunks = await searchSimilarChunks(searchQuery, 8);
  const context = chunks.map((c) => c.content).join('\n---\n');

  const maintenanceDocs = await Document.find({
    $or: [
      { asset: incident.assetName },
      { name: /maintenance|overhaul|log|service manual/i },
      { extractedText: { $regex: incident.assetName || incident.title, $options: 'i' } },
    ],
    status: { $in: ['Indexed', 'Non-Compliant'] },
  }).limit(5);

  const inspectionDocs = await Document.find({
    $or: [
      { name: /inspection|failure|incident/i },
      { extractedText: { $regex: incident.assetName || 'inspection', $options: 'i' } },
    ],
    status: { $in: ['Indexed', 'Non-Compliant'] },
  }).limit(5);

  const prompt = `Perform root cause analysis for this industrial incident using ONLY the provided context:

Incident ID: ${incident.incidentId}
Title: ${incident.title}
Description: ${incident.description || 'N/A'}
Asset: ${incident.assetName || 'Unknown'}
Severity: ${incident.severity}

Analyze patterns across incident reports, maintenance logs, and inspection reports.
Provide: root cause, evidence trail, contributing factors, corrective actions, and preventive actions.`;

  const llmResponse = await generateLLMResponse(prompt, {
    context,
    systemPrompt: 'You are an expert industrial RCA analyst. Use only evidence from the provided context. Structure your response with root cause, evidence, and actionable recommendations.',
  });

  const rootCause =
    incident.rootCause ||
    extractSection(llmResponse, 'root cause') ||
    extractRootCauseFromContext(context) ||
    (chunks[0] ? chunks[0].content.slice(0, 240) : 'Insufficient indexed document evidence for root cause determination.');

  const evidence = buildEvidence(incident, maintenanceDocs, inspectionDocs, chunks);
  const contributingFactors =
    incident.contributingFactors?.length
      ? incident.contributingFactors
      : extractListFromContext(context, /(?:contributing factor|factor)[:\s-]+([^.!\n]+)/gi).slice(0, 5);

  const correctiveActions =
    incident.correctiveActions?.length
      ? incident.correctiveActions
      : extractListFromContext(context, /corrective(?:\s+action)?[:\s-]+([^.!\n]+)/gi).slice(0, 4);

  const preventiveActions =
    incident.preventiveActions?.length
      ? incident.preventiveActions
      : extractListFromContext(context, /preventive(?:\s+action)?[:\s-]+([^.!\n]+)/gi).slice(0, 4);

  return {
    incident: {
      id: incident._id,
      incidentId: incident.incidentId,
      title: incident.title,
      assetName: incident.assetName,
      severity: incident.severity,
      detectedAt: incident.detectedAt,
      riskScore: incident.riskScore ?? 0,
      aiConfidence: incident.aiConfidence ?? (incident.rootCause ? 85 : 0),
    },
    rootCause,
    evidence,
    contributingFactors,
    correctiveActions,
    preventiveActions,
    analysis: llmResponse,
  };
};

const extractSection = (text, keyword) => {
  const regex = new RegExp(`${keyword}[\\s:]*([^\\n]+)`, 'i');
  const match = text.match(regex);
  return match?.[1]?.trim();
};

const extractRootCauseFromContext = (context) => {
  const match = context.match(/root\s+cause[:\s-]+([^.!\n]+)/i);
  return match?.[1]?.trim();
};

const extractListFromContext = (context, pattern) => {
  const items = [];
  let m;
  while ((m = pattern.exec(context)) !== null) {
    items.push(m[1].trim());
  }
  return items;
};

const buildEvidence = (incident, maintenanceDocs, inspectionDocs, chunks) => {
  if (incident.evidence?.length) {
    return incident.evidence.map((e) => ({
      icon: e.type || 'Document',
      title: e.title,
      date: e.date,
      body: e.body,
      type: e.type,
    }));
  }

  const evidence = [];

  maintenanceDocs.slice(0, 2).forEach((doc) => {
    evidence.push({
      icon: 'Maintenance',
      title: `Maintenance Log: ${doc.name.replace(/\.[^.]+$/, '')}`,
      date: doc.createdAt,
      body: doc.extractedText?.slice(0, 280) || doc.aiInsights?.summary || 'Maintenance record from indexed documents.',
      type: 'Maintenance',
    });
  });

  inspectionDocs.slice(0, 2).forEach((doc) => {
    evidence.push({
      icon: 'Inspection',
      title: `Inspection Report: ${doc.name.replace(/\.[^.]+$/, '')}`,
      date: doc.createdAt,
      body: doc.extractedText?.slice(0, 280) || doc.aiInsights?.summary || 'Inspection record from indexed documents.',
      type: 'Inspection',
    });
  });

  if (incident.description) {
    evidence.push({
      icon: 'Incident',
      title: `Incident: ${incident.title}`,
      date: incident.detectedAt,
      body: incident.description,
      type: 'Incident',
    });
  }

  if (!evidence.length && chunks.length) {
    evidence.push({
      icon: 'Document',
      title: chunks[0].documentName || 'Knowledge Base Reference',
      date: new Date(),
      body: chunks[0].content.slice(0, 300),
      type: 'Document',
    });
  }

  return evidence;
};

export default { analyzeRootCause };
