import { buildKnowledgeGraph } from '../services/graph.service.js';

export const getGraph = async (_req, res) => {
  const graph = await buildKnowledgeGraph();
  res.json({
    success: true,
    data: {
      nodes: graph.nodes,
      edges: graph.edges,
      links: graph.edges,
    },
  });
};

export default { getGraph };
