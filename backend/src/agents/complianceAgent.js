import Compliance from '../models/Compliance.js';
import Document from '../models/Document.js';
import { searchSimilarChunks } from '../services/vectorStore.service.js';
import { generateLLMResponse } from '../services/llm.service.js';
import { rebuildIntelligenceFromDocuments } from '../services/entityExtraction.service.js';
import logger from '../utils/logger.js';

export const analyzeCompliance = async (userId) => {
  const documents = await Document.find({
    status: { $in: ['Indexed', 'Non-Compliant'] },
    extractedText: { $exists: true, $ne: '' },
  });

  if (!documents.length) {
    throw new Error('No indexed documents available for compliance analysis');
  }

  await rebuildIntelligenceFromDocuments();

  const chunks = await searchSimilarChunks(
    'OSHA ISO EPA compliance safety requirements procedures LOTO PPE spill containment inventory drill',
    12,
  );
  const context = chunks.map((c) => c.content).join('\n---\n');

  const llmAnalysis = await generateLLMResponse(
    'Analyze compliance posture across OSHA 1910, ISO 9001, and EPA 40 CFR frameworks using only the provided document context. Identify missing requirements and risk areas.',
    { context },
  );

  const latest = await Compliance.findOne().sort({ createdAt: -1 });
  if (!latest) {
    throw new Error('Compliance extraction produced no results');
  }

  const enriched = await Compliance.findByIdAndUpdate(
    latest._id,
    { generatedBy: userId, title: `Compliance Analysis — ${new Date().toLocaleDateString()}` },
    { new: true },
  );

  const requirementCount =
    (enriched.missingRequirements?.length || 0) + (enriched.frameworks?.length || 0);
  logger.info(`[Compliance] Generated ${requirementCount} requirements`);

  return { report: enriched, analysis: llmAnalysis };
};

export const getSimilarIncidents = async (incidentTitle) => {
  const chunks = await searchSimilarChunks(`similar incidents patterns ${incidentTitle}`, 5);
  return {
    similarIncidents: chunks.map((c) => ({
      title: c.documentName,
      excerpt: c.content.slice(0, 200),
      relevance: Math.round((c.score || 0.7) * 100),
    })),
    recommendations: chunks.slice(0, 3).map((c) => c.content.slice(0, 120)),
  };
};

export default { analyzeCompliance, getSimilarIncidents };
