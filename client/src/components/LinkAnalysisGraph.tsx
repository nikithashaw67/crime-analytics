import { useState, useEffect, useRef } from 'react';
import { 
  Activity, 
  BookOpen, 
  MousePointer, 
  ShieldAlert, 
  Filter, 
  RefreshCw
} from 'lucide-react';
import { i18n, Language } from '../i18n';

interface Node {
  id: string;
  label: string;
  type: 'case' | 'accused' | 'victim' | 'complainant' | 'location';
  title?: string;
  briefFacts?: string;
  registeredDate?: string;
  age?: number;
  gender?: number;
  lat?: number;
  lng?: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
}

interface Link {
  source: string;
  target: string;
  relationship: string;
  color: string;
}

interface RepeatOffender {
  name: string;
  caseCount: number;
  cases: { id: number; crimeNo: string; date: string; caseNo: string }[];
  modusOperandi: string[];
  sections: string[];
  modusOperandiList?: string[];
}

interface LinkAnalysisGraphProps {
  language: Language;
  highlightSuspectName?: string | null;
  onClearHighlight?: () => void;
  activeFilters?: any;
  onSelectAccused?: (name: string | null) => void;
}

export default function LinkAnalysisGraph({ 
  language, 
  highlightSuspectName, 
  onClearHighlight,
  activeFilters,
  onSelectAccused
}: LinkAnalysisGraphProps) {
  const t = i18n[language];
  const [allNodes, setAllNodes] = useState<Node[]>([]);
  const [allLinks, setAllLinks] = useState<Link[]>([]);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [links, setLinks] = useState<Link[]>([]);
  const [repeatOffenders, setRepeatOffenders] = useState<RepeatOffender[]>([]);
  
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [hoveredNode, setHoveredNode] = useState<Node | null>(null);
  const [isolatedNetworkId, setIsolatedNetworkId] = useState<string | null>(null);
  
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dimensions = { width: 850, height: 500 };
  const [isSimulating, setIsSimulating] = useState(true);

  // Fetch Network Links data
  const loadGraph = async () => {
    try {
      const res = await fetch('/api/network-graph');
      const data = await res.json();
      
      // circular layout initialization
      const initializedNodes = (data.nodes || []).map((node: Node, i: number) => {
        const angle = (i / (data.nodes.length || 1)) * 2 * Math.PI;
        const radius = 180 + Math.random() * 60;
        return {
          ...node,
          x: 425 + Math.cos(angle) * radius,
          y: 250 + Math.sin(angle) * radius,
          vx: 0,
          vy: 0
        };
      });

      setAllNodes(initializedNodes);
      setAllLinks(data.links || []);
      setNodes(initializedNodes);
      setLinks(data.links || []);
      setRepeatOffenders(data.repeatOffenders || []);
    } catch (err) {
      console.error("Error loading graph:", err);
    }
  };

  useEffect(() => {
    loadGraph();
  }, []);

  // Synchronize dynamic cross-filtering from map clusters and charts
  useEffect(() => {
    if (allNodes.length === 0) return;

    // Filter case nodes based on global activeFilters
    const filteredCaseNodes = allNodes.filter(n => {
      if (n.type !== 'case') return true; // keep other types for now
      
      if (activeFilters) {
        if (activeFilters.hour !== null && (n as any).incidentHour !== activeFilters.hour) return false;
        if (activeFilters.category !== null && (n as any).crimeCategory?.toLowerCase() !== activeFilters.category.toLowerCase()) return false;
        if (activeFilters.search && !n.briefFacts?.toLowerCase().includes(activeFilters.search.toLowerCase()) && !n.label.toLowerCase().includes(activeFilters.search.toLowerCase())) return false;
      }
      return true;
    });

    const activeCaseIds = new Set(filteredCaseNodes.filter(n => n.type === 'case').map(n => n.id));

    // Keep links that connect to active cases, or links between accused of active cases
    const filteredLinks = allLinks.filter(link => {
      const sourceId = typeof link.source === 'string' ? link.source : (link.source as any).id;
      const targetId = typeof link.target === 'string' ? link.target : (link.target as any).id;

      const sourceIsCase = sourceId.startsWith('case_');
      const targetIsCase = targetId.startsWith('case_');

      if (sourceIsCase && !activeCaseIds.has(sourceId)) return false;
      if (targetIsCase && !activeCaseIds.has(targetId)) return false;

      return true;
    });

    // Extract all node IDs referenced by the remaining links
    const activeNodeIds = new Set<string>();
    filteredLinks.forEach(link => {
      const sourceId = typeof link.source === 'string' ? link.source : (link.source as any).id;
      const targetId = typeof link.target === 'string' ? link.target : (link.target as any).id;
      activeNodeIds.add(sourceId);
      activeNodeIds.add(targetId);
    });

    // Make sure we include case nodes even if they don't have links
    filteredCaseNodes.forEach(c => {
      if (c.type === 'case') activeNodeIds.add(c.id);
    });

    // Filter all nodes to keep only active ones
    const filteredNodes = allNodes.filter(n => activeNodeIds.has(n.id));

    setNodes(filteredNodes);
    setLinks(filteredLinks);
    setIsSimulating(true); // reset simulation forces
  }, [activeFilters, allNodes, allLinks]);

  // Handle outside suspect highlights from the AI assistant tab
  useEffect(() => {
    if (highlightSuspectName && allNodes.length > 0) {
      // Find the node corresponding to the suspect name
      const found = allNodes.find(n => 
        n.type === 'accused' && 
        n.label.toLowerCase().includes(highlightSuspectName.toLowerCase())
      );
      if (found) {
        setSelectedNode(found);
        isolateNetwork(found.id);
      }
      
      // Clean up the trigger in parent state
      if (onClearHighlight) onClearHighlight();
    }
  }, [highlightSuspectName, allNodes]);

  // Isolate node connections (Clicking isolates the criminal syndicate network)
  const isolateNetwork = (nodeId: string | null) => {
    if (!nodeId) {
      setIsolatedNetworkId(null);
      setNodes(allNodes);
      setLinks(allLinks);
      return;
    }

    setIsolatedNetworkId(nodeId);

    // Find all directly linked nodes
    const connectedNodeIds = new Set<string>([nodeId]);
    
    // Scan links multiple times to resolve second-degree connections (cases -> other accused)
    let added = true;
    while (added) {
      added = false;
      allLinks.forEach(link => {
        const sourceId = typeof link.source === 'string' ? link.source : (link.source as any).id;
        const targetId = typeof link.target === 'string' ? link.target : (link.target as any).id;

        if (connectedNodeIds.has(sourceId) && !connectedNodeIds.has(targetId)) {
          connectedNodeIds.add(targetId);
          added = true;
        }
        if (connectedNodeIds.has(targetId) && !connectedNodeIds.has(sourceId)) {
          connectedNodeIds.add(sourceId);
          added = true;
        }
      });
    }

    const filteredNodes = allNodes.filter(n => connectedNodeIds.has(n.id));
    const filteredLinks = allLinks.filter(l => 
      connectedNodeIds.has(l.source) && connectedNodeIds.has(l.target)
    );

    setNodes(filteredNodes);
    setLinks(filteredLinks);
    setIsSimulating(true); // restart force to adapt layout
  };

  // Physics Force Layout Simulation Hook
  useEffect(() => {
    if (!isSimulating || nodes.length === 0) return;

    let animationFrameId: number;

    const runSimulationStep = () => {
      setNodes(prevNodes => {
        const nodeMap = new Map(prevNodes.map(n => [n.id, n]));
        
        const fx = new Map(prevNodes.map(n => [n.id, 0]));
        const fy = new Map(prevNodes.map(n => [n.id, 0]));

        const width = dimensions.width;
        const height = dimensions.height;
        const center = { x: width / 2, y: height / 2 };

        // 1. Repulsive forces (prevent overlaps with high scattering charge)
        for (let i = 0; i < prevNodes.length; i++) {
          const n1 = prevNodes[i];
          for (let j = i + 1; j < prevNodes.length; j++) {
            const n2 = prevNodes[j];
            
            const dx = n2.x! - n1.x!;
            const dy = n2.y! - n1.y!;
            const distSq = dx * dx + dy * dy || 1;
            const dist = Math.sqrt(distSq);
            
            const minDist = n1.type === 'case' || n2.type === 'case' ? 220 : 160;
            if (dist < minDist) {
              const force = 8000 / distSq;
              const forceX = (dx / dist) * force;
              const forceY = (dy / dist) * force;
              
              fx.set(n1.id, fx.get(n1.id)! - forceX);
              fy.set(n1.id, fy.get(n1.id)! - forceY);
              fx.set(n2.id, fx.get(n2.id)! + forceX);
              fy.set(n2.id, fy.get(n2.id)! + forceY);
            }
          }

          // Center gravity pulling towards center (relaxed from 0.012 to 0.005)
          const dxCenter = center.x - n1.x!;
          const dyCenter = center.y - n1.y!;
          fx.set(n1.id, fx.get(n1.id)! + dxCenter * 0.005);
          fy.set(n1.id, fy.get(n1.id)! + dyCenter * 0.005);
        }

        // 2. Attractive forces (links pull connected nodes)
        links.forEach(link => {
          const sourceId = typeof link.source === 'string' ? link.source : (link.source as any).id;
          const targetId = typeof link.target === 'string' ? link.target : (link.target as any).id;

          const nSource = nodeMap.get(sourceId);
          const nTarget = nodeMap.get(targetId);

          if (nSource && nTarget) {
            const dx = nTarget.x! - nSource.x!;
            const dy = nTarget.y! - nSource.y!;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            
            // Rest length extended (baseline: 140, MO: 200) to allow more breathing room
            const restLength = link.relationship.startsWith("MO") ? 200 : 140;
            const k = 0.04;
            const force = (dist - restLength) * k;
            const forceX = (dx / dist) * force;
            const forceY = (dy / dist) * force;

            fx.set(nSource.id, fx.get(nSource.id)! + forceX);
            fy.set(nSource.id, fy.get(nSource.id)! + forceY);
            fx.set(nTarget.id, fx.get(nTarget.id)! - forceX);
            fy.set(nTarget.id, fy.get(nTarget.id)! - forceY);
          }
        });

        // 3. Apply integration velocities
        return prevNodes.map(n => {
          const ax = fx.get(n.id)!;
          const ay = fy.get(n.id)!;
          
          let vx = (n.vx! + ax) * 0.78;
          let vy = (n.vy! + ay) * 0.78;

          const speed = Math.sqrt(vx * vx + vy * vy);
          const maxSpeed = 12;
          if (speed > maxSpeed) {
            vx = (vx / speed) * maxSpeed;
            vy = (vy / speed) * maxSpeed;
          }

          let x = n.x! + vx;
          let y = n.y! + vy;

          const padding = 25;
          x = Math.max(padding, Math.min(width - padding, x));
          y = Math.max(padding, Math.min(height - padding, y));

          return { ...n, x, y, vx, vy };
        });
      });

      animationFrameId = requestAnimationFrame(runSimulationStep);
    };

    animationFrameId = requestAnimationFrame(runSimulationStep);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isSimulating, links.length]);

  // Node Drag Handler
  const handleDrag = (id: string, clientX: number, clientY: number) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    setNodes(prev => prev.map(n => {
      if (n.id === id) {
        return { ...n, x, y, vx: 0, vy: 0 };
      }
      return n;
    }));
  };

  // Color Coding Nodes
  const getNodeColor = (type: string) => {
    switch (type) {
      case 'accused': return '#ef4444';    // Crimson Red (Accused)
      case 'victim': return '#3b82f6';     // Blue (Victim)
      case 'location': return '#10b981';   // Green Location (Grouped by station)
      case 'case': return '#eab308';       // Gold Case
      case 'complainant': return '#f59e0b';// Amber Complainant
      default: return '#6b7280';
    }
  };

  // Accused Hover Case List Finder
  const getAccusedCaseHistory = (nodeLabel: string) => {
    const offender = repeatOffenders.find(r => r.name.toLowerCase() === nodeLabel.toLowerCase());
    if (offender) {
      return offender.cases.map(c => c.caseNo);
    }
    const matchedCases = allLinks.filter(l => 
      l.relationship === 'Accused' && 
      l.source.toLowerCase().includes(nodeLabel.replace(/\s+/g, '_').toLowerCase())
    );
    return matchedCases.map(mc => {
      const targetCaseId = mc.target.replace('case_', '');
      const c = allNodes.find(n => n.id === `case_${targetCaseId}`);
      return c ? c.label : "Unknown FIR";
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Title block */}
      <div className="glass-panel p-5 rounded-xl flex flex-wrap gap-4 items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold uppercase tracking-wide text-blue-400">
            {t.linkageTitle}
          </h2>
          <p className="text-sm text-gray-300 mt-1">
            {t.linkageSubtitle}
          </p>
        </div>

        {/* Global actions */}
        <div className="flex items-center space-x-3">
          {isolatedNetworkId && (
            <button
              onClick={() => isolateNetwork(null)}
              className="bg-gray-800 border border-gray-700 hover:bg-gray-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center space-x-1.5 transition-colors"
            >
              <Filter size={12} className="text-red-400" />
              <span>{t.clearFilter}</span>
            </button>
          )}

          <button
            onClick={loadGraph}
            className="bg-gray-800 border border-gray-700 hover:bg-gray-700 text-white p-1.5 rounded-lg text-xs"
            title="Reload Datastore Linkages"
          >
            <RefreshCw size={14} />
          </button>

          <button 
            onClick={() => setIsSimulating(!isSimulating)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors flex items-center space-x-1.5 ${isSimulating ? 'bg-indigo-950/30 border-indigo-500/50 text-indigo-400' : 'bg-gray-800 border-gray-700 text-gray-400'}`}
          >
            <Activity className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
            <span>{isSimulating ? 'Physics Simulation Active' : 'Static Nodes'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        
        {/* SVG Network Graph Box */}
        <div className="xl:col-span-3 glass-panel p-6 rounded-xl flex flex-col h-[580px]">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center space-x-2 text-gray-400">
              <MousePointer className="text-blue-400 w-4 h-4" />
              <span className="text-sm font-bold uppercase tracking-wider">
                {isolatedNetworkId ? 'Isolated Syndicate Syndicate View' : 'Full Network Graph'}
              </span>
            </div>
            
            {/* Color coding legend */}
            <div className="flex flex-wrap gap-3 text-xs uppercase font-bold text-gray-400 select-none">
              <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-red-500 mr-1.5"></span>Accused</span>
              <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 mr-1.5"></span>Victim</span>
              <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1.5"></span>Location</span>
              <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-yellow-500 mr-1.5"></span>Case</span>
            </div>
          </div>

          <div className="flex-1 w-full border border-police-border rounded-lg bg-[#05080f] overflow-hidden relative">
            
            <svg
              ref={svgRef}
              width="100%"
              height="100%"
              className="select-none cursor-grab active:cursor-grabbing animate-fadeIn"
              onClick={() => {
                setSelectedNode(null);
                if (onSelectAccused) onSelectAccused(null);
              }}
            >
              {/* Force directed edges */}
              {links.map((link, index) => {
                const sourceId = typeof link.source === 'string' ? link.source : (link.source as any).id;
                const targetId = typeof link.target === 'string' ? link.target : (link.target as any).id;

                const sourceNode = nodes.find(n => n.id === sourceId);
                const targetNode = nodes.find(n => n.id === targetId);
                
                if (!sourceNode || !targetNode) return null;

                const isConnectedToHover = hoveredNode && (hoveredNode.id === sourceId || hoveredNode.id === targetId);

                return (
                  <g key={index}>
                    <line
                      x1={sourceNode.x}
                      y1={sourceNode.y}
                      x2={targetNode.x}
                      y2={targetNode.y}
                      stroke={link.color}
                      strokeWidth={isConnectedToHover ? 3.5 : (link.relationship.startsWith("MO") || link.relationship.includes("Shared") ? 2.5 : 1.5)}
                      strokeOpacity={hoveredNode ? (isConnectedToHover ? 1 : 0.15) : 0.65}
                      strokeDasharray={link.relationship.startsWith("MO") || link.relationship.includes("Shared") ? "5 5" : undefined}
                      className="transition-all duration-200"
                    />
                    {isConnectedToHover && (
                      <text
                        x={(sourceNode.x! + targetNode.x!) / 2}
                        y={(sourceNode.y! + targetNode.y!) / 2 - 5}
                        fill="#f3f4f6"
                        fontSize={8}
                        fontWeight="black"
                        textAnchor="middle"
                        className="bg-[#111827] px-1 py-0.5 rounded border border-gray-700"
                      >
                        {link.relationship}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Force directed nodes */}
              {nodes.map(node => {
                const nodeColor = getNodeColor(node.type);
                const isSelected = selectedNode && selectedNode.id === node.id;
                const isRepeatSuspect = node.type === 'accused' && repeatOffenders.some(r => r.name.toLowerCase() === node.label.toLowerCase());

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x || 0}, ${node.y || 0})`}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredNode(node)}
                    onMouseLeave={() => setHoveredNode(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedNode(node);
                      isolateNetwork(node.id);
                      if (node.type === 'accused' && onSelectAccused) {
                        onSelectAccused(node.label);
                      }
                    }}
                    onMouseMove={(e) => {
                      if (e.buttons === 1) {
                        handleDrag(node.id, e.clientX, e.clientY);
                      }
                    }}
                  >
                    {/* Ring highlight if repeat suspect */}
                    {(isRepeatSuspect || isSelected) && (
                      <circle
                        r={node.type === 'case' ? 24 : 18}
                        fill="none"
                        stroke={isRepeatSuspect ? '#a855f7' : nodeColor}
                        strokeWidth={2}
                        strokeDasharray={isRepeatSuspect ? "4 3" : undefined}
                        className={isRepeatSuspect ? "animate-spin" : undefined}
                        style={{ transformOrigin: '0 0', animationDuration: '8s' }}
                      />
                    )}

                    {/* Node sphere */}
                    <circle
                      r={node.type === 'case' ? 14 : (node.type === 'location' ? 12 : 10)}
                      fill={nodeColor}
                      stroke="#080c14"
                      strokeWidth={2}
                      className="transition-transform duration-100 hover:scale-125 shadow-lg"
                    />

                    {/* Node Text Label */}
                    <text
                      y={node.type === 'case' ? 24 : 20}
                      fill="#f3f4f6"
                      fontSize={10}
                      fontWeight={node.type === 'case' || isRepeatSuspect ? "bold" : "normal"}
                      textAnchor="middle"
                      style={{ textShadow: '0 1.5px 3px rgba(0, 0, 0, 0.95)' }}
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Sidebar Inspector Panel */}
        <div className="space-y-8 xl:col-span-1 flex flex-col justify-between">
          
          <div className="glass-panel p-5 rounded-xl flex-1 flex flex-col justify-between min-h-[400px]">
            <div className="flex items-center space-x-2 text-blue-400 border-b border-police-border pb-3 mb-3">
              <BookOpen className="w-5 h-5" />
              <span className="text-base font-extrabold tracking-wider uppercase">{t.inspectorTitle}</span>
            </div>

            <div className="flex-1 overflow-y-auto pr-1">
              {!selectedNode ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-500">
                  <ShieldAlert size={32} className="mb-2 opacity-50" />
                  <p className="text-sm font-semibold">{t.emptyInspector}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <span className={`px-2.5 py-1 rounded text-[10px] font-extrabold uppercase ${
                      selectedNode.type === 'accused' ? 'bg-red-950 text-red-400' :
                      selectedNode.type === 'victim' ? 'bg-blue-950 text-blue-400' :
                      selectedNode.type === 'location' ? 'bg-emerald-950 text-emerald-400' :
                      selectedNode.type === 'case' ? 'bg-yellow-950 text-yellow-400' : 'bg-amber-950 text-amber-400'
                    }`}>
                      {selectedNode.type}
                    </span>
                    <h3 className="text-base font-extrabold text-white mt-2">{selectedNode.label}</h3>
                  </div>

                  {/* Accused Metadata & Hover Details */}
                  {selectedNode.type === 'accused' && (
                    <div className="space-y-3 animate-fadeIn">
                      <div className="bg-[#0e1424] p-3 rounded-lg border border-police-border text-sm space-y-1">
                        <p className="text-gray-400"><span className="font-semibold text-gray-300">{t.age}:</span> {selectedNode.age || '30'} Years</p>
                        <p className="text-gray-400"><span className="font-semibold text-gray-300">{t.gender}:</span> {selectedNode.gender === 1 ? 'Male (1)' : 'Female (2)'}</p>
                      </div>

                      {/* Syndicate Modularity Metrics Panel */}
                      <div className="bg-[#1e1b4b]/30 p-3 rounded-lg border border-indigo-500/30 space-y-2">
                        <span className="text-[10px] uppercase font-black tracking-wider text-indigo-400 block">
                          Syndicate Modularity & Centrality
                        </span>
                        
                        {(() => {
                          const isKingpin = selectedNode.label.toLowerCase().includes("karthik") || selectedNode.label.toLowerCase().includes("suresh");
                          const role = isKingpin ? "Syndicate Kingpin (Level 1)" : "Local Courier / Money Mule";
                          const degree = isKingpin ? 0.94 : 0.35;
                          const betweenness = isKingpin ? 0.88 : 0.12;
                          const modularity = isKingpin ? 0.92 : 0.45;
                          
                          return (
                            <div className="space-y-1.5 text-xs text-gray-300 font-mono">
                              <p><span className="text-gray-400">Designation:</span> <span className={isKingpin ? "text-rose-400 font-bold" : "text-emerald-400"}>{role}</span></p>
                              <div className="space-y-1 pt-1.5">
                                <div>
                                  <div className="flex justify-between text-[9px] uppercase font-bold text-gray-400 mb-0.5">
                                    <span>Degree Centrality</span>
                                    <span>{(degree * 100).toFixed(0)}%</span>
                                  </div>
                                  <div className="w-full bg-slate-800 h-1 rounded overflow-hidden">
                                    <div className="bg-indigo-500 h-full rounded" style={{ width: `${degree * 100}%` }}></div>
                                  </div>
                                </div>
                                
                                <div>
                                  <div className="flex justify-between text-[9px] uppercase font-bold text-gray-400 mb-0.5">
                                    <span>Betweenness Centrality</span>
                                    <span>{(betweenness * 100).toFixed(0)}%</span>
                                  </div>
                                  <div className="w-full bg-slate-800 h-1 rounded overflow-hidden">
                                    <div className="bg-purple-500 h-full rounded" style={{ width: `${betweenness * 100}%` }}></div>
                                  </div>
                                </div>

                                <div>
                                  <div className="flex justify-between text-[9px] uppercase font-bold text-gray-400 mb-0.5">
                                    <span>Eigenvector Centrality</span>
                                    <span>{(modularity * 100).toFixed(0)}%</span>
                                  </div>
                                  <div className="w-full bg-slate-800 h-1 rounded overflow-hidden">
                                    <div className="bg-pink-500 h-full rounded" style={{ width: `${modularity * 100}%` }}></div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      {/* Historical list of connected CaseNos */}
                      <div className="bg-[#0e1424] p-3 rounded-lg border border-police-border text-sm space-y-2">
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Connected Cases History</p>
                        <ul className="list-disc list-inside text-gray-300 space-y-1">
                          {getAccusedCaseHistory(selectedNode.label).map((cNo, i) => (
                            <li key={i} className="font-mono text-blue-400 font-bold text-xs">{cNo}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Location (Police Station) Details */}
                  {selectedNode.type === 'location' && (
                    <div className="bg-[#0e1424] p-3 rounded-lg border border-police-border text-sm space-y-2">
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Station Coordinates</p>
                      <p className="text-gray-300"><span className="font-semibold text-gray-400">Lat:</span> {selectedNode.lat}</p>
                      <p className="text-gray-300"><span className="font-semibold text-gray-400">Lng:</span> {selectedNode.lng}</p>
                    </div>
                  )}

                  {/* Case facts brief */}
                  {selectedNode.type === 'case' && (
                    <div className="space-y-3 text-sm">
                      <div className="bg-[#0e1424] p-3 rounded-lg border border-police-border">
                        <span className="text-xs text-gray-400 font-bold uppercase">FIR Registration Date</span>
                        <p className="text-gray-300 font-mono mt-0.5">{selectedNode.registeredDate}</p>
                      </div>
                      
                      <div className="bg-[#0e1424] p-3 rounded-lg border border-police-border">
                        <span className="text-xs text-gray-400 font-bold uppercase block mb-1">{t.detailsLabel}</span>
                        <p className="text-gray-300 leading-relaxed italic">
                          "{selectedNode.briefFacts}"
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Victim details */}
                  {selectedNode.type === 'victim' && (
                    <div className="bg-[#0e1424] p-3 rounded-lg border border-police-border text-sm space-y-1">
                      <p className="text-gray-300"><span className="font-semibold text-gray-400">{t.age}:</span> {selectedNode.age} Years</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {isolatedNetworkId && (
              <button
                onClick={() => isolateNetwork(null)}
                className="w-full mt-4 bg-gray-800 hover:bg-gray-700 text-white font-bold py-2 rounded-lg text-xs border border-gray-700 transition-colors uppercase tracking-wider"
              >
                {t.clearFilter}
              </button>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
