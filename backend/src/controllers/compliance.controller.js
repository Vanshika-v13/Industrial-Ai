import Compliance from '../models/Compliance.js';
import Document from '../models/Document.js';
import { analyzeCompliance } from '../agents/complianceAgent.js';
import logger from '../utils/logger.js';

const emptyReport = () => ({
  overallScore: 0,
  auditReadiness: 'Low',
  activeRiskAreas: 0,
  missingRequirementsCount: 0,
  frameworks: [],
  missingRequirements: [],
  riskAreas: [],
  recentScans: [],
});

export const getReports = async (_req, res) => {
  const indexedDocCount = await Document.countDocuments({
    status: { $in: ['Indexed', 'Non-Compliant'] },
    extractedText: { $exists: true, $ne: '' },
  });

  if (!indexedDocCount) {
    logger.info('[Compliance] Generated 0 requirements');
    res.json({ success: true, data: emptyReport(), message: 'No data available' });
    return;
  }

  const report = await Compliance.findOne().sort({ createdAt: -1 });
  if (!report) {
    logger.info('[Compliance] Generated 0 requirements');
    res.json({ success: true, data: emptyReport(), message: 'No data available' });
    return;
  }

  const requirementCount =
    (report.missingRequirements?.length || 0) + (report.frameworks?.length || 0);
  logger.info(`[Compliance] Generated ${requirementCount} requirements`);

  res.json({ success: true, data: report });
};

export const runAnalysis = async (req, res) => {
  const { report, analysis } = await analyzeCompliance(req.user._id);
  res.json({ success: true, data: { report, analysis } });
};

export default { getReports, runAnalysis };
