import Asset from '../models/Asset.js';
import Incident from '../models/Incident.js';
import Document from '../models/Document.js';
import logger from '../utils/logger.js';

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];

const urgencyFromRisk = (riskLevel) => {
  if (riskLevel === 'Critical') return { urgency: 'Urgent — Within 48h', urgencyLevel: 'critical' };
  if (riskLevel === 'High') return { urgency: 'Within 7 Days', urgencyLevel: 'warning' };
  return { urgency: 'Optimisation', urgencyLevel: 'info' };
};

const emptyStats = () => ({
  fleetHealthScore: 0,
  criticalRiskCount: 0,
  preventedDowntime: 0,
  downtimeData: monthNames.slice(0, 7).map((month) => ({ month, downtime: 0 })),
  failureData: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'].map((week) => ({ week, mechanical: 0, electrical: 0 })),
  riskRanking: [],
  recommendations: [],
});

export const getAssets = async (req, res) => {
  const { search, riskLevel } = req.query;
  const filter = {};
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { code: { $regex: search, $options: 'i' } },
    ];
  }
  if (riskLevel) filter.riskLevel = riskLevel;

  const assets = await Asset.find(filter).sort({ riskScore: -1 });

  res.json({
    success: true,
    data: assets.map((a) => ({
      id: a._id,
      name: a.name,
      code: a.code,
      type: a.type,
      risk: a.riskLevel,
      score: a.riskScore,
      healthScore: a.healthScore,
      status: a.status,
      location: a.location,
    })),
  });
};

export const getAssetStats = async (_req, res) => {
  const indexedDocCount = await Document.countDocuments({
    status: { $in: ['Indexed', 'Non-Compliant'] },
    extractedText: { $exists: true, $ne: '' },
  });

  const [assets, incidents, resolvedIncidents] = await Promise.all([
    Asset.find(),
    Incident.find().sort({ detectedAt: -1 }),
    Incident.find({ status: { $in: ['Resolved', 'Closed'] } }),
  ]);

  logger.info(`[Assets] Extracted ${assets.length} assets`);

  if (!indexedDocCount || !assets.length) {
    res.json({ success: true, data: emptyStats(), message: 'No data available' });
    return;
  }

  const criticalCount = assets.filter((a) => a.riskLevel === 'Critical' || a.riskLevel === 'High').length;
  const avgHealth = assets.reduce((sum, a) => sum + a.healthScore, 0) / assets.length;

  const downtimeByMonth = await Incident.aggregate([
    {
      $group: {
        _id: { month: { $month: '$detectedAt' } },
        count: { $sum: 1 },
      },
    },
  ]);

  const downtimeData = monthNames.slice(0, 7).map((month, i) => {
    const match = downtimeByMonth.find((d) => d._id.month === i + 1);
    return { month, downtime: (match?.count ?? 0) * 6 };
  });

  const failureBySeverity = await Incident.aggregate([
    {
      $group: {
        _id: '$severity',
        count: { $sum: 1 },
      },
    },
  ]);

  const severityMap = Object.fromEntries(failureBySeverity.map((f) => [f._id, f.count]));
  const weeks = ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'];
  const failureData = weeks.map((week, i) => ({
    week,
    electrical: Math.max(0, Math.floor((severityMap.Critical ?? 0) / 4) + (i === 0 ? 1 : 0)),
    mechanical: Math.max(0, Math.floor((severityMap.High ?? 0) / 4) + (i < 2 ? 1 : 0)),
  }));

  const highRiskAssets = assets
    .filter((a) => a.riskLevel === 'Critical' || a.riskLevel === 'High')
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 3);

  const recommendations = highRiskAssets.map((asset) => {
    const { urgency, urgencyLevel } = urgencyFromRisk(asset.riskLevel);
    const relatedIncident = incidents.find((inc) => inc.asset?.toString() === asset._id.toString());
    const inspection = asset.inspectionRecords?.[0];
    const maintenance = asset.maintenanceRecords?.[0];
    const body =
      relatedIncident?.rootCause ||
      relatedIncident?.description ||
      inspection?.findings ||
      maintenance?.description ||
      `${asset.name} (${asset.code}) indexed from uploaded documents. Risk: ${asset.riskLevel}.`;

    return {
      title: relatedIncident
        ? `Address ${relatedIncident.title}`
        : `Review ${asset.name} maintenance status`,
      urgency,
      urgencyLevel,
      body,
      actions: ['Create Work Order', 'View Telemetry'],
    };
  });

  const preventedDowntime = resolvedIncidents.length * 8;

  res.json({
    success: true,
    data: {
      fleetHealthScore: Math.round(avgHealth),
      criticalRiskCount: criticalCount,
      preventedDowntime,
      downtimeData,
      failureData,
      riskRanking: assets
        .sort((a, b) => b.riskScore - a.riskScore)
        .slice(0, 5)
        .map((a) => ({
          name: a.name,
          type: a.type,
          risk: a.riskLevel,
          score: a.riskScore,
        })),
      recommendations,
    },
  });
};

export default { getAssets, getAssetStats };
