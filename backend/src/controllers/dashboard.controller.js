import Document from '../models/Document.js';
import Asset from '../models/Asset.js';
import Incident from '../models/Incident.js';
import QueryHistory from '../models/QueryHistory.js';
import Compliance from '../models/Compliance.js';

const weekAgo = () => new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
const twoWeeksAgo = () => new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

const formatChange = (current, previous) => {
  const delta = current - previous;
  if (delta === 0) return { value: '0', positive: true };
  return { value: `${delta > 0 ? '+' : ''}${delta}`, positive: delta <= 0 };
};

export const getStats = async (_req, res) => {
  const now = weekAgo();
  const prev = twoWeeksAgo();

  const [
    totalDocuments,
    totalAssets,
    openIncidents,
    totalQueries,
    latestCompliance,
    prevCompliance,
    documentsThisWeek,
    documentsLastWeek,
    incidentsThisWeek,
    incidentsLastWeek,
    queriesThisWeek,
    queriesLastWeek,
    avgHealthResult,
    criticalIncidents,
  ] = await Promise.all([
    Document.countDocuments({ status: 'Indexed' }),
    Asset.countDocuments(),
    Incident.countDocuments({ status: { $in: ['Open', 'Investigating'] } }),
    QueryHistory.countDocuments(),
    Compliance.findOne().sort({ createdAt: -1 }),
    Compliance.findOne().sort({ createdAt: -1 }).skip(1),
    Document.countDocuments({ status: 'Indexed', createdAt: { $gte: now } }),
    Document.countDocuments({ status: 'Indexed', createdAt: { $gte: prev, $lt: now } }),
    Incident.countDocuments({ status: { $in: ['Open', 'Investigating'] }, detectedAt: { $gte: now } }),
    Incident.countDocuments({ status: { $in: ['Open', 'Investigating'] }, detectedAt: { $gte: prev, $lt: now } }),
    QueryHistory.countDocuments({ createdAt: { $gte: now } }),
    QueryHistory.countDocuments({ createdAt: { $gte: prev, $lt: now } }),
    Asset.aggregate([{ $group: { _id: null, avg: { $avg: '$healthScore' } } }]),
    Incident.countDocuments({ severity: 'Critical', status: { $in: ['Open', 'Investigating'] } }),
  ]);

  const complianceScore = latestCompliance?.overallScore ?? 0;
  const prevScore = prevCompliance?.overallScore ?? complianceScore;
  const assetHealth = Math.round(avgHealthResult[0]?.avg ?? 0);

  const complianceChange = formatChange(complianceScore, prevScore);
  const incidentsChange = formatChange(incidentsThisWeek, incidentsLastWeek);
  const documentsChange = formatChange(documentsThisWeek, documentsLastWeek);
  const queriesChange = formatChange(queriesThisWeek, queriesLastWeek);

  res.json({
    success: true,
    data: {
      totalDocuments,
      totalAssets,
      totalQueries,
      complianceScore,
      assetHealth,
      openIncidents,
      systemStatus: criticalIncidents > 0 ? 'degraded' : 'operational',
      kpiChanges: {
        compliance: complianceChange,
        incidents: { value: incidentsChange.value, positive: incidentsChange.value.startsWith('-') || incidentsChange.value === '0' },
        assetHealth: { value: '+0', positive: true },
        documents: documentsChange,
        queries: queriesChange,
      },
    },
  });
};

export const getActivity = async (_req, res) => {
  const [recentQueries, activeIncidents] = await Promise.all([
    QueryHistory.find().sort({ createdAt: -1 }).limit(10).populate('user', 'name'),
    Incident.find({ status: { $in: ['Open', 'Investigating'] } }).sort({ detectedAt: -1 }).limit(10),
  ]);

  res.json({
    success: true,
    data: {
      recentQueries: recentQueries.map((q) => ({
        id: q._id,
        user: q.user?.name || q.userName || 'Unknown',
        query: q.query,
        module: q.module,
        time: q.createdAt,
        status: q.status,
      })),
      activeIncidents: activeIncidents.map((inc) => ({
        id: inc.incidentId,
        _id: inc._id,
        title: inc.title,
        level: inc.severity,
        time: inc.detectedAt,
      })),
    },
  });
};

export const getCharts = async (_req, res) => {
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const [incidentRiskByMonth, queryCounts, assetRiskAvg] = await Promise.all([
    Incident.aggregate([
      {
        $group: {
          _id: { year: { $year: '$detectedAt' }, month: { $month: '$detectedAt' } },
          avgRisk: { $avg: '$riskScore' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 7 },
    ]),
    QueryHistory.aggregate([
      {
        $group: {
          _id: { $dayOfWeek: '$createdAt' },
          count: { $sum: 1 },
        },
      },
    ]),
    Asset.aggregate([{ $group: { _id: null, avg: { $avg: '$riskScore' } } }]),
  ]);

  const riskData = incidentRiskByMonth.length
    ? incidentRiskByMonth.map((entry) => ({
        month: monthNames[entry._id.month - 1],
        score: Math.round(entry.avgRisk),
      }))
    : [{ month: monthNames[new Date().getMonth()], score: Math.round(assetRiskAvg[0]?.avg ?? 0) }];

  const dayMap = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6 };
  const queryData = days.map((day, i) => {
    const match = queryCounts.find((q) => dayMap[q._id] === i);
    return { day, queries: match?.count ?? 0 };
  });

  const totalQueries = queryData.reduce((sum, d) => sum + d.queries, 0);

  const riskTrend = riskData.length >= 2
    ? riskData[riskData.length - 1].score - riskData[0].score
    : 0;

  res.json({
    success: true,
    data: {
      riskData,
      queryData,
      totalQueries,
      riskTrend,
    },
  });
};

export default { getStats, getActivity, getCharts };
