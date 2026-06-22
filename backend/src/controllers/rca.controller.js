import Incident from '../models/Incident.js';
import Document from '../models/Document.js';
import { analyzeRootCause } from '../agents/rcaAgent.js';
import { generateLessonsLearned } from '../agents/lessonsLearnedAgent.js';
import logger from '../utils/logger.js';

export const getIncidents = async (req, res) => {
  const { status, severity } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (severity) filter.severity = severity;

  const indexedDocCount = await Document.countDocuments({
    status: { $in: ['Indexed', 'Non-Compliant'] },
    extractedText: { $exists: true, $ne: '' },
  });

  const incidents = await Incident.find(filter).sort({ detectedAt: -1 }).populate('asset', 'name code');

  logger.info(`[RCA] Generated ${incidents.length} incidents`);

  res.json({
    success: true,
    data: indexedDocCount
      ? incidents.map((inc) => ({
          id: inc._id,
          incidentId: inc.incidentId,
          title: inc.title,
          assetName: inc.assetName,
          severity: inc.severity,
          status: inc.status,
          detectedAt: inc.detectedAt,
        }))
      : [],
    message: indexedDocCount ? undefined : 'No data available',
  });
};

export const analyzeIncident = async (req, res) => {
  const { incidentId, dataSources } = req.body;
  const result = await analyzeRootCause(incidentId, { dataSources });
  res.json({ success: true, data: result });
};

export const getLessonsLearned = async (req, res) => {
  const result = await generateLessonsLearned(req.params.incidentId);
  res.json({ success: true, data: result });
};

export default { getIncidents, analyzeIncident, getLessonsLearned };
