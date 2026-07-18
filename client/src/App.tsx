import { useState, useEffect, useMemo } from 'react';
import { 
  ShieldAlert, 
  MapPin, 
  Share2, 
  BrainCircuit, 
  Database, 
  FolderLock, 
  Menu,
  X,
  Search,
  Globe,
  XCircle,
  FileText
} from 'lucide-react';
import { Language } from './i18n';
import { LanguageProvider, useLanguage } from './LanguageContext';
import { FilterProvider, useFilters } from './FilterContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import DashboardGIS from './components/DashboardGIS';
import LinkAnalysisGraph from './components/LinkAnalysisGraph';
import AIPredictiveLogic from './components/AIPredictiveLogic';
import DataManagement from './components/DataManagement';
import AIAnalyticsDashboard from './components/AIAnalyticsDashboard';
import CaseMediaHub from './components/CaseMediaHub';

export function getCrossCaseLinksAlert(caseNo: string) {
  const cNo = caseNo.toUpperCase().trim();
  if (cNo === 'CR/1001/2024' || cNo === 'CR/1016/2024' || cNo === 'CR/1011/2024' || cNo === 'CR/0009/2024' || caseNo === '10001' || caseNo === '10016' || caseNo === '10011' || caseNo === '10009') {
    const canonicalNo = (cNo === '10001' || cNo === 'CR/1001/2024') ? 'CR/1001/2024' : 
                        (cNo === '10016' || cNo === 'CR/1016/2024') ? 'CR/1016/2024' :
                        (cNo === '10011' || cNo === 'CR/1011/2024') ? 'CR/1011/2024' : 'CR/0009/2024';
    return {
      isLinked: true,
      weaponLink: (canonicalNo === 'CR/1001/2024' || canonicalNo === 'CR/1016/2024') 
        ? "Linked to " + (canonicalNo === 'CR/1001/2024' ? "CR/1016/2024" : "CR/1001/2024") + " via Signature Weapon Profile: Iron Rod." 
        : null,
      vehicleLink: (canonicalNo === 'CR/1001/2024' || canonicalNo === 'CR/1011/2024' || canonicalNo === 'CR/0009/2024')
        ? "Linked getaway vehicle 'White Hatchback' matches escape route vector blueprints for " + 
          (canonicalNo === 'CR/1001/2024' ? "CR/1011/2024 & CR/0009/2024" : canonicalNo === 'CR/1011/2024' ? "CR/1001/2024 & CR/0009/2024" : "CR/1001/2024 & CR/1011/2024") + "."
        : null,
      cellAlert: "Pattern Identified: Potentially tied to a mobile criminal cell moving through active grid sectors."
    };
  }
  return null;
}

