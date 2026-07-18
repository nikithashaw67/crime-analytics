import React, { useState, useEffect } from 'react';
import { 
  BrainCircuit, 
  Send, 
  Terminal, 
  History as HistoryIcon,
  Clock,
  ChevronRight,
  Info,
  Trash2,
  Play,
  Edit2
} from 'lucide-react';
import { i18n, Language } from '../i18n';
import { useFilters } from '../FilterContext';

interface AIPredictiveLogicProps {
  language: Language;
  onSwitchTab: (tab: 'gis' | 'network' | 'ai' | 'data' | 'analytics' | 'media', targetNode: string | null) => void;
  onSetSearchFilter: (searchKeyword: string | null) => void;
  onLocateOnMap: (coords: [number, number]) => void;
  onExportCaseDossier: (caseNo: string) => void;
  selectedCase?: any | null;
  onSelectCase?: (c: any) => void;
}

interface ChatItem {
  sender: 'user' | 'zia';
  text: string;
  details?: string;
  visualNodes?: any[];
  timeline?: any[];
  investigativeLeads?: any[];
  caseNo?: string;
}

// 1. Chronology Timeline Component
function ChronologyTimeline({ timeline }: { timeline: any[] }) {
  return (
    <div className="mt-4 p-4 bg-[#080d16] border border-police-border rounded-lg">
      <h4 className="text-xs uppercase font-extrabold text-blue-400 mb-3 tracking-wider flex items-center gap-1.5 select-none">
        <Clock size={12} /> Interactive Case Timeline
      </h4>
      <div className="space-y-4 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-blue-900/60">
        {timeline.map((step, idx) => (
          <div key={idx} className="relative pl-6 select-text">
            <span className={`absolute left-0.5 top-1.5 w-3.5 h-3.5 rounded-full border-2 bg-[#080d16] ${
              step.type === 'start' ? 'border-emerald-500' : step.type === 'end' ? 'border-red-500' : 'border-blue-500'
            }`}></span>
            <div>
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="font-extrabold text-gray-200">{step.time}</span>
                {step.gap && <span className="bg-blue-950/40 text-blue-400 border border-blue-900/40 px-1.5 py-0.5 rounded text-[10px]">{step.gap}</span>}
              </div>
              <p className="text-xs text-gray-300 mt-1 leading-relaxed">{step.event}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 2. Motive & Action Flowchart Component
function MotiveFlowchart({ nodes }: { nodes: any[] }) {
  const hasWeapon = nodes.some(n => n.type === 'weapon');
  const hasMotive = nodes.some(n => n.type === 'motive');
  
  return (
    <div className="mt-4 p-4 bg-[#080d16] border border-police-border rounded-lg">
      <h4 className="text-xs uppercase font-extrabold text-purple-400 mb-3 tracking-wider flex items-center gap-1.5 select-none">
        <BrainCircuit size={12} /> Motive & Action Flowchart
      </h4>
      <div className="overflow-x-auto w-full">
        <svg width="600" height="250" className="mx-auto select-none">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 2 L 10 5 L 0 8 z" fill="#3b82f6" />
            </marker>
          </defs>

          {hasMotive && <path d="M 120 110 Q 150 50 180 50" fill="none" stroke="#4b5563" strokeWidth="1.5" markerEnd="url(#arrow)" />}
          {hasWeapon && <path d="M 120 110 Q 150 170 180 170" fill="none" stroke="#4b5563" strokeWidth="1.5" markerEnd="url(#arrow)" />}
          
          {hasMotive && <path d="M 280 50 Q 320 50 340 110" fill="none" stroke="#4b5563" strokeWidth="1.5" markerEnd="url(#arrow)" />}
          {hasWeapon && <path d="M 280 170 Q 320 170 340 110" fill="none" stroke="#4b5563" strokeWidth="1.5" markerEnd="url(#arrow)" />}
          
          <path d="M 440 110 L 475 110" fill="none" stroke="#3b82f6" strokeWidth="2" strokeDasharray="3" className="animate-dash" markerEnd="url(#arrow)" />

          {nodes.map((node) => {
            let color = "border-gray-500 text-gray-300 bg-gray-900";
            if (node.type === 'accused') color = "border-red-500 text-red-400 bg-red-950/20";
            else if (node.type === 'motive') color = "border-yellow-500 text-yellow-400 bg-yellow-950/20";
            else if (node.type === 'weapon') color = "border-purple-500 text-purple-400 bg-purple-950/20";
            else if (node.type === 'impact') color = "border-orange-500 text-orange-400 bg-orange-950/20";
            else if (node.type === 'victim') color = "border-blue-500 text-blue-400 bg-blue-950/20";
            else if (node.type === 'vehicle') color = "border-teal-500 text-teal-400 bg-teal-950/20";

            const width = 110;
            const height = 45;
            const rx = node.x - width / 2;
            const ry = node.y - height / 2;

            return (
              <foreignObject key={node.id} x={rx} y={ry} width={width} height={height}>
                <div className={`w-full h-full border rounded-lg p-1.5 flex flex-col items-center justify-center text-center select-text flowchart-node ${color}`}>
                  <span className="text-[10px] uppercase font-bold opacity-60 tracking-wider leading-none">{node.type}</span>
                  <span className="text-xs font-extrabold truncate w-full mt-0.5 leading-normal">{node.label}</span>
                </div>
              </foreignObject>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

// 2b. DYNAMIC FACT-SPECIFIC MOTIVE & ACTION FLOWCHART WITH TRANSITIONS & GARBAGE COLLECTION
export function DynamicMotiveFlowchart({ caseNo, allCases }: { caseNo: string; allCases: any[] }) {
  const [nodes, setNodes] = useState<any[]>([]);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    // 1. Explicit Canvas Teardown & Garbage Collection Routine to prevent memory leaks
    const canvasElements = document.querySelectorAll('canvas');
    canvasElements.forEach(canvas => {
      try {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      } catch (err) {
        console.error("[GC] Canvas clear failure:", err);
      }
    });

    // Explicitly wipe flowchart SVG nodes from DOM
    const oldNodes = document.querySelectorAll('.flowchart-node');
    oldNodes.forEach(el => el.remove());

    // Wipe local state completely
    setNodes([]);
    setAnimating(false);

    const matchedCase = allCases.find(c => c.CaseNo === caseNo);
    if (matchedCase) {
      // 2. Dynamically construct flowchart nodes mapping based on CaseMasterID fields
      const classification = matchedCase.crimeName || matchedCase.categoryName || "Crime";
      const node1Label = classification.includes("Phish") ? "Phishing Trigger" : 
                         classification.includes("Assault") ? "Assault Event" :
                         classification.includes("Murder") ? "Murder Event" : `${classification} Trigger`;
                         
      const facts = (matchedCase.BriefFacts || matchedCase.briefFacts || "").toLowerCase();
      let vectorLabel = "Standard Vector";
      if (facts.includes("iron rod")) vectorLabel = "Iron Rod Vector";
      else if (facts.includes("apk") || facts.includes("link") || facts.includes("phish")) vectorLabel = "APK Link Vector";
      else if (facts.includes("knife")) vectorLabel = "Knife Vector";
      else if (facts.includes("hatchback") || facts.includes("car")) vectorLabel = "Hatchback Vector";
      else if (facts.includes("motorcycle") || facts.includes("bike")) vectorLabel = "Motorcycle Vector";
      else if (facts.includes("key")) vectorLabel = "Master Key Vector";
      else if (facts.includes("lock") || facts.includes("break")) vectorLabel = "Lock-Breaking Vector";

      let impactLabel = "Property Damage";
      if (facts.includes("murder") || facts.includes("killed") || facts.includes("death")) {
        impactLabel = "Fatal Trauma / Death";
      } else if (facts.includes("assault") || facts.includes("beat") || facts.includes("fracture") || facts.includes("injury")) {
        impactLabel = "Grievous Bone Fractures";
      } else {
        const amountMatch = facts.match(/(?:inr|rs\.?)\s*([0-9,]+)/i);
        if (amountMatch) {
          impactLabel = `Loss: INR ${amountMatch[1]}`;
        } else if (facts.includes("4,50,000")) {
          impactLabel = "Loss: INR 450,000";
        } else if (facts.includes("1,200,000")) {
          impactLabel = "Loss: INR 1,200,000";
        }
      }

      // Smooth transition animation delay to wipe state before rendering new canvas variables
      const timer = setTimeout(() => {
        setNodes([
          { id: 'n1', type: 'Origin/Trigger', label: node1Label, x: 100, y: 90, color: 'border-yellow-500 text-yellow-400 bg-yellow-950/20' },
          { id: 'n2', type: 'Vector', label: vectorLabel, x: 300, y: 90, color: 'border-purple-500 text-purple-400 bg-purple-950/20' },
          { id: 'n3', type: 'Impact', label: impactLabel, x: 500, y: 90, color: 'border-orange-500 text-orange-400 bg-orange-950/20' }
        ]);
        setAnimating(true);
      }, 150);

      return () => clearTimeout(timer);
    }
  }, [caseNo, allCases]);

  if (nodes.length === 0) {
    return (
      <div className="flex items-center justify-center p-6 text-gray-500 text-xs italic">
        Wiping flowchart tree and loading layout...
      </div>
    );
  }

  return (
    <div className={`mt-4 p-4 bg-[#080d16] border border-police-border rounded-lg transition-opacity duration-300 ${animating ? 'opacity-100' : 'opacity-0'}`}>
      <h4 className="text-xs uppercase font-extrabold text-purple-400 mb-3 tracking-wider flex items-center gap-1.5 select-none">
        <BrainCircuit size={12} /> Motive & Action Flowchart
      </h4>
      <div className="overflow-x-auto w-full">
        <svg width="600" height="180" className="mx-auto select-none">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 2 L 10 5 L 0 8 z" fill="#3b82f6" />
            </marker>
          </defs>

          {/* Connect Node 1 to Node 2 */}
          <line x1="165" y1="90" x2="230" y2="90" stroke="#4b5563" strokeWidth="2" markerEnd="url(#arrow)" />
          
          {/* Connect Node 2 to Node 3 */}
          <line x1="365" y1="90" x2="430" y2="90" stroke="#3b82f6" strokeWidth="2" strokeDasharray="3" className="animate-dash" markerEnd="url(#arrow)" />

          {nodes.map((node) => {
            const width = 130;
            const height = 50;
            const rx = node.x - width / 2;
            const ry = node.y - height / 2;

            return (
              <foreignObject key={node.id} x={rx} y={ry} width={width} height={height} className="flowchart-node">
                <div className={`w-full h-full border rounded-lg p-1.5 flex flex-col items-center justify-center text-center select-text transition-all duration-300 transform hover:scale-105 ${node.color}`}>
                  <span className="text-[9px] uppercase font-bold opacity-60 tracking-wider leading-none">{node.type}</span>
                  <span className="text-[11px] font-extrabold truncate w-full mt-0.5 leading-normal" title={node.label}>{node.label}</span>
                </div>
              </foreignObject>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

// 3. Suspect Venn Diagram Component
function SuspectVennDiagram({ title, overlaps }: { title: string; overlaps: string[] }) {
  return (
    <div className="p-4 bg-[#080d16] border border-police-border rounded-lg mt-3">
      <span className="text-xs uppercase font-extrabold text-amber-500 tracking-wider block mb-2 select-none">📊 Zia Suspect Venn Linkage</span>
      <div className="relative h-[160px] flex items-center justify-center select-none">
        <svg width="240" height="150" className="mx-auto">
          <circle cx="90" cy="75" r="55" fill="#3b82f6" fillOpacity="0.12" stroke="#3b82f6" strokeWidth="1.5" className="venn-circle" />
          <text x="50" y="75" fill="#93c5fd" fontSize="11" fontWeight="bold" textAnchor="middle">Current Case</text>
          
          <circle cx="150" cy="75" r="55" fill="#ef4444" fillOpacity="0.12" stroke="#ef4444" strokeWidth="1.5" className="venn-circle" />
          <text x="190" y="75" fill="#fca5a5" fontSize="11" fontWeight="bold" textAnchor="middle">Syndicate</text>

          <text x="120" y="142" fill="#a78bfa" fontSize="10" fontWeight="bold" textAnchor="middle">{title}</text>
        </svg>
        
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div className="bg-[#0b101c]/90 border border-purple-500/30 p-2 rounded text-xs font-mono text-purple-300 font-extrabold max-w-[110px] text-center shadow-lg">
            {overlaps.map((item, idx) => (
              <div key={idx} className="truncate">• {item}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// 4. Investigative Leads Panel Component
function InvestigativeLeadsPanel({ 
  leads, 
  onLocateOnMap, 
  onSwitchTab
}: { 
  leads: any[]; 
  onLocateOnMap: (coords: [number, number]) => void; 
  onSwitchTab: (tab: 'gis' | 'network' | 'ai' | 'data' | 'analytics' | 'media', targetNode: string | null) => void;
}) {
  return (
    <div className="mt-4 border border-police-border rounded-lg bg-[#0a0f1d] overflow-hidden">
      <div className="bg-[#121828] border-b border-police-border px-3 py-2 flex justify-between items-center select-none">
        <span className="text-xs uppercase font-black text-rose-400 tracking-wider flex items-center gap-1.5">
          ⚡ Zia Predictive Leads to Solve Case
        </span>
      </div>
      <div className="p-3 space-y-4">
        {/* Potentially render the Unified Mobile Criminal Cell Syndicate Alert Card */}
        {leads.some(l => l.id === "L1" || l.id === "L2" || l.title.toLowerCase().includes("karthik") || l.title.toLowerCase().includes("eb")) && (
          <div className="bg-red-950/20 border border-red-500/40 p-4.5 rounded-lg text-xs space-y-3 relative shadow-lg">
            <span className="text-[10px] bg-red-900 border border-red-600 text-red-100 px-1.5 py-0.5 rounded font-black tracking-wider uppercase">
              🚨 ZIA SYNDICATE WARNING: MOBILE CRIMINAL CELL
            </span>
            <h5 className="font-extrabold text-red-200 text-sm">Cross-Case Escape Intersections (Bengaluru Grid)</h5>
            <p className="text-gray-200 text-xs leading-relaxed select-text font-sans">
              Zia NLP has correlated escape vectors across 4 active files:
            </p>
            <div className="bg-black/40 border border-police-border/40 p-2.5 rounded text-xs space-y-2.5 font-mono text-gray-400 select-text">
              <div>• <span className="text-pink-400 font-bold">CR/1001/2024 (Murder)</span>: Escape route logged in white hatchback. Weapon profile: Iron Rod.</div>
              <div>• <span className="text-pink-400 font-bold">CR/1016/2024 (Assault)</span>: Intercepted in Banashankari. Weapon profile: Iron Rod.</div>
              <div>• <span className="text-amber-400 font-bold">CR/1011/2024 (Snatching)</span>: Jayanagar getaway overlaps GPS track of hatchback.</div>
              <div>• <span className="text-emerald-400 font-bold">CR/0009/2024 (Phishing)</span>: Transaction mule coordinates link back to cell base.</div>
            </div>
            <p className="text-xs text-gray-400 italic font-sans">Recommended Dispatch: Deploy tactical patrol routes to intersections of Koramangala, Banashankari, and Yelahanka.</p>
          </div>
        )}

        {leads.map((lead) => (
          <div key={lead.id} className="bg-[#070b14] border border-police-border/40 p-3 rounded-lg text-xs space-y-2.5 relative">
            <div className="flex justify-between items-center select-none">
              <span className={`text-[10px] px-2 py-0.5 rounded font-black tracking-wider uppercase ${
                lead.priority === 'HIGH' ? 'bg-red-950 border border-red-800 text-red-400' : 'bg-amber-950 border border-amber-800 text-amber-400'
              }`}>
                {lead.priority} Priority
              </span>
              <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">{lead.type === 'venn' ? 'Venn Overlay' : 'Investigative Lead'}</span>
            </div>
            
            <h5 className="font-extrabold text-gray-200 text-sm select-text">{lead.title}</h5>
            <p className="text-gray-300 text-xs leading-relaxed select-text">{lead.description}</p>

            {lead.type === 'venn' && lead.vennOverlaps && (
              <SuspectVennDiagram title={lead.vennTitle || "Venn Analysis"} overlaps={lead.vennOverlaps} />
            )}

            {(lead.latitude && lead.longitude) || lead.suspectNode ? (
              <div className="pt-1 flex gap-2 select-none">
                {lead.latitude && lead.longitude && (
                  <button
                    onClick={() => onLocateOnMap([lead.latitude, lead.longitude])}
                    className="bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 border border-blue-500/30 px-2.5 py-1.5 rounded text-xs font-extrabold flex items-center gap-1 transition-colors"
                  >
                    📍 Fly to Map Coordinates
                  </button>
                )}
                {lead.suspectNode && (
                  <button
                    onClick={() => onSwitchTab('network', lead.suspectNode)}
                    className="bg-purple-600/20 hover:bg-purple-600/40 text-purple-400 border border-purple-500/30 px-2.5 py-1.5 rounded text-xs font-extrabold flex items-center gap-1 transition-colors"
                  >
                    🕸️ Center Suspect Syndicate Node
                  </button>
                )}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AIPredictiveLogic({ 
  language, 
  onSwitchTab, 
  onSetSearchFilter,
  onLocateOnMap,
  onExportCaseDossier,
  selectedCase,
  onSelectCase
}: AIPredictiveLogicProps) {
  const t = i18n[language];
  const { filters } = useFilters();
  const [allCases, setAllCases] = useState<any[]>([]);

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const res = await fetch('/api/gis-data');
        const data = await res.json();
        setAllCases(data.cases || []);
      } catch (err) {
        console.error("Error loading cases in AI panel:", err);
      }
    };
    fetchCases();
  }, []);
  
  // Terminal and Chat log states
  const [query, setQuery] = useState('');
  const [chatLog, setChatLog] = useState<ChatItem[]>([
    { 
      sender: 'zia', 
      text: "KSP Command Center active. Ask me to map criminal linkages or analyze legal sections.\n\n*Examples:*\n* \"*Show criminal network for Karthik Raja*\"\n* \"*Explain charges for Case 10001*\"" 
    }
  ]);
  const [loadingChat, setLoadingChat] = useState(false);
  const [historyList, setHistoryList] = useState<any[]>([]);
  const [selectedHistoryId, setSelectedHistoryId] = useState<number | null>(null);

  // Fetch past query history from server
  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/ai-chat/history');
      const data = await res.json();
      setHistoryList(data.history || []);
    } catch (err) {
      console.error("Error loading chat history:", err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Submit query logic
  const executeQuery = async (queryText: string) => {
    if (!queryText.trim()) return;

    setChatLog(prev => [...prev, { sender: 'user', text: queryText }]);
    setLoadingChat(true);

    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: queryText, lang: language })
      });
      const data = await res.json();

      setChatLog(prev => [...prev, { 
        sender: 'zia', 
        text: data.message, 
        details: data.details,
        visualNodes: data.visualNodes,
        timeline: data.timeline,
        investigativeLeads: data.investigativeLeads,
        caseNo: data.caseNo
      }]);

      if (data.caseNo && onSelectCase) {
        const matched = allCases.find(c => c.CaseNo === data.caseNo);
        if (matched) {
          onSelectCase(matched);
        }
      }

      if (data.action === "SWITCH_TAB" && data.tab === "network") {
        setTimeout(() => {
          onSwitchTab('network', data.targetNode);
        }, 1200);
      } else if (data.action === "FILTER_CASES") {
        setTimeout(() => {
          onSetSearchFilter(data.searchQuery);
        }, 1200);
      }

      fetchHistory();
    } catch (err) {
      console.error("Error executing query:", err);
      setChatLog(prev => [...prev, { 
        sender: 'zia', 
        text: "Error executing Zia Natural Language parser. Check connection to Catalyst Gateway." 
      }]);
    } finally {
      setLoadingChat(false);
    }
  };

  const deleteHistoryItem = async (id: number) => {
    try {
      const res = await fetch(`/api/ai-chat/history/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchHistory();
        if (selectedHistoryId === id) {
          setSelectedHistoryId(null);
        }
      }
    } catch (err) {
      console.error("Error deleting history item:", err);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    const textToSend = query;
    setQuery('');
    executeQuery(textToSend);
  };

  return (
    <div className="space-y-6">
      
      {/* Platform Title */}
      <div className="glass-panel p-4 rounded-xl flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-widest text-blue-400">
            KSP AI Predictive Analytics & Zia Command Hub
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Dedicated workspace for structural timeline analysis, tactical blueprints, and interactive case-solving queries.
          </p>
        </div>
        
        {/* Dynamic Spatiotemporal Indicator */}
        {(filters.district || filters.timeSlice || filters.startDate || filters.endDate || filters.search) && (
          <div className="text-[10px] bg-indigo-950/40 border border-indigo-800/40 px-3 py-1 rounded font-mono text-indigo-300">
            <span className="font-extrabold text-indigo-400 uppercase mr-1">State Synced:</span>
            {filters.district && <span>Unit: {filters.district} </span>}
            {filters.timeSlice && <span>Time: {filters.timeSlice} </span>}
            {filters.search && <span>Search: "{filters.search}" </span>}
          </div>
        )}
      </div>

      {/* Grid: Spacious 2-Column layout for full width Console workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        
        {/* Column 1: Chat History List (25% width) */}
        <div className="xl:col-span-1 glass-panel p-5 rounded-xl flex flex-col h-[720px] justify-between">
          <div className="flex items-center space-x-2 border-b border-police-border pb-3 mb-3 text-purple-400 select-none">
            <HistoryIcon size={16} />
            <span className="text-base font-extrabold uppercase tracking-wider text-gray-200">Chat History</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {historyList.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-3 text-gray-500 text-xs select-none">
                <Info size={18} className="mb-1 opacity-50" />
                <p>No queries found in history.</p>
              </div>
            ) : (
              historyList.map((chat) => (
                <div
                  key={chat.id}
                  className={`w-full bg-[#0c111e] border rounded-lg text-xs transition-all duration-200 p-2.5 space-y-2 ${
                    selectedHistoryId === chat.id ? 'border-purple-500/80 shadow-md' : 'border-police-border hover:border-purple-500/30'
                  }`}
                >
                  <div 
                    onClick={() => setSelectedHistoryId(selectedHistoryId === chat.id ? null : chat.id)}
                    className="flex items-start gap-2 cursor-pointer select-none"
                  >
                    <ChevronRight size={12} className={`text-purple-400 shrink-0 mt-0.5 transition-transform duration-200 ${selectedHistoryId === chat.id ? 'rotate-90' : ''}`} />
                    <div className="overflow-hidden flex-1">
                      <p className="text-gray-300 font-semibold truncate">{chat.query}</p>
                      <p className="text-xs text-gray-500 font-mono mt-1">
                        {new Date(chat.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>

                  {selectedHistoryId === chat.id && (
                    <div className="pt-2 border-t border-police-border/50 flex gap-1.5 justify-end select-none">
                      <button
                        onClick={() => {
                          setQuery(chat.query);
                          setSelectedHistoryId(null);
                        }}
                        title="Copy query to console input"
                        className="bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-400 border border-indigo-500/20 px-2 py-1 rounded text-xs font-extrabold transition-colors flex items-center gap-1"
                      >
                        <Edit2 size={10} /> Pre-fill
                      </button>
                      <button
                        onClick={() => {
                          executeQuery(chat.query);
                          setSelectedHistoryId(null);
                        }}
                        title="Run query immediately"
                        className="bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded text-xs font-extrabold transition-colors flex items-center gap-1"
                      >
                        <Play size={10} /> Run
                      </button>
                      <button
                        onClick={() => deleteHistoryItem(chat.id)}
                        title="Delete from history"
                        className="bg-rose-600/25 hover:bg-rose-600/45 text-rose-400 border border-rose-500/30 px-2 py-1 rounded text-xs font-extrabold transition-colors flex items-center gap-1"
                      >
                        <Trash2 size={10} /> Delete
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Column 2: Zia Terminal (Main Chat View) - Spacious 75% width (3 Cols Span) */}
        <div className="xl:col-span-3 glass-panel p-6 rounded-xl flex flex-col h-[720px] justify-between">
          <div className="flex items-center space-x-2 border-b border-police-border pb-3 mb-3 select-none">
            <Terminal className="text-purple-400 w-5 h-5" />
            <span className="text-lg font-extrabold uppercase tracking-wider text-gray-200">
              {t.askZia}
            </span>
          </div>

          {/* Dialogue log area */}
          <div className="flex-1 overflow-y-auto space-y-5 pr-2 mb-4 font-mono text-sm">
            
            {/* Active Focused Case Visual Map */}
            {selectedCase && (
              <div className="p-5.5 rounded-xl border bg-[#0a0f1d] border-cyan-500/30 shadow-lg select-text animate-fadeIn">
                <div className="flex justify-between items-center border-b border-police-border/40 pb-2 mb-3">
                  <div className="flex items-center space-x-2">
                    <BrainCircuit className="text-cyan-400 w-4.5 h-4.5 animate-pulse" />
                    <span className="text-xs uppercase font-extrabold tracking-wider text-white">
                      Active Focused Case: <span className="font-mono text-cyan-400">{selectedCase.CaseNo}</span>
                    </span>
                  </div>
                  <button 
                    onClick={() => onSelectCase?.(null)}
                    className="text-gray-500 hover:text-white font-bold text-xs"
                  >
                    Clear Focus
                  </button>
                </div>
                
                <DynamicMotiveFlowchart caseNo={selectedCase.CaseNo} allCases={allCases} />
              </div>
            )}
            {chatLog.map((chat, i) => (
              <div 
                key={i} 
                className={`p-5.5 rounded-xl border ${
                  chat.sender === 'user' 
                    ? 'bg-blue-950/20 border-blue-800/40 text-blue-300 ml-16' 
                    : 'bg-indigo-950/10 border-police-border text-gray-200 mr-16'
                }`}
              >
                <div className="flex items-center space-x-1.5 font-bold uppercase text-xs mb-2.5 text-gray-500 select-none">
                  <BrainCircuit size={12} className={chat.sender === 'zia' ? 'text-purple-400' : 'text-blue-400'} />
                  <span>{chat.sender === 'zia' ? 'Zia NLP System' : 'Investigating Officer'}</span>
                </div>
                
                {/* Text Content */}
                <p className="whitespace-pre-line leading-relaxed select-text">{chat.text}</p>
                
                {/* Visual Motive & Action Flowchart overlay */}
                {chat.caseNo ? (
                  <DynamicMotiveFlowchart caseNo={chat.caseNo} allCases={allCases} />
                ) : (
                  chat.visualNodes && chat.visualNodes.length > 0 && (
                    <MotiveFlowchart nodes={chat.visualNodes} />
                  )
                )}

                {/* Chronology Timeline overlay */}
                {chat.timeline && chat.timeline.length > 0 && (
                  <ChronologyTimeline timeline={chat.timeline} />
                )}

                {/* Case Solving Leads Checklist Venn overlay */}
                {chat.investigativeLeads && chat.investigativeLeads.length > 0 && (
                  <InvestigativeLeadsPanel 
                    leads={chat.investigativeLeads} 
                    onLocateOnMap={onLocateOnMap} 
                    onSwitchTab={onSwitchTab} 
                  />
                )}

                {/* Details Breakdown Panel (IPC/BNS Charge explainers) */}
                {chat.details && (
                  <div className="mt-3 pt-3 border-t border-police-border text-gray-300 font-sans leading-relaxed select-text">
                    <div dangerouslySetInnerHTML={{ __html: chat.details.replace(/\n/g, '<br/>') }} />
                  </div>
                )}

                {chat.caseNo && (
                  <div className="mt-3 pt-2.5 border-t border-police-border/50 flex gap-2 select-none justify-end">
                    <button
                      onClick={() => onExportCaseDossier(chat.caseNo!)}
                      className="bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded text-[10px] font-extrabold transition-colors flex items-center gap-1 animate-pulse"
                    >
                      📜 Export Complete Dossier
                    </button>
                  </div>
                )}
              </div>
            ))}
            
            {loadingChat && (
              <div className="flex items-center space-x-2 text-gray-500 italic p-2.5 select-none">
                <span className="w-2 h-2 rounded-full bg-purple-500 animate-ping"></span>
                <span>Zia NLP parser compiling search indexes...</span>
              </div>
            )}
          </div>

          {/* Terminal Input Form */}
          <form onSubmit={handleFormSubmit} className="flex gap-3 select-none">
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Ask Zia to analyze, map, or link cases..."
              className="flex-1 bg-[#090d16] border border-police-border rounded-lg px-4 py-3 text-sm font-mono text-white focus:outline-none focus:border-purple-500"
              required
            />
            <button
              type="submit"
              disabled={loadingChat || !query.trim()}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-800 text-white px-5 py-3 rounded-lg text-sm transition-colors flex items-center justify-center font-bold"
            >
              <Send size={14} />
            </button>
          </form>
        </div>

      </div>

    </div>
  );
}
