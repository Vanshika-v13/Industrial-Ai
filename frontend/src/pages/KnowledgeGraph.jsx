import React, { useState, useEffect, useRef } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { Network, X, User, Cpu, FileText, AlertTriangle, ShieldCheck, Search, Maximize2 } from 'lucide-react';
import { graphAPI } from '../api/services';

const GROUP_COLORS = {
  equipment: '#3B82F6',
  personnel: '#8B5CF6',
  maintenance: '#22C55E',
  inspection: '#0EA5E9',
  incident: '#EF4444',
  compliance: '#FBBF24',
  document: '#94A3B8',
};

const GROUP_LABELS = {
  equipment: 'Equipment',
  personnel: 'Personnel',
  maintenance: 'Maintenance',
  inspection: 'Inspection',
  incident: 'Incident',
  compliance: 'Compliance',
  document: 'Document',
};

const GROUP_ICONS = { equipment: Cpu, personnel: User, maintenance: FileText, inspection: Search, incident: AlertTriangle, compliance: ShieldCheck, document: FileText };

export default function KnowledgeGraph() {
  const fgRef = useRef();
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [selectedNode, setSelectedNode] = useState(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const containerRef = useRef();

  useEffect(() => {
    graphAPI.getGraph()
      .then(({ data }) => {
        const edges = data.data.edges || data.data.links || [];
        setGraphData({
          nodes: data.data.nodes,
          links: edges.map((e) => ({ source: e.source, target: e.target, label: e.label })),
        });
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load graph'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({ width: containerRef.current.offsetWidth, height: containerRef.current.offsetHeight });
      }
    };
    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    setTimeout(() => {
      if (fgRef.current) {
        fgRef.current.d3Force('charge').strength(-350);
        fgRef.current.zoomToFit(400, 60);
      }
    }, 500);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [graphData.nodes.length]);

  const handleNodeClick = (node) => {
    setSelectedNode(node);
    if (fgRef.current) {
      fgRef.current.centerAt(node.x, node.y, 800);
      fgRef.current.zoom(2.2, 800);
    }
  };

  const handleBackgroundClick = () => {
    setSelectedNode(null);
    if (fgRef.current) fgRef.current.zoomToFit(400, 60);
  };

  const drawNode = (node, ctx, globalScale) => {
    const color = GROUP_COLORS[node.group] || '#94A3B8';
    const isSelected = selectedNode?.id === node.id;
    const r = node.val * 0.38;

    if (isSelected) {
      ctx.beginPath();
      ctx.arc(node.x, node.y, r + 4, 0, 2 * Math.PI);
      ctx.fillStyle = `${color}22`;
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();

    if (globalScale > 0.75 || isSelected) {
      const fontSize = 11 / globalScale;
      ctx.font = `${isSelected ? '600 ' : ''}${fontSize}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isSelected ? '#F8FAFC' : 'rgba(248,250,252,0.75)';
      ctx.fillText(node.name, node.x, node.y + r + fontSize + 3);
    }
  };

  if (error) {
    return <div className="flex items-center justify-center h-full"><p className="text-[#EF4444]">{error}</p></div>;
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] -m-8 bg-[#020617]">
      <div className="absolute top-6 left-6 z-10 flex flex-col gap-4 pointer-events-none" style={{ left: '280px' }}>
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4 flex items-center gap-3 pointer-events-auto">
          <div className="w-9 h-9 rounded-lg bg-[#1E293B] flex items-center justify-center text-[#3B82F6]">
            <Network className="w-[18px] h-[18px]" />
          </div>
          <div>
            <h1 className="text-[15px] font-semibold text-[#F8FAFC]">Ontology Map</h1>
            <p className="text-[12px] text-[#64748B]">{graphData.nodes.length} Nodes · {graphData.links.length} Links</p>
          </div>
          <button className="ml-4 p-2 rounded-lg hover:bg-[#1E293B] text-[#94A3B8] hover:text-[#F8FAFC] transition-colors pointer-events-auto" onClick={() => { if (fgRef.current) fgRef.current.zoomToFit(400, 60); }}>
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4 pointer-events-auto">
          <p className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider mb-3">Entity Types</p>
          <div className="space-y-2">
            {Object.entries(GROUP_COLORS).map(([group, color]) => (
              <div key={group} className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <span className="text-[13px] text-[#94A3B8] capitalize">{GROUP_LABELS[group]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1" ref={containerRef}>
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <div className="w-10 h-10 rounded-full border-2 border-[#3B82F6] border-t-transparent animate-spin" />
          </div>
        ) : dimensions.width > 0 && graphData.nodes.length > 0 ? (
          <ForceGraph2D
            ref={fgRef}
            width={dimensions.width}
            height={dimensions.height}
            graphData={graphData}
            nodeCanvasObject={drawNode}
            nodeRelSize={6}
            linkColor={() => 'rgba(255,255,255,0.08)'}
            linkWidth={1}
            linkDirectionalParticles={2}
            linkDirectionalParticleWidth={1.5}
            linkDirectionalParticleSpeed={0.004}
            linkDirectionalParticleColor={(link) => GROUP_COLORS[link.source?.group] || '#3B82F6'}
            onNodeClick={handleNodeClick}
            onBackgroundClick={handleBackgroundClick}
            backgroundColor="transparent"
          />
        ) : (
          <div className="h-full flex items-center justify-center text-[#64748B]">No graph data available</div>
        )}
      </div>

      <div className={`absolute top-0 right-0 h-full w-[360px] bg-[#0F172A] border-l border-[#1E293B] flex flex-col transition-transform duration-300 ${selectedNode ? 'translate-x-0' : 'translate-x-full'} z-20`}>
        {selectedNode && (() => {
          const Icon = GROUP_ICONS[selectedNode.group];
          const color = GROUP_COLORS[selectedNode.group];
          const connections = graphData.links.filter(l => {
            const srcId = typeof l.source === 'object' ? l.source.id : l.source;
            const tgtId = typeof l.target === 'object' ? l.target.id : l.target;
            return srcId === selectedNode.id || tgtId === selectedNode.id;
          });
          return (
            <>
              <div className="flex items-center justify-between px-6 py-5 border-b border-[#1E293B]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}18`, color }}>
                    {Icon && <Icon className="w-[18px] h-[18px]" />}
                  </div>
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#F8FAFC]">{selectedNode.name}</h3>
                    <p className="text-[12px] capitalize font-medium" style={{ color }}>{selectedNode.group}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedNode(null)} className="p-1.5 rounded-lg hover:bg-[#1E293B] text-[#64748B] hover:text-[#F8FAFC] transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div>
                  <p className="text-[12px] font-semibold text-[#64748B] uppercase tracking-wider mb-2">Description</p>
                  <p className="text-[14px] text-[#94A3B8] bg-[#020617] border border-[#1E293B] p-3 rounded-lg">{selectedNode.details || 'No description available.'}</p>
                </div>
                <div>
                  <p className="text-[12px] font-semibold text-[#64748B] uppercase tracking-wider mb-3">Connected Entities ({connections.length})</p>
                  <div className="space-y-2">
                    {connections.map((link, i) => {
                      const srcId = typeof link.source === 'object' ? link.source.id : link.source;
                      const isSource = srcId === selectedNode.id;
                      const connected = isSource
                        ? (typeof link.target === 'object' ? link.target : graphData.nodes.find(n => n.id === link.target))
                        : (typeof link.source === 'object' ? link.source : graphData.nodes.find(n => n.id === link.source));
                      if (!connected) return null;
                      const connColor = GROUP_COLORS[connected.group];
                      return (
                        <div key={i} onClick={() => handleNodeClick(connected)}
                          className="flex items-center gap-3 p-3 rounded-lg border border-[#1E293B] hover:border-[#334155] cursor-pointer transition-colors group">
                          <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: connColor }} />
                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-medium text-[#F8FAFC] truncate group-hover:text-[#3B82F6] transition-colors">{connected.name}</p>
                            <p className="text-[11px] text-[#64748B]">{link.label}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          );
        })()}
      </div>
    </div>
  );
}