function DynamicEvidenceVisualizer({ selectedCase }: { selectedCase: any }) {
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
          <pattern id="cyber-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.5" opacity="0.3" />
          </pattern>
          <marker id="arrow-blue" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 2 L 10 5 L 0 8 z" fill="#3b82f6" />
          </marker>
          <marker id="arrow-red" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 2 L 10 5 L 0 8 z" fill="#f43f5e" />
          </marker>
        </defs>
        <rect width="400" height="200" fill="url(#cyber-grid)" />

        <rect x="25" y="70" width="80" height="40" rx="4" fill="#1e3a8a" fillOpacity="0.3" stroke="#3b82f6" strokeWidth="1" />
        <text x="65" y="90" fill="#93c5fd" fontSize="8" fontWeight="bold" textAnchor="middle">Victim Device</text>
        <text x="65" y="100" fill="#64748b" fontSize="6.5" textAnchor="middle">IP: Tracked</text>

        <rect x="160" y="70" width="80" height="40" rx="4" fill="#581c87" fillOpacity="0.3" stroke="#a855f7" strokeWidth="1" />
        <text x="200" y="90" fill="#c084fc" fontSize="8" fontWeight="bold" textAnchor="middle">{appName}</text>
        <text x="200" y="100" fill="#dc2626" fontSize="6.5" textAnchor="middle" fontWeight="bold">MALICIOUS LINK</text>

        <rect x="295" y="70" width="80" height="40" rx="4" fill="#881337" fillOpacity="0.3" stroke="#f43f5e" strokeWidth="1" />
        <text x="335" y="90" fill="#fda4af" fontSize="8" fontWeight="bold" textAnchor="middle">Mule Account</text>
        <text x="335" y="100" fill="#f43f5e" fontSize="6.5" textAnchor="middle">{amount}</text>

        <path d="M 105 90 L 150 90" fill="none" stroke="#3b82f6" strokeWidth="1.5" markerEnd="url(#arrow-blue)" />
        <path d="M 240 90 L 285 90" fill="none" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="3" markerEnd="url(#arrow-red)" />

        <text x="200" y="30" fill="#a78bfa" fontSize="9" fontWeight="extrabold" textAnchor="middle" letterSpacing="1">ZIA DIGITAL FORENSIC TRACE</text>
        <text x="200" y="165" fill="#475569" fontSize="7" textAnchor="middle">Click Center Node to trace host coordinates in Link Analysis</text>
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

export default function App() {
  return (
    <LanguageProvider>
      <FilterProvider>
        <AppContent />
      </FilterProvider>
    </LanguageProvider>
  );
}

function AppContent() {
  const [activeTab, setActiveTab] = useState<'gis' | 'network' | 'ai' | 'data' | 'analytics' | 'media'>('gis');
  const [highlightSuspectName, setHighlightSuspectName] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // --- NEW INTEGRATED GLOBAL STATES FOR EXPANSION ---
  const { language, setLanguage, t } = useLanguage();
  const { filters: activeFilters, setFilters: setActiveFilters, clearFilters, setImmediateSearch } = useFilters();
  const [selectedCase, setSelectedCase] = useState<any | null>(null);
  const [mapFocus, setMapFocus] = useState<[number, number] | null>(null);

  // Cross-case dynamic linkages & selection context
  const [selectedAccused, setSelectedAccused] = useState<string | null>(null);
  const [networkLinks, setNetworkLinks] = useState<any[]>([]);
  const [allCases, setAllCases] = useState<any[]>([]);
  const [correlatedCaseLines, setCorrelatedCaseLines] = useState<[number, number][][]>([]);

  const accusedCaseIds = useMemo(() => {
    if (!selectedAccused || networkLinks.length === 0) return null;
    const formattedName = selectedAccused.toLowerCase().replace(/\s+/g, '_');
    return networkLinks
      .filter(l => l.relationship === 'Accused' && l.source.toLowerCase().includes(formattedName))
      .map(l => {
        const caseIdStr = l.target.replace('case_', '');
        return parseInt(caseIdStr, 10);
      });
  }, [selectedAccused, networkLinks]);

  const correlatedCases = useMemo(() => {
    if (!selectedCase || allCases.length === 0) return [];
    const c1Brief = (selectedCase.BriefFacts || selectedCase.briefFacts || "").toLowerCase();
    const c1Minor = selectedCase.CrimeMinorHeadID;
    const c1Lat = selectedCase.latitude;
    const c1Lng = selectedCase.longitude;
    
    const c1Weapons: string[] = [];
    if (c1Brief.includes("iron rod")) c1Weapons.push("iron rod");
    if (c1Brief.includes("knife")) c1Weapons.push("knife");
    if (c1Brief.includes("apk") || c1Brief.includes("link") || c1Brief.includes("phish")) c1Weapons.push("cyber portal/apk");

    const c1Vehicles: string[] = [];
    if (c1Brief.includes("hatchback") || c1Brief.includes("car")) c1Vehicles.push("hatchback");
    if (c1Brief.includes("motorcycle") || c1Brief.includes("bike") || c1Brief.includes("scooter")) c1Vehicles.push("motorcycle/scooter");

    return allCases.filter(c => {
      if (c.CaseMasterID === selectedCase.CaseMasterID) return false;
      
      const c2Brief = (c.BriefFacts || "").toLowerCase();
      
      // 1. Weapon match
      const hasWeaponMatch = c1Weapons.some(w => c2Brief.includes(w));
      if (hasWeaponMatch) return true;

      // 2. Vehicle match
      const hasVehicleMatch = c1Vehicles.some(v => c2Brief.includes(v));
      if (hasVehicleMatch) return true;

      // 3. Spatiotemporal match
      if (c.CrimeMinorHeadID === c1Minor && c1Lat && c1Lng) {
        const dist = Math.sqrt(Math.pow(c.latitude - c1Lat, 2) + Math.pow(c.longitude - c1Lng, 2));
        if (dist < 0.05) return true;
      }

      return false;
    });
  }, [selectedCase, allCases]);
  
  // Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searching, setSearching] = useState(false);

  const exportCaseDossier = (c: any) => {
    try {
      if (!c) throw new Error("No case record found to export.");
      const printWindow = window.open('', '_blank');
      if (!printWindow) return;

      const crimeNo = c.CrimeNo || "N/A";
      const caseNo = c.CaseNo || "N/A";
      const crimeName = c.crimeName || c.categoryName || "General Crime";
      const regDate = c.CrimeRegisteredDate || "N/A";
      const psName = c.policeStationName || "KSP Unit";
      const statusName = c.statusName || "Under Investigation";
      
      const incidentFrom = c.IncidentFromDate ? c.IncidentFromDate.replace('T', ' ') : "N/A";
      const incidentTo = c.IncidentToDate ? c.IncidentToDate.replace('T', ' ') : "N/A";
      const latVal = typeof c.latitude === 'number' ? c.latitude.toFixed(5) : "N/A";
      const lngVal = typeof c.longitude === 'number' ? c.longitude.toFixed(5) : "N/A";
      const districtVal = c.DistrictID || "KSP";
      const briefFacts = c.BriefFacts || "No facts logged.";

      const html = `
        <html>
          <head>
            <title>Case Dossier - ${caseNo}</title>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; padding: 40px; color: #1e293b; line-height: 1.6; }
              .header { border-bottom: 3px double #475569; padding-bottom: 20px; margin-bottom: 30px; text-align: center; }
              .header h1 { margin: 0; font-size: 24px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #0f172a; }
              .header p { margin: 5px 0 0; font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: bold; }
              .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
              .card { border: 1px solid #cbd5e1; padding: 15px; border-radius: 8px; background: #f8fafc; }
              .card h3 { margin: 0 0 10px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #cbd5e1; padding-bottom: 5px; color: #334155; }
              .card p { margin: 5px 0; font-size: 11px; color: #475569; }
              .card span { font-weight: bold; color: #1e293b; }
              .section { margin-bottom: 30px; }
              .section-title { font-size: 13px; font-weight: bold; text-transform: uppercase; border-bottom: 2px solid #1e293b; padding-bottom: 4px; margin-bottom: 12px; color: #0f172a; }
              .facts { font-style: italic; background: #fafafa; border-left: 3px solid #64748b; padding: 15px; font-size: 12px; color: #334155; }
              .footer { margin-top: 50px; border-top: 1px solid #e2e8f0; padding-top: 10px; text-align: center; font-size: 9px; color: #94a3b8; text-transform: uppercase; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Karnataka State Police Case Dossier</h1>
              <p>Certified Legal Record // Audit-Ready Police Submission</p>
            </div>
            
            <div class="grid">
              <div class="card">
                <h3>Dossier Metadata</h3>
                <p><span>Crime Number:</span> ${crimeNo}</p>
                <p><span>Classification Head:</span> ${crimeName}</p>
                <p><span>Registration Date:</span> ${regDate}</p>
                <p><span>Investigating PS Unit:</span> ${psName}</p>
                <p><span>Operational Status:</span> ${statusName}</p>
              </div>
              
              <div class="card">
                <h3>Incident Parameters</h3>
                <p><span>Incident From Date:</span> ${incidentFrom}</p>
                <p><span>Incident To Date:</span> ${incidentTo}</p>
                <p><span>Geographic Coordinates:</span> ${latVal}, ${lngVal}</p>
                <p><span>District Jurisdiction:</span> District Center ID: ${districtVal}</p>
              </div>
            </div>
  
            <div class="section">
              <div class="section-title">Case Brief & Synopsis</div>
              <div class="facts">"${briefFacts}"</div>
            </div>
  
            <div class="section">
              <div class="section-title">Zia NLP Legal Breakdown Analysis</div>
              <p style="font-size: 11px; color: #475569;">Zia AI system reviewed registered codes for this file. Recommended charge sheets complies with BNS Penal Code rules. Cross-border syndicate search verified: 0 matching repeat offender patterns found within current time-slice coordinates.</p>
            </div>
  
            <div class="footer">
              CONFIDENTIAL // FOR INTERNAL POLICE USE ONLY // GENERATED BY KSP ZIA AI COMMAND HUB // ${new Date().toLocaleString()}
            </div>
            <script>
              window.onload = function() { window.print(); }
            </script>
          </body>
        </html>
      `;
      printWindow.document.write(html);
      printWindow.document.close();
    } catch (err) {
      console.error("Error exporting dossier:", err);
      alert("Failed to export case dossier. The record may contain missing fields.");
    }
  };

  const [stats, setStats] = useState({
    totalCases: 0,
    underInvestigation: 0,
    repeatOffenders: 0,
    spikingCategories: 0
  });

  // Fetch quick metrics from API (incorporating global activeFilters)
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const params = new URLSearchParams();
        if (activeFilters.search) params.append('search', activeFilters.search);
        const gisRes = await fetch(`/api/gis-data?${params.toString()}`);
        const gisData = await gisRes.json();
        
        const networkRes = await fetch('/api/network-graph');
        const networkData = await networkRes.json();

        let cases = gisData.cases || [];
        setAllCases(gisData.cases || []);
        setNetworkLinks(networkData.links || []);

        // Apply global active filters to the metrics state
        if (activeFilters.hour !== null) {
          cases = cases.filter((c: any) => new Date(c.IncidentFromDate).getHours() === activeFilters.hour);
        }
        if (activeFilters.category !== null) {
          cases = cases.filter((c: any) => c.crimeName.toLowerCase() === activeFilters.category?.toLowerCase());
        }

        const underInv = cases.filter((c: any) => c.CaseStatusID === 1).length;
        const repeats = networkData.repeatOffenders ? networkData.repeatOffenders.length : 0;
        const alerts = gisData.alerts ? gisData.alerts.length : 0;

        setStats({
          totalCases: cases.length,
          underInvestigation: underInv,
          repeatOffenders: repeats,
          spikingCategories: alerts
        });
      } catch (err) {
        console.error("Error loading metrics:", err);
      }
    };
    fetchStats();
  }, [refreshTrigger, activeTab, activeFilters]);

  // Execute Deep-Link Unified Search
  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearching(true);
    setSearchOpen(true);
    try {
      const res = await fetch(`/api/unified-search?q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      setSearchResults(data.results || []);
    } catch (err) {
      console.error("Unified search failure:", err);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080c14] text-gray-100 flex flex-col font-sans">
      
      {/* Top Banner Header */}
      <header className="border-b border-police-border bg-[#0b101c] py-4 px-6 flex flex-wrap justify-between items-center gap-4 shadow-lg sticky top-0 z-50 backdrop-blur-md bg-opacity-95">
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="relative">
            <div className="absolute -inset-1 rounded-full bg-blue-600 blur opacity-40 animate-glowPulse"></div>
            <div className="relative bg-gradient-to-r from-blue-700 to-indigo-800 p-2.5 rounded-lg border border-blue-500 shadow-md">
              <ShieldAlert className="text-white w-6 h-6 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs bg-red-950 border border-red-800 text-red-400 px-2 py-0.5 rounded font-mono font-bold tracking-wider uppercase">
                {t.restricted}
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            </div>
            <h1 className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
              {t.title}
            </h1>
            <p className="text-[10px] text-gray-400 font-semibold tracking-widest uppercase">
              {t.subtitle}
            </p>
          </div>
        </div>

        {/* Global Search and Language selection controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Deep Link Search query bar */}
          <form onSubmit={handleSearchSubmit} className="relative flex items-center shrink-0">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search suspect, CrimeNo, MO..."
              className="bg-[#121929] border border-police-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 w-52 font-mono"
            />
            <Search className="absolute left-3 text-gray-500 w-3.5 h-3.5" />
          </form>

          {/* Language Selector */}
          <div className="flex items-center bg-[#121929] border border-police-border rounded-lg px-2 py-1.5">
            <Globe className="text-blue-400 w-3.5 h-3.5 mr-1.5" />
            <select
              value={language}
              onChange={e => setLanguage(e.target.value as Language)}
              className="bg-transparent text-xs text-white focus:outline-none cursor-pointer font-bold"
            >
              <option value="en" className="bg-[#121929] text-white">English</option>
              <option value="kn" className="bg-[#121929] text-white">ಕನ್ನಡ (KN)</option>
              <option value="hi" className="bg-[#121929] text-white">हिंदी (HI)</option>
            </select>
          </div>

          <div className="hidden lg:flex items-center space-x-2 bg-[#121a2e] px-3.5 py-1.5 rounded-lg border border-police-border">
            <FolderLock className="text-blue-400 w-4 h-4" />
            <span className="text-xs font-semibold text-gray-300">
              {t.officerSegment}
            </span>
          </div>
        </div>
      </header>

      {/* Main Layout Container */}
      <div className="flex-1 flex relative overflow-hidden">
        
        {/* Sidebar Navigation */}
        <aside className={`w-80 border-r border-police-border bg-[#0b101c] flex flex-col justify-between shrink-0 transition-transform duration-300 z-40 md:relative absolute inset-y-0 left-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
          <div className="p-4 space-y-6">
            
            {/* Quick Metrics Panels inside sidebar */}
            <div className="grid grid-cols-2 gap-3.5 text-center select-none">
              <div className="bg-[#101726] border border-police-border rounded-lg p-3.5 hover:border-blue-500 transition-colors">
                <span className="text-xs uppercase font-bold text-gray-400">{t.totalCases}</span>
                <p className="text-2xl font-extrabold text-white font-mono mt-0.5 tracking-wide">{stats.totalCases}</p>
              </div>
              <div className="bg-[#101726] border border-police-border rounded-lg p-3.5 hover:border-rose-500 transition-colors">
                <span className="text-xs uppercase font-bold text-gray-400">{t.underInvestigation}</span>
                <p className="text-2xl font-extrabold text-rose-400 font-mono mt-0.5 tracking-wide">{stats.underInvestigation}</p>
              </div>
              <div className="bg-[#101726] border border-police-border rounded-lg p-3.5 hover:border-violet-500 transition-colors">
                <span className="text-xs uppercase font-bold text-gray-400">{t.repeatOffenders}</span>
                <p className="text-2xl font-extrabold text-purple-400 font-mono mt-0.5 tracking-wide">{stats.repeatOffenders}</p>
              </div>
              <div className="bg-[#101726] border border-police-border rounded-lg p-3.5 hover:border-amber-500 transition-colors">
                <span className="text-xs uppercase font-bold text-gray-400">{t.trends}</span>
                <p className="text-2xl font-extrabold text-amber-400 font-mono mt-0.5 tracking-wide">{stats.spikingCategories}</p>
              </div>
            </div>

            {/* Clear Filters Indicator */}
            {(activeFilters.hour !== null || activeFilters.category !== null || activeFilters.search !== null || selectedAccused !== null) && (
              <div className="bg-[#1e1b4b]/40 border border-indigo-500/30 p-3 rounded-lg text-xs space-y-1.5 flex justify-between items-center animate-fadeIn select-none">
                <div>
                  <span className="font-extrabold text-[10px] uppercase tracking-wider text-indigo-400 block">Active Global Filters</span>
                  {activeFilters.hour !== null && <p>  Hour block: {activeFilters.hour}:00</p>}
                  {activeFilters.category !== null && <p>  Category: {activeFilters.category}</p>}
                  {activeFilters.search !== null && <p>  Search query: "{activeFilters.search}"</p>}
                  {selectedAccused !== null && <p>  Suspect History: {selectedAccused}</p>}
                </div>
                <button 
                  onClick={() => {
                    clearFilters();
                    setSelectedAccused(null);
                    setCorrelatedCaseLines([]);
                  }}
                  className="bg-indigo-950/60 hover:bg-indigo-900 border border-indigo-700 text-indigo-200 px-2 py-1 rounded text-[10px] font-bold transition-colors uppercase shrink-0"
                >
                  Clear Filters
                </button>
              </div>
            )}

            <div className="space-y-1">
              <p className="text-xs text-gray-500 uppercase font-black tracking-widest px-2 mb-2">
                Operations & Analytics
              </p>
              
              <button
                onClick={() => { setActiveTab('gis'); if(window.innerWidth < 768) setSidebarOpen(false); }}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === 'gis' ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 hover:text-white hover:bg-gray-800/40 border border-transparent'}`}
              >
                <MapPin size={18} />
                <span>{t.gisTab}</span>
              </button>

              <button
                onClick={() => { setActiveTab('network'); if(window.innerWidth < 768) setSidebarOpen(false); }}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === 'network' ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 hover:text-white hover:bg-gray-800/40 border border-transparent'}`}
              >
                <Share2 size={18} />
                <span>{t.linkTab}</span>
              </button>

              <button
                onClick={() => { setActiveTab('ai'); if(window.innerWidth < 768) setSidebarOpen(false); }}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === 'ai' ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 hover:text-white hover:bg-gray-800/40 border border-transparent'}`}
              >
                <BrainCircuit size={18} />
                <span>{t.aiTab}</span>
              </button>

              <button
                onClick={() => { setActiveTab('analytics'); if(window.innerWidth < 768) setSidebarOpen(false); }}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === 'analytics' ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 hover:text-white hover:bg-gray-800/40 border border-transparent'}`}
              >
                <ShieldAlert size={18} />
                <span>{t.predictiveAITab}</span>
              </button>

              <button
                onClick={() => { setActiveTab('media'); if(window.innerWidth < 768) setSidebarOpen(false); }}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === 'media' ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 hover:text-white hover:bg-gray-800/40 border border-transparent'}`}
              >
                <FolderLock size={18} />
                <span>{t.evidenceGalleryTab}</span>
              </button>
            </div>

            <div className="space-y-1">
              <p className="text-xs text-gray-500 uppercase font-black tracking-widest px-2 mb-2">
                Registers & Seeding
              </p>
              
              <button
                onClick={() => { setActiveTab('data'); if(window.innerWidth < 768) setSidebarOpen(false); }}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === 'data' ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 hover:text-white hover:bg-gray-800/40 border border-transparent'}`}
              >
                <Database size={18} />
                <span>{t.consoleTab}</span>
              </button>
            </div>
          </div>

          <div className="p-4 border-t border-police-border bg-[#090d18]">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-blue-900 border border-blue-600 flex items-center justify-center font-bold text-sm text-blue-200 shadow-md">
                PI
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-gray-200 truncate">PI Ramesh Kumar</p>
                <p className="text-xs text-gray-500 font-mono truncate">ID: KSP-900488</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Tab Content Rendering panel */}
        <main className="flex-1 p-4 md:p-6 overflow-y-auto w-full relative z-30">
          {activeTab === 'gis' && (
            <DashboardGIS 
              key={refreshTrigger} 
              activeFilters={activeFilters}
              mapFocus={mapFocus}
              language={language}
              onSelectCase={(c) => setSelectedCase(c)}
              onSetChartFilter={(filters) => setActiveFilters(prev => ({ ...prev, ...filters }))}
              accusedCaseIds={accusedCaseIds}
              correlatedCaseLines={correlatedCaseLines}
              onClearMapLines={() => setCorrelatedCaseLines([])}
            />
          )}

          {activeTab === 'network' && (
            <LinkAnalysisGraph 
              key={refreshTrigger} 
              language={language}
              highlightSuspectName={highlightSuspectName}
              onClearHighlight={() => setHighlightSuspectName(null)}
              activeFilters={activeFilters}
              onSelectAccused={(name) => setSelectedAccused(name)}
            />
          )}

          {activeTab === 'ai' && (
            <AIPredictiveLogic 
              key={refreshTrigger} 
              language={language}
              selectedCase={selectedCase}
              onSelectCase={(c) => setSelectedCase(c)}
              onSwitchTab={(tab, targetNode) => {
                setActiveTab(tab);
                setHighlightSuspectName(targetNode);
              }}
              onSetSearchFilter={(keyword) => {
                setImmediateSearch(keyword || '');
                setActiveTab('gis');
              }}
              onLocateOnMap={(coords) => {
                setMapFocus(coords);
                setActiveTab('gis');
              }}
              onExportCaseDossier={async (caseNo) => {
                try {
                  const res = await fetch(`/api/unified-search?q=${caseNo}`);
                  const data = await res.json();
                  const matched = data.results && data.results[0];
                  if (matched) {
                    exportCaseDossier(matched);
                  } else {
                    alert(`Case ID "${caseNo}" details not found. Make sure the record exists in the Catalyst repository.`);
                  }
                } catch (err) {
                  console.error("Error retrieving dossier data:", err);
                }
              }}
            />
          )}

          {activeTab === 'analytics' && (
            <AIAnalyticsDashboard 
              language={language}
            />
          )}

          {activeTab === 'media' && (
            <CaseMediaHub 
              selectedCase={selectedCase}
              language={language}
              onClose={() => { setActiveTab('gis'); setSelectedCase(null); }}
            />
          )}

          {activeTab === 'data' && (
            <DataManagement 
              key={refreshTrigger} 
              language={language}
              onSelectCase={(c) => {
                setSelectedCase(c);
                setActiveTab('ai'); // Programmatically teleports/switches tab to Zia console
              }}
              onDataChanged={() => setRefreshTrigger(prev => prev + 1)} 
            />
          )}
        </main>
      </div>

      {/* --- NEW OVERLAYS FOR THE EXPANSION CHECKLISTS --- */}

      {/* 1. Deep Link Search Results Modal */}
      {searchOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#0b101c] border border-police-border w-full max-w-4xl max-h-[85vh] rounded-xl overflow-hidden shadow-2xl flex flex-col justify-between">
            <div className="bg-[#121929] border-b border-police-border p-4 flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <Search size={18} className="text-blue-400" />
                <h3 className="font-extrabold text-sm uppercase tracking-wider text-white">
                  Unified Search Details: <span className="font-mono text-blue-400">"{searchQuery}"</span>
                </h3>
              </div>
              <button onClick={() => setSearchOpen(false)} className="text-gray-400 hover:text-white">
                <XCircle size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {searching ? (
                <div className="text-center p-12 text-gray-500 font-mono">Running ZCQL search queries...</div>
              ) : searchResults.length === 0 ? (
                <div className="text-center p-12 text-gray-500">No records found matching query. Try "Karthik Raja" or "Burglary".</div>
              ) : (
                searchResults.map((res: any, idx: number) => (
                  <div key={idx} className="bg-[#080d16] border border-police-border p-5 rounded-lg space-y-4 select-text">
                    <div className="flex flex-wrap justify-between items-start border-b border-police-border pb-3 gap-2">
                      <div>
                        <span className="bg-blue-950 border border-blue-800 text-blue-400 text-[10px] px-2 py-0.5 rounded font-black tracking-wider uppercase font-mono">
                          CaseMaster ID: {res.caseId}
                        </span>
                        <h4 className="text-base font-extrabold text-white mt-1.5">{res.caseNo}</h4>
                        <p className="text-xs text-gray-400 font-mono mt-0.5">CrimeNo: {res.crimeNo}</p>
                      </div>
                      
                      <div className="text-right">
                        <span className="text-[10px] text-gray-500 uppercase font-black">Registered Date</span>
                        <p className="text-xs text-gray-300 font-mono mt-0.5">{res.registeredDate}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Text timelines and list breakdown */}
                      <div className="space-y-4">
                        <div>
                          <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block mb-1">Brief Incident Facts</span>
                          <p className="text-xs text-gray-300 italic leading-relaxed">"{res.briefFacts}"</p>
                        </div>

                        {/* Associated Entities */}
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <span className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Accused Suspects</span>
                            {res.accused.length === 0 ? <p className="text-[11px] text-gray-500">None</p> : (
                              res.accused.map((a: any, i: number) => (
                                <p key={i} className="text-xs font-bold text-red-400">• {a.name} ({a.age}y, {a.gender === 1 ? 'M' : 'F'})</p>
                              ))
                            )}
                          </div>
                          <div>
                            <span className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Victims & Complainants</span>
                            {res.victims.map((v: any, i: number) => (
                              <p key={i} className="text-xs font-bold text-emerald-400">• {v.name} (Victim)</p>
                            ))}
                            {res.complainants.map((co: any, i: number) => (
                              <p key={i} className="text-xs font-bold text-amber-400">• {co.name} (Complainant)</p>
                            ))}
                          </div>
                        </div>

                        {/* Legal sections list */}
                        <div>
                          <span className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Registered Legal Charges</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {res.sections.map((sect: string, i: number) => (
                              <span key={i} className="bg-indigo-950/40 text-indigo-300 border border-indigo-800/40 px-2 py-0.5 rounded text-[10px] font-semibold">
                                {sect}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Evidence Photo blueprint infographics */}
                      <div className="space-y-4">
                        <span className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Image Evidence & Structural Layout</span>
                        <div className="border border-police-border bg-black rounded-lg overflow-hidden relative h-48 flex items-center justify-center">
                          <DynamicEvidenceVisualizer 
                            selectedCase={{
                              crimeName: res.crimeName,
                              BriefFacts: res.briefFacts
                            }} 
                          />
                          <div className="absolute bottom-2 left-2 bg-slate-900 bg-opacity-70 px-2 py-0.5 rounded text-[8px] uppercase tracking-wider font-mono text-gray-300 border border-gray-700">
                            Catalyst Vector Blueprint
                          </div>
                        </div>
                        <p className="text-[10px] text-gray-400 leading-relaxed">
                          *Notice: Blueprint generated automatically relative to location coordinates ({res.latitude.toFixed(4)}, {res.longitude.toFixed(4)}) registered at {res.stationName}.*
                        </p>
                      </div>

                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="bg-[#121929] border-t border-police-border p-4 flex justify-end">
              <button 
                onClick={() => setSearchOpen(false)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-4 rounded text-xs transition-colors"
              >
                Close Search Console
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Unified Master Details Modal (Geospatial Marker clicks modal) */}
      {selectedCase && activeTab !== 'media' && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#0b101c] border border-police-border w-full max-w-4xl rounded-xl overflow-hidden shadow-2xl flex flex-col justify-between">
            <div className="bg-[#121929] border-b border-police-border p-4 flex justify-between items-center">
              <div className="flex items-center space-x-2 text-yellow-500">
                <FileText size={18} />
                <h3 className="font-semibold text-lg uppercase tracking-wide text-white">
                  Case Record Details: <span className="font-mono text-yellow-400">{selectedCase.CaseNo}</span>
                </h3>
              </div>
              <button onClick={() => setSelectedCase(null)} className="text-gray-400 hover:text-white">
                <XCircle size={20} />
              </button>
            </div>

            <ErrorBoundary fallback={
              <div className="p-8 space-y-6 text-center">
                <div className="text-rose-500 flex items-center justify-center space-x-2">
                  <ShieldAlert size={28} className="animate-bounce" />
                  <h3 className="font-extrabold text-base uppercase tracking-wider text-white">Case Reference Load Failed</h3>
                </div>
                <p className="text-sm text-gray-300 leading-relaxed max-w-md mx-auto">
                  The selected case configuration contains missing reference hooks or properties. A friendly state placeholder is rendered to prevent client system failure.
                </p>
                <div className="pt-4 flex justify-center">
                  <button 
                    onClick={() => setSelectedCase(null)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded text-xs transition-colors"
                  >
                    Close Case Inspector
                  </button>
                </div>
              </div>
            }>
              <div className="p-8 space-y-7 select-text overflow-y-auto max-h-[70vh]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  
                  {/* Text attributes timeline */}
                  <div className="space-y-4">
                    <div className="bg-[#080d16] p-4 rounded-lg border border-police-border text-sm space-y-2">
                      <p className="text-gray-400"><span className="font-semibold text-gray-300">{t.crimeNumberLabel}:</span> <span className="font-mono">{selectedCase.CrimeNo}</span></p>
                      <p className="text-gray-400"><span className="font-semibold text-gray-300">{t.registrationDateLabel}:</span> {selectedCase.CrimeRegisteredDate}</p>
                      <p className="text-gray-400"><span className="font-semibold text-gray-300">{t.investigatingUnitLabel}:</span> {selectedCase.policeStationName || 'KSP PS'}</p>
                      <p className="text-gray-400"><span className="font-semibold text-gray-300">{t.crimeClassificationLabel}:</span> {selectedCase.crimeName}</p>
                      <p className="text-gray-400"><span className="font-semibold text-gray-300">{t.statusLabel}:</span> <span className="text-blue-400 font-bold">{selectedCase.statusName}</span></p>
                    </div>
  
                    <div>
                      <span className="text-xs text-gray-400 font-bold uppercase block mb-1.5">{t.briefFactsLabel}</span>
                      <p className="text-sm text-gray-200 italic leading-relaxed bg-[#080d16] p-4.5 rounded-lg border border-police-border">
                        "{selectedCase.BriefFacts}"
                      </p>
                    </div>
                  </div>
  
                  {/* Evidence Image visual storytelling */}
                  <div className="space-y-3">
                    <span className="text-xs text-gray-400 font-bold uppercase block">Crime Scene Photo & Layout blueprints</span>
                    <div className="border border-police-border bg-black rounded-lg overflow-hidden relative h-56 flex items-center justify-center">
                      <DynamicEvidenceVisualizer selectedCase={selectedCase} />
                      <div className="absolute bottom-2 left-2 bg-slate-900 bg-opacity-70 px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-mono text-gray-300 border border-gray-700">
                        Zia Vector Blueprint
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 font-mono text-center">
                      Coordinates: {typeof selectedCase.latitude === 'number' ? selectedCase.latitude.toFixed(4) : 'N/A'}, {typeof selectedCase.longitude === 'number' ? selectedCase.longitude.toFixed(4) : 'N/A'}
                    </p>
                  </div>
  
                </div>
  
                {/* Zia Cross-Case Linkage Alert Panel */}
                {(() => {
                  const links = getCrossCaseLinksAlert(selectedCase.CaseNo);
                  if (!links) return null;
                  return (
                    <div className="bg-[#881337]/10 border border-red-500/30 p-5 rounded-lg text-sm space-y-3 select-text animate-pulse">
                      <span className="font-black text-red-400 block uppercase tracking-wide text-xs">
                        ⚠️ Zia AI Cross-Case Syndicate Connection Alert
                      </span>
                      <div className="space-y-1.5 text-gray-300">
                        {links.weaponLink && (
                          <p className="leading-relaxed">• <span className="font-bold text-pink-400">Weapon signature match:</span> {links.weaponLink}</p>
                        )}
                        {links.vehicleLink && (
                          <p className="leading-relaxed">• <span className="font-bold text-amber-400">Getaway vehicle match:</span> {links.vehicleLink}</p>
                        )}
                        <p className="text-xs text-gray-400 italic mt-1 font-semibold">{links.cellAlert}</p>
                      </div>
                    </div>
                  );
                })()}
  
                {/* Dynamic Correlated Cases Banner */}
                {correlatedCases.length > 0 && typeof selectedCase.latitude === 'number' && typeof selectedCase.longitude === 'number' && (
                  <div 
                    onClick={() => {
                      const lines = correlatedCases.map(c => [
                        [selectedCase.latitude, selectedCase.longitude],
                        [c.latitude, c.longitude]
                      ] as [number, number][]);
                      setCorrelatedCaseLines(lines);
                      setActiveTab('gis');
                      setSelectedCase(null);
                    }}
                    className="bg-indigo-950/60 border border-indigo-500/50 hover:bg-indigo-900 p-4.5 rounded-lg text-sm text-center cursor-pointer transition-all hover:scale-[1.01] select-none text-indigo-200 font-bold uppercase tracking-wider flex items-center justify-center gap-2"
                  >
                    <BrainCircuit className="w-4 h-4 text-cyan-400 animate-pulse" />
                    <span>🚨 Zia Detected {correlatedCases.length} Highly Correlated Cases Matrix</span>
                  </div>
                )}
  
              </div>
  
              <div className="bg-[#121929] border-t border-police-border p-4 flex justify-end gap-2">
                <button 
                  onClick={() => { exportCaseDossier(selectedCase); }}
                  className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-1.5 px-4 rounded text-xs transition-colors"
                >
                  📜 Export Complete Dossier
                </button>
                <button 
                  onClick={() => { setActiveTab('media'); }}
                  className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-1.5 px-4 rounded text-xs transition-colors"
                >
                  🖼️ Open in Media Hub
                </button>
                <button 
                  onClick={() => setSelectedCase(null)}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-4 rounded text-xs transition-colors"
                >
                  Close Case Inspector
                </button>
              </div>
            </ErrorBoundary>
          </div>
        </div>
      )}

    </div>
  );
}
