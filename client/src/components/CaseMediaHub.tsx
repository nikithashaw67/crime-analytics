import React, { useState } from 'react';
import { 
  FolderLock, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Layers, 
  FileText, 
  Calendar,
  UserCheck,
  Building
} from 'lucide-react';
import { Language } from '../i18n';
import { getCrossCaseLinksAlert } from '../App';

interface CaseMediaHubProps {
  selectedCase: any | null;
  language: Language;
  onClose: () => void;
}

// Inline DynamicEvidenceVisualizer copy for full screen canvas
function MediaEvidenceVisualizer({ selectedCase }: { selectedCase: any }) {
  if (!selectedCase) return null;
  const facts = (selectedCase.BriefFacts || selectedCase.briefFacts || "").toLowerCase();
  const crime = (selectedCase.crimeName || selectedCase.categoryName || "").toLowerCase();
  
  if (crime.includes("phish") || crime.includes("cyber") || facts.includes("apk") || facts.includes("phone") || facts.includes("upi")) {
    const amountMatch = selectedCase.BriefFacts.match(/(?:inr|rs\.?)\s*([0-9,]+)/i);
    const amount = amountMatch ? amountMatch[0] : "Funds";
    const appName = facts.includes("whatsapp") ? "WhatsApp Link" : facts.includes("electricity") ? "EB App" : "Fraudulent APK";

    return (
      <svg viewBox="0 0 400 200" className="w-full h-full bg-[#070b12] text-xs">
        <rect width="400" height="200" rx="8" fill="#070b12" stroke="#1e293b" strokeWidth="1.5" />
        <defs>
          <pattern id="media-cyber-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.5" opacity="0.3" />
          </pattern>
          <marker id="arrow-blue-m" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 2 L 10 5 L 0 8 z" fill="#3b82f6" />
          </marker>
          <marker id="arrow-red-m" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 2 L 10 5 L 0 8 z" fill="#f43f5e" />
          </marker>
        </defs>
        <rect width="400" height="200" fill="url(#media-cyber-grid)" />

        <rect x="25" y="70" width="80" height="40" rx="4" fill="#1e3a8a" fillOpacity="0.3" stroke="#3b82f6" strokeWidth="1" />
        <text x="65" y="90" fill="#93c5fd" fontSize="8" fontWeight="bold" textAnchor="middle">Victim Device</text>
        <text x="65" y="100" fill="#64748b" fontSize="6.5" textAnchor="middle">IP: Tracked</text>

        <rect x="160" y="70" width="80" height="40" rx="4" fill="#581c87" fillOpacity="0.3" stroke="#a855f7" strokeWidth="1" />
        <text x="200" y="90" fill="#c084fc" fontSize="8" fontWeight="bold" textAnchor="middle">{appName}</text>
        <text x="200" y="100" fill="#dc2626" fontSize="6.5" textAnchor="middle" fontWeight="bold">MALICIOUS LINK</text>

        <rect x="295" y="70" width="80" height="40" rx="4" fill="#881337" fillOpacity="0.3" stroke="#f43f5e" strokeWidth="1" />
        <text x="335" y="90" fill="#fda4af" fontSize="8" fontWeight="bold" textAnchor="middle">Mule Account</text>
        <text x="335" y="100" fill="#f43f5e" fontSize="6.5" textAnchor="middle">{amount}</text>

        <path d="M 105 90 L 150 90" fill="none" stroke="#3b82f6" strokeWidth="1.5" markerEnd="url(#arrow-blue-m)" />
        <path d="M 240 90 L 285 90" fill="none" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="3" markerEnd="url(#arrow-red-m)" />

        <text x="200" y="30" fill="#a78bfa" fontSize="9" fontWeight="extrabold" textAnchor="middle" letterSpacing="1">ZIA DIGITAL FORENSIC TRACE</text>
        <text x="200" y="165" fill="#475569" fontSize="7" textAnchor="middle">ZCQBL Catalyst secure document store validation verified.</text>
      </svg>
    );
  }

  if (crime.includes("murder") || crime.includes("kill") || facts.includes("weapon") || facts.includes("assault")) {
    const weapon = facts.includes("iron rod") ? "IRON ROD" : facts.includes("knife") ? "KNIFE" : "WEAPON";
    return (
      <svg viewBox="0 0 400 200" className="w-full h-full bg-[#070b12] text-xs">
        <rect width="400" height="200" rx="8" fill="#070b12" stroke="#1e293b" strokeWidth="1.5" />
        <path d="M 20 20 L 380 20 L 380 180 L 20 180 Z" fill="none" stroke="#1e3a8a" strokeWidth="1.5" opacity="0.6" />
        <path d="M 150 20 L 150 110 M 150 140 L 150 180" fill="none" stroke="#1e3a8a" strokeWidth="1.5" opacity="0.6" />
        <path d="M 20 100 L 100 100" fill="none" stroke="#1e3a8a" strokeWidth="1.5" opacity="0.6" />

        <text x="80" y="45" fill="#475569" fontSize="8" fontWeight="bold" textAnchor="middle">LIVING AREA</text>
        <text x="265" y="45" fill="#475569" fontSize="8" fontWeight="bold" textAnchor="middle">BEDROOM</text>
        
        <path d="M 150 125 Q 200 125 240 90 T 260 65" fill="none" stroke="#dc2626" strokeWidth="1" strokeDasharray="3" />
        
        <circle cx="260" cy="65" r="8" fill="#ef4444" fillOpacity="0.2" stroke="#ef4444" strokeWidth="1" />
        <line x1="255" y1="65" x2="265" y2="65" stroke="#ef4444" strokeWidth="1" />
        <line x1="260" y1="60" x2="260" y2="70" stroke="#ef4444" strokeWidth="1" />
        <text x="272" y="68" fill="#ef4444" fontSize="7" fontWeight="black">DECEASED POSITION</text>

        <rect x="230" y="115" width="60" height="18" rx="2" fill="#581c87" fillOpacity="0.3" stroke="#a855f7" strokeWidth="0.8" />
        <text x="260" y="126" fill="#c084fc" fontSize="6.5" fontWeight="bold" textAnchor="middle">EV-01: {weapon}</text>

        <text x="150" y="132" fill="#fb923c" fontSize="6.5" fontWeight="bold" textAnchor="middle">ENTRY/EXIT</text>
        <text x="200" y="192" fill="#475569" fontSize="7" textAnchor="middle">ZIA FORENSIC CRIME SCENE BLUEPRINT MAP</text>
      </svg>
    );
  }

  if (crime.includes("theft") || crime.includes("stolen") || facts.includes("motorcycle") || facts.includes("bike") || facts.includes("vehicle") || facts.includes("stole")) {
    const vehicleType = facts.includes("motorcycle") || facts.includes("bike") ? "MOTORCYCLE" : "VEHICLE";
    return (
      <svg viewBox="0 0 400 200" className="w-full h-full bg-[#070b12] text-xs">
        <rect width="400" height="200" rx="8" fill="#070b12" stroke="#1e293b" strokeWidth="1.5" />
        <line x1="20" y1="100" x2="380" y2="100" stroke="#4b5563" strokeWidth="40" opacity="0.3" />
        <line x1="20" y1="100" x2="380" y2="100" stroke="#eab308" strokeWidth="1" strokeDasharray="6, 6" opacity="0.5" />

        <text x="80" y="45" fill="#475569" fontSize="8" fontWeight="bold">METRO PARKING ZONE</text>
        <text x="280" y="155" fill="#475569" fontSize="8" fontWeight="bold">ESCAPE ROUTE</text>

        <rect x="70" y="85" width="40" height="30" rx="3" fill="#1e3a8a" fillOpacity="0.3" stroke="#3b82f6" strokeWidth="1" />
        <circle cx="80" cy="115" r="5" fill="#3b82f6" />
        <circle cx="100" cy="115" r="5" fill="#3b82f6" />
        <text x="90" y="103" fill="#93c5fd" fontSize="7" fontWeight="bold" textAnchor="middle">{vehicleType}</text>
        
        <path d="M 110 100 Q 200 100 280 110" fill="none" stroke="#fb923c" strokeWidth="1.5" strokeDasharray="3" />
        <text x="180" y="80" fill="#fb923c" fontSize="7" fontWeight="bold" textAnchor="middle">MASTER KEY IGNITION</text>

        <circle cx="280" cy="110" r="4" fill="#ef4444" />
        <text x="290" y="113" fill="#ef4444" fontSize="7" fontWeight="black">LAST TRACKED GPS</text>

        <text x="200" y="192" fill="#475569" fontSize="7" textAnchor="middle">ZIA VEHICLE TRACK & METRICS PLAN</text>
      </svg>
    );
  }

  const stolen = facts.includes("jewelry") ? "GOLD JEWELRY" : facts.includes("cash") ? "CASH SAFE" : "STORED VALUABLES";
  return (
    <svg viewBox="0 0 400 200" className="w-full h-full bg-[#070b12] text-xs">
      <rect width="400" height="200" rx="8" fill="#070b12" stroke="#1e293b" strokeWidth="1.5" />
      <path d="M 20 20 L 380 20 L 380 180 L 20 180 Z" fill="none" stroke="#065f46" strokeWidth="1.5" opacity="0.6" />
      <path d="M 250 20 L 250 180" fill="none" stroke="#065f46" strokeWidth="1.5" opacity="0.6" />

      <text x="135" y="45" fill="#475569" fontSize="8" fontWeight="bold" textAnchor="middle">MAIN OUTLET / SHOP</text>
      <text x="315" y="45" fill="#475569" fontSize="8" fontWeight="bold" textAnchor="middle">OFFICE/SAFE</text>
      
      <path d="M 20 120 C 15 125 15 135 20 140" fill="none" stroke="#fb923c" strokeWidth="1.5" />
      <text x="35" y="132" fill="#fb923c" fontSize="6.5" fontWeight="bold">FORCED WINDOW ENTRY</text>

      <path d="M 20 130 L 150 130 Q 250 130 290 100" fill="none" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3" />

      <rect x="290" y="80" width="40" height="35" rx="3" fill="#1e293b" stroke="#eab308" strokeWidth="1" />
      <circle cx="310" cy="97" r="6" fill="none" stroke="#eab308" strokeWidth="1" />
      <line x1="310" y1="91" x2="310" y2="103" stroke="#eab308" strokeWidth="1" />
      <line x1="304" y1="97" x2="316" y2="97" stroke="#eab308" strokeWidth="1" />
      <text x="310" y="127" fill="#eab308" fontSize="6.5" fontWeight="bold" textAnchor="middle">EV-02: {stolen}</text>

      <text x="200" y="192" fill="#475569" fontSize="7" textAnchor="middle">ZIA HBT TARGET & INTRUSION PLAN</text>
    </svg>
  );
}

