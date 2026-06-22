import Settings from '../models/Settings.js';
import Document from '../models/Document.js';
import { rebuildIntelligenceFromDocuments } from './entityExtraction.service.js';
import logger from '../utils/logger.js';

export const buildKnowledgeGraph = async () => {
  const documentCount = await Document.countDocuments({
    status: { $in: ['Indexed', 'Non-Compliant'] },
    extractedText: { $exists: true, $ne: '' },
  });

  if (!documentCount) {
    logger.info('[Graph] Generated 0 nodes and 0 edges');
    return { nodes: [], edges: [] };
  }

  let settings = await Settings.findOne();
  if (!settings?.graphNodes?.length) {
    await rebuildIntelligenceFromDocuments();
    settings = await Settings.findOne();
  }

  const nodes = (settings?.graphNodes || []).map((n) => ({
    id: n.id,
    name: n.name,
    group: n.group,
    val: n.val,
    details: n.details,
  }));

  const edges = (settings?.graphEdges || []).map((e) => ({
    source: e.source,
    target: e.target,
    label: e.label,
  }));

  logger.info(`[Graph] Generated ${nodes.length} nodes and ${edges.length} edges`);
  return { nodes, edges };
};

export default { buildKnowledgeGraph };
