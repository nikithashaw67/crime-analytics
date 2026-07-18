import { useState, useEffect, useRef } from 'react';
import { 
  Activity, 
  BookOpen, 
  MousePointer,
  ShieldAlert
} from 'lucide-react';


interface Node {
  id: string;
  label: string;
  type: 'case' | 'accused' | 'victim' | 'complainant';
  title?: string;
  briefFacts?: string;
  registeredDate?: string;
  age?: number;
  gender?: number;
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
  cases: { id: number; crimeNo: string; date: string }[];
  modusOperandi: string[];
  sections: string[];
}

export default function NetworkGraph() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [links, setLinks] = useState<Link[]>([]);
  const [repeatOffenders, setRepeatOffenders] = useState<RepeatOffender[]>([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [hoveredNode, setHoveredNode] = useState<Node | null>(null);
  
  // Graph container refs
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dimensions = { width: 700, height: 420 };

  // Physics simulation running state
  const [isSimulating, setIsSimulating] = useState(true);

  // Fetch Network Linkage Data
  useEffect(() => {
    const fetchGraphData = async () => {
      try {
        const res = await fetch('/api/network-graph');
        const data = await res.json();
        
        // Initialize node coordinates in a circular pattern to avoid overlaps
        const initializedNodes = (data.nodes || []).map((node: Node, i: number) => {
          const angle = (i / (data.nodes.length || 1)) * 2 * Math.PI;
          const radius = 150 + Math.random() * 50;
          return {
            ...node,
            x: 350 + Math.cos(angle) * radius,
            y: 210 + Math.sin(angle) * radius,
            vx: 0,
            vy: 0
          };
        });

        setNodes(initializedNodes);
        setLinks(data.links || []);
        setRepeatOffenders(data.repeatOffenders || []);
      } catch (err) {
        console.error("Error fetching graph data:", err);
      }
    };
    fetchGraphData();
  }, []);

  // Simple Physics Force Layout Engine in React
  useEffect(() => {
    if (!isSimulating || nodes.length === 0) return;

    let animationFrameId: number;

    const runSimulationStep = () => {
      setNodes(prevNodes => {
        // Create lookup of current nodes
        const nodeMap = new Map(prevNodes.map(n => [n.id, n]));
        
        // 1. Reset forces
        const fx = new Map(prevNodes.map(n => [n.id, 0]));
        const fy = new Map(prevNodes.map(n => [n.id, 0]));

        const width = dimensions.width;
        const height = dimensions.height;
        const center = { x: width / 2, y: height / 2 };

        // 2. Repulsive force between all nodes (Electrostatic repulsion)
        for (let i = 0; i < prevNodes.length; i++) {
          const n1 = prevNodes[i];
          for (let j = i + 1; j < prevNodes.length; j++) {
            const n2 = prevNodes[j];
            
            const dx = n2.x! - n1.x!;
            const dy = n2.y! - n1.y!;
            const distSq = dx * dx + dy * dy || 1;
            const dist = Math.sqrt(distSq);
            
            if (dist < 250) {
              const force = 350 / distSq; // repulsive coefficient
              const forceX = (dx / dist) * force;
              const forceY = (dy / dist) * force;
              
              fx.set(n1.id, fx.get(n1.id)! - forceX);
              fy.set(n1.id, fy.get(n1.id)! - forceY);
              fx.set(n2.id, fx.get(n2.id)! + forceX);
              fy.set(n2.id, fy.get(n2.id)! + forceY);
            }
          }

          // Centering gravity
          const dxCenter = center.x - n1.x!;
          const dyCenter = center.y - n1.y!;
          fx.set(n1.id, fx.get(n1.id)! + dxCenter * 0.015);
          fy.set(n1.id, fy.get(n1.id)! + dyCenter * 0.015);
        }

        // 3. Attractive force along links (Hooke's Spring Law)
        links.forEach(link => {
          const nSource = nodeMap.get(link.source);
          const nTarget = nodeMap.get(link.target);

          if (nSource && nTarget) {
            const dx = nTarget.x! - nSource.x!;
            const dy = nTarget.y! - nSource.y!;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            
            // Rest length = 90px
            const k = 0.045; // spring constant
            const force = (dist - 90) * k;
            const forceX = (dx / dist) * force;
            const forceY = (dy / dist) * force;

            fx.set(nSource.id, fx.get(nSource.id)! + forceX);
            fy.set(nSource.id, fy.get(nSource.id)! + forceY);
            fx.set(nTarget.id, fx.get(nTarget.id)! - forceX);
            fy.set(nTarget.id, fy.get(nTarget.id)! - forceY);
          }
        });

        // 4. Update coordinates & apply damping velocity
        return prevNodes.map(n => {
          const ax = fx.get(n.id)!;
          const ay = fy.get(n.id)!;
          
          let vx = (n.vx! + ax) * 0.75; // damping
          let vy = (n.vy! + ay) * 0.75;

          // Limit max speed
          const speed = Math.sqrt(vx * vx + vy * vy);
          const maxSpeed = 15;
          if (speed > maxSpeed) {
            vx = (vx / speed) * maxSpeed;
            vy = (vy / speed) * maxSpeed;
          }

          let x = n.x! + vx;
          let y = n.y! + vy;

          // Contain nodes within boundaries
          const borderPadding = 30;
          x = Math.max(borderPadding, Math.min(width - borderPadding, x));
          y = Math.max(borderPadding, Math.min(height - borderPadding, y));

          return {
            ...n,
            x,
            y,
            vx,
            vy
          };
        });
      });

      animationFrameId = requestAnimationFrame(runSimulationStep);
    };

    animationFrameId = requestAnimationFrame(runSimulationStep);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isSimulating, links.length]);

  // Handle Dragging / Node Positioning
  const handleDragNode = (id: string, clientX: number, clientY: number) => {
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

  // Node Color Helper
  const getNodeColor = (type: string) => {
    switch (type) {
      case 'case': return '#3b82f6';       // Blue Case
      case 'accused': return '#f43f5e';    // Red Accused
      case 'victim': return '#10b981';     // Green Victim
      case 'complainant': return '#f59e0b';// Yellow Complainant
      default: return '#9ca3af';
    }
  };

  const getRepeatOffenderDetail = (accusedName: string) => {
    return repeatOffenders.find(r => r.name.toLowerCase() === accusedName.toLowerCase());
  };

  return (
    <div className="space-y-6">
      
      {/* Platform Title Bar */}
      <div className="glass-panel p-4 rounded-xl flex items-center justify-between">
        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-widest text-blue-400">
            Criminological Link & Network Topology Analysis
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Dynamic node mappings tracking relationships between FIRs, suspects, victims, and common addresses.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setIsSimulating(!isSimulating)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors flex items-center space-x-1.5 ${isSimulating ? 'bg-indigo-950/30 border-indigo-500/50 text-indigo-400' : 'bg-gray-800 border-gray-700 text-gray-400'}`}
          >
            <Activity className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
            <span>{isSimulating ? 'Force Active' : 'Static Mode'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        
        {/* SVG Network Graph Box */}
        <div className="xl:col-span-3 glass-panel p-4 rounded-xl flex flex-col h-[500px]">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center space-x-2 text-gray-300">
              <MousePointer className="text-blue-400 w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Interactive Link Chart</span>
            </div>
            
            {/* Legend strip */}
            <div className="flex flex-wrap gap-3 text-[10px] uppercase font-bold text-gray-400">
              <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 mr-1.5"></span>Case</span>
              <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-red-500 mr-1.5"></span>Accused</span>
              <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1.5"></span>Victim</span>
              <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 mr-1.5"></span>Complainant</span>
            </div>
          </div>

          <div className="flex-1 w-full border border-police-border rounded-lg bg-[#05080f] overflow-hidden relative">
            <svg
              ref={svgRef}
              width="100%"
              height="100%"
              className="select-none cursor-grab active:cursor-grabbing"
              onClick={() => setSelectedNode(null)}
            >
              <defs>
                <marker
                  id="arrow"
                  viewBox="0 0 10 10"
                  refX="18"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#1e293b" />
                </marker>
              </defs>

              {/* Link Line rendering */}
              {links.map((link, index) => {
                const sourceNode = nodes.find(n => n.id === link.source);
                const targetNode = nodes.find(n => n.id === link.target);
                
                if (!sourceNode || !targetNode) return null;

                const isHovered = hoveredNode && (hoveredNode.id === link.source || hoveredNode.id === link.target);

                return (
                  <g key={index}>
                    <line
                      x1={sourceNode.x}
                      y1={sourceNode.y}
                      x2={targetNode.x}
                      y2={targetNode.y}
                      stroke={link.color}
                      strokeWidth={isHovered ? 3 : 1.5}
                      strokeOpacity={hoveredNode ? (isHovered ? 1 : 0.15) : 0.6}
                      className="transition-opacity duration-200"
                    />
                    {isHovered && (
                      <text
                        x={(sourceNode.x! + targetNode.x!) / 2}
                        y={(sourceNode.y! + targetNode.y!) / 2 - 4}
                        fill="#d1d5db"
                        fontSize={8}
                        fontWeight="bold"
                        textAnchor="middle"
                        className="bg-gray-900 px-1 py-0.5 rounded"
                      >
                        {link.relationship}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Node G circles rendering */}
              {nodes.map(node => {
                const nodeColor = getNodeColor(node.type);
                const isSelected = selectedNode && selectedNode.id === node.id;
                const isRepeat = node.type === 'accused' && getRepeatOffenderDetail(node.label);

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
                    }}
                    onMouseMove={(e) => {
                      if (e.buttons === 1) { // Left-click dragging
                        handleDragNode(node.id, e.clientX, e.clientY);
                      }
                    }}
                  >
                    {/* Ring highlight if repeat offender or selected */}
                    {(isRepeat || isSelected) && (
                      <circle
                        r={node.type === 'case' ? 24 : 18}
                        fill="none"
                        stroke={isRepeat ? '#8b5cf6' : nodeColor}
                        strokeWidth={2}
                        strokeDasharray={isRepeat ? "3 3" : undefined}
                        className={isRepeat ? "animate-spin" : undefined}
                        style={{ transformOrigin: '0 0', animationDuration: '8s' }}
                      />
                    )}

                    {/* Core Circle */}
                    <circle
                      r={node.type === 'case' ? 14 : 10}
                      fill={nodeColor}
                      stroke="#080c14"
                      strokeWidth={2.5}
                      className="transition-all duration-150 hover:scale-125"
                    />

                    {/* Short Text label */}
                    <text
                      y={node.type === 'case' ? 24 : 20}
                      fill="#e5e7eb"
                      fontSize={10}
                      fontWeight={node.type === 'case' || isRepeat ? "bold" : "normal"}
                      textAnchor="middle"
                      style={{ textShadow: '0 1px 3px rgba(0, 0, 0, 0.9)' }}
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Node inspector panel */}
        <div className="space-y-6 xl:col-span-1 flex flex-col justify-between">
          
          {/* Linked Record Inspector */}
          <div className="glass-panel p-4 rounded-xl flex-1 flex flex-col">
            <div className="flex items-center space-x-2 text-blue-400 border-b border-police-border pb-3 mb-3">
              <BookOpen className="w-5 h-5" />
              <span className="text-xs font-black tracking-wider uppercase">Linkage Inspector</span>
            </div>

            <div className="flex-1 overflow-y-auto pr-1">
              {!selectedNode ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-500">
                  <ShieldAlert size={32} className="mb-2 opacity-50" />
                  <p className="text-xs font-semibold">Click on any node in the linkage graph to view deep criminological intelligence & connections.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                      selectedNode.type === 'case' ? 'bg-blue-950 text-blue-400' :
                      selectedNode.type === 'accused' ? 'bg-red-950 text-red-400' :
                      selectedNode.type === 'victim' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-400'
                    }`}>
                      {selectedNode.type}
                    </span>
                    <h3 className="text-base font-extrabold text-white mt-1.5">{selectedNode.label}</h3>
                    {selectedNode.title && (
                      <p className="text-xs text-blue-400 font-semibold mt-0.5">{selectedNode.title}</p>
                    )}
                  </div>

                  {/* Demographic metadata */}
                  {selectedNode.age && (
                    <div className="bg-[#0e1424] p-2.5 rounded-lg border border-police-border text-xs space-y-1">
                      <p className="text-gray-400"><span className="font-semibold text-gray-300">Age:</span> {selectedNode.age} Years</p>
                      <p className="text-gray-400"><span className="font-semibold text-gray-300">Gender:</span> {selectedNode.gender === 1 ? 'Male' : 'Female'}</p>
                    </div>
                  )}

                  {/* Repeat offender flag */}
                  {selectedNode.type === 'accused' && getRepeatOffenderDetail(selectedNode.label) && (
                    <div className="bg-purple-950/20 border border-purple-800/40 p-3 rounded-lg text-xs">
                      <div className="flex items-center space-x-1.5 text-purple-400 font-black uppercase tracking-wider mb-2">
                        <ShieldAlert size={14} />
                        <span>Repeat Offender Profile</span>
                      </div>
                      
                      <div className="space-y-2">
                        <div>
                          <p className="text-[10px] text-gray-500 font-bold uppercase">Modus Operandi (MO)</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {getRepeatOffenderDetail(selectedNode.label)?.modusOperandi.map((mo, i) => (
                              <span key={i} className="bg-purple-900/30 text-purple-300 px-2 py-0.5 rounded text-[9px] border border-purple-700/30">
                                {mo}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-[10px] text-gray-500 font-bold uppercase">Associated Offences</p>
                          <p className="text-[11px] text-gray-300 mt-0.5 font-semibold">
                            Linked to <span className="text-purple-400 font-bold font-mono">{getRepeatOffenderDetail(selectedNode.label)?.caseCount}</span> distinct FIR cases.
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] text-gray-500 font-bold uppercase">Active Sections Associated</p>
                          <ul className="list-disc list-inside text-[9px] text-gray-400 mt-1 space-y-0.5">
                            {getRepeatOffenderDetail(selectedNode.label)?.sections.map((sec, i) => (
                              <li key={i} className="truncate" title={sec}>{sec}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Case facts brief */}
                  {selectedNode.type === 'case' && (
                    <div className="space-y-3">
                      <div className="bg-[#0e1424] p-3 rounded-lg border border-police-border">
                        <span className="text-[10px] text-gray-500 font-bold uppercase">Registered Date</span>
                        <p className="text-xs text-gray-300 font-mono mt-0.5">{selectedNode.registeredDate}</p>
                      </div>
                      
                      <div className="bg-[#0e1424] p-3 rounded-lg border border-police-border">
                        <span className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Brief Facts of Case</span>
                        <p className="text-xs text-gray-300 leading-relaxed italic">
                          "{selectedNode.briefFacts}"
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