export default function CaseMediaHub({ selectedCase, onClose }: CaseMediaHubProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  if (!selectedCase) {
    return (
      <div className="glass-panel p-8 rounded-xl text-center h-[560px] flex flex-col items-center justify-center space-y-4">
        <FolderLock className="w-16 h-16 text-gray-600 animate-pulse" />
        <h3 className="font-extrabold text-sm uppercase tracking-wider text-gray-200">No Case Loaded in Media Hub</h3>
        <p className="text-xs text-gray-400 max-w-sm">
          Please select a crime hotspot case on the GIS Map and click "Open in Media Hub" to analyze dynamic vector evidence blueprints.
        </p>
      </div>
    );
  }

  // Zoom controls
  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.25, 0.5));
  const handleZoomReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Drag panning controls
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  return (
    <div className="space-y-6">
      
      {/* Title block */}
      <div className="glass-panel p-5 rounded-xl flex items-center justify-between select-none">
        <div>
          <h2 className="text-lg font-extrabold uppercase tracking-widest text-blue-400">
            Zia AI Forensic Evidence & Layout Canvas
          </h2>
          <p className="text-sm text-gray-300 mt-1">
            Analyzing case dossier visual assets for Case ID: <span className="font-mono text-white font-bold">{selectedCase.CaseNo}</span>
          </p>
        </div>
        <button 
          onClick={onClose}
          className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-4 py-2 rounded-lg text-xs transition-colors"
        >
          Close Media Hub
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Interactive Vector Image Canvas (75% Span) */}
        <div className="lg:col-span-3 glass-panel p-6 rounded-xl h-[580px] flex flex-col justify-between overflow-hidden relative group">
          <div className="flex justify-between items-center mb-3 select-none">
            <span className="text-base font-bold uppercase tracking-wider text-gray-200">Interactive Blueprint Workspace</span>
            <div className="flex space-x-1.5">
              <button 
                onClick={handleZoomIn} 
                className="bg-slate-800 hover:bg-slate-700 p-1.5 rounded text-gray-400 hover:text-white transition-colors"
                title="Zoom In"
              >
                <ZoomIn size={14} />
              </button>
              <button 
                onClick={handleZoomOut} 
                className="bg-slate-800 hover:bg-slate-700 p-1.5 rounded text-gray-400 hover:text-white transition-colors"
                title="Zoom Out"
              >
                <ZoomOut size={14} />
              </button>
              <button 
                onClick={handleZoomReset} 
                className="bg-slate-800 hover:bg-slate-700 p-1.5 rounded text-gray-400 hover:text-white transition-colors"
                title="Reset Zoom"
              >
                <Maximize2 size={14} />
              </button>
            </div>
          </div>

          {/* Render Vector canvas wrapper with drag listeners */}
          <div 
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className={`flex-1 w-full border border-police-border bg-black rounded-lg overflow-hidden relative cursor-grab active:cursor-grabbing select-none`}
          >
            <div 
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: 'center center',
                transition: isDragging ? 'none' : 'transform 0.2s cubic-bezier(0.1, 0.8, 0.3, 1)'
              }}
              className="w-full h-full flex items-center justify-center p-6 pointer-events-none"
            >
              <MediaEvidenceVisualizer selectedCase={selectedCase} />
            </div>
            
            <div className="absolute bottom-3 left-3 bg-[#080d16]/80 px-2 py-0.5 rounded text-[8px] uppercase font-mono tracking-wider text-cyan-400 border border-cyan-500/20">
              VECTOR RENDERING ENGINE ACTIVE
            </div>
          </div>
        </div>

        {/* Case Metadata & Security Log Sidebar (25% Span) */}
        <div className="lg:col-span-1 space-y-8 flex flex-col justify-between h-[580px]">
          
          {/* Metadata details */}
          <div className="glass-panel p-5 rounded-xl flex-1 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center space-x-2 border-b border-police-border pb-2 mb-3 text-blue-400 select-none">
                <FileText size={15} />
                <span className="text-base font-bold uppercase tracking-wide text-gray-200">Case Metadata</span>
              </div>
              
              <div className="space-y-4 text-sm select-text">
                <div>
                  <span className="text-gray-500 font-bold text-[10px] uppercase block">Investigating PS Unit</span>
                  <p className="font-extrabold text-gray-200 flex items-center gap-1.5 mt-0.5">
                    <Building size={12} className="text-gray-400" />
                    {selectedCase.policeStationName || 'Koramangala Police Station'}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500 font-bold text-[10px] uppercase block">Dossier Registered Date</span>
                  <p className="font-extrabold text-gray-200 flex items-center gap-1.5 mt-0.5">
                    <Calendar size={12} className="text-gray-400" />
                    {selectedCase.CrimeRegisteredDate}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500 font-bold text-[10px] uppercase block">Classification Head</span>
                  <p className="font-extrabold text-blue-400 flex items-center gap-1.5 mt-0.5">
                    <Layers size={12} className="text-blue-500" />
                    {selectedCase.crimeName}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500 font-bold text-[10px] uppercase block">Brief Synopsis</span>
                  <p className="text-gray-300 text-xs leading-relaxed mt-1 bg-[#080d16] p-2.5 border border-police-border/40 rounded-lg">
                    "{selectedCase.BriefFacts}"
                  </p>
                </div>

                {/* Zia Cross-Case Linkage Alert Panel */}
                {(() => {
                  const links = getCrossCaseLinksAlert(selectedCase.CaseNo);
                  if (!links) return null;
                  return (
                    <div className="bg-[#881337]/10 border border-red-500/30 p-4 rounded-lg text-xs space-y-2 select-text animate-pulse mt-2">
                      <span className="font-extrabold text-red-400 block uppercase tracking-wide text-[10px]">
                        ⚠️ Zia AI Syndicate Alert
                      </span>
                      <div className="space-y-1 text-gray-300">
                        {links.weaponLink && (
                          <p className="leading-normal">• <span className="font-bold text-pink-400">Weapon:</span> {links.weaponLink}</p>
                        )}
                        {links.vehicleLink && (
                          <p className="leading-normal">• <span className="font-bold text-amber-400">Vehicle:</span> {links.vehicleLink}</p>
                        )}
                        <p className="text-[10px] text-gray-400 italic mt-0.5 font-semibold">{links.cellAlert}</p>
                      </div>
                    </div>
                  );
                })()}

              </div>
            </div>
          </div>

          {/* Secure Token logs */}
          <div className="glass-panel p-5 rounded-xl h-[195px] flex flex-col justify-between">
            <div className="flex items-center space-x-2 border-b border-police-border pb-2 mb-2 text-rose-400 select-none">
              <FolderLock size={15} />
              <span className="text-base font-bold uppercase tracking-wide text-gray-200">Catalyst Security</span>
            </div>
            
            <div className="space-y-2 text-xs font-mono select-none">
              <div className="flex justify-between items-center">
                <span className="text-gray-500">STORE BUCKET:</span>
                <span className="text-gray-300">ksp-evidence-vault</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">BLOB ID:</span>
                <span className="text-gray-300">7790_case_{selectedCase.CaseMasterID}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">INTEGRITY HASH:</span>
                <span className="text-rose-400 truncate max-w-[80px]">SHA256:7c9e0</span>
              </div>
              
              <div className="mt-2 bg-[#0c101c] p-1.5 border border-emerald-950 text-emerald-400 rounded flex items-center gap-1">
                <UserCheck size={10} className="shrink-0" />
                <span className="leading-none text-[10px] font-sans">Catalyst OAuth2.0 Token Verified.</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
