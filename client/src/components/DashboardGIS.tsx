import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, useMap, Polyline, Tooltip as LeafletTooltip } from 'react-leaflet';
import L from 'leaflet';
import { 
  AlertTriangle, 
  Clock, 
  Filter, 
  Building2,
  Layers,
  BarChart4
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { i18n, Language } from '../i18n';
import { useFilters } from '../FilterContext';

// Fix Leaflet Default Icon issue in React
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Map controller to change center coordinates dynamically
function ChangeMapView({ center, zoom }: { center: [number, number], zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom]);
  return null;
}

interface DashboardGISProps {
  language: Language;
  activeFilters: { hour: number | null; category: string | null; search: string | null };
  mapFocus: [number, number] | null;
  onSelectCase: (c: any) => void;
  onSetChartFilter: (filters: { hour: number | null; category: string | null; search: string | null }) => void;
  accusedCaseIds?: number[] | null;
  correlatedCaseLines?: [number, number][][];
  onClearMapLines?: () => void;
}

export default function DashboardGIS({ 
  language, 
  activeFilters, 
  mapFocus,
  onSelectCase, 
  onSetChartFilter,
  accusedCaseIds,
  correlatedCaseLines,
  onClearMapLines
}: DashboardGISProps) {
  const [cases, setCases] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  
  // Global Spatiotemporal Filters Sync
  const { filters, updateFilter } = useFilters();
  const selectedDistrict = filters.district;
  const selectedTimeSlice = filters.timeSlice;
  const startDate = filters.startDate;
  const endDate = filters.endDate;
  
  // Map positioning state: defaults to Karnataka center
  const [mapCenter, setMapCenter] = useState<[number, number]>([12.9716, 77.5946]); // Bengaluru
  const [mapZoom, setMapZoom] = useState<number>(11);

  // Patrol Optimizer States
  const [patrolRoute, setPatrolRoute] = useState<[number, number][]>([]);
  const [showDispatchCard, setShowDispatchCard] = useState(false);
  const [dispatchDetails, setDispatchDetails] = useState<any>(null);

  // Localization translator
  const t = i18n[language];

  const generatePatrolRoute = () => {
    if (filteredCases.length === 0) return;
    
    // Sort cases by longitude to create a sweep path
    const sorted = [...filteredCases].sort((a, b) => a.longitude - b.longitude);
    const coords = sorted.map(c => [c.latitude, c.longitude] as [number, number]);
    
    setPatrolRoute(coords);
    setShowDispatchCard(true);
    
    // Calculate mock path metrics
    const totalDistance = (coords.length * 1.6).toFixed(1);
    const graveCount = filteredCases.filter(c => c.GravityOffenceID === 1).length;
    const recommendedTroops = graveCount > 3 ? "4 Dispatch Units (8 officers)" : "2 Dispatch Units (4 officers)";
    
    setDispatchDetails({
      distance: totalDistance,
      troops: recommendedTroops,
      checkpoints: sorted.slice(0, 5).map(c => c.CaseNo)
    });
  };

  // Fetch Metadata & GIS Data
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const res = await fetch('/api/metadata');
        const data = await res.json();
        setDistricts(data.districts || []);
      } catch (err) {
        console.error("Error fetching metadata:", err);
      }
    };
    fetchMetadata();
  }, []);

  const fetchGISData = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedDistrict) params.append('districtId', selectedDistrict);
      if (selectedTimeSlice) params.append('timeSlice', selectedTimeSlice);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      if (activeFilters.search) params.append('search', activeFilters.search);

      const res = await fetch(`/api/gis-data?${params.toString()}`);
      const data = await res.json();
      setCases(data.cases || []);
      setAlerts(data.alerts || []);
    } catch (err) {
      console.error("Error fetching GIS data:", err);
    }
  };

  useEffect(() => {
    fetchGISData();
  }, [selectedDistrict, selectedTimeSlice, startDate, endDate, activeFilters.search]);

  useEffect(() => {
    if (mapFocus) {
      setMapCenter(mapFocus);
      setMapZoom(14);
    }
  }, [mapFocus]);

  // Handle fly-to district centers
  const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    updateFilter('district', id);
    if (!id) {
      setMapCenter([13.5, 75.8]); // Central Karnataka
      setMapZoom(7);
      return;
    }
    if (id === '101') { // Bengaluru
      setMapCenter([12.9716, 77.5946]);
      setMapZoom(11);
    } else if (id === '102') { // Mysuru
      setMapCenter([12.2958, 76.6394]);
      setMapZoom(12);
    } else if (id === '103') { // Mangaluru
      setMapCenter([12.9141, 74.8560]);
      setMapZoom(12);
    } else if (id === '104') { // Hubballi
      setMapCenter([15.3647, 75.1240]);
      setMapZoom(12);
    } else if (id === '105') { // Belagavi
      setMapCenter([15.8497, 74.4977]);
      setMapZoom(12);
    }
  };

  // Compile filters dynamically to display on Map marker overlays
  const filteredCases = cases.filter(c => {
    if (activeFilters.hour !== null) {
      const h = new Date(c.IncidentFromDate).getHours();
      if (h !== activeFilters.hour) return false;
    }
    if (activeFilters.category !== null) {
      if (c.crimeName.toLowerCase() !== activeFilters.category.toLowerCase()) return false;
    }
    if (accusedCaseIds && accusedCaseIds.length > 0) {
      if (!accusedCaseIds.includes(c.CaseMasterID)) return false;
    }
    return true;
  });

  // 1. Compile 24H Temporal cycle distribution data
  const hourlyData = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i.toString().padStart(2, '0')}:00`,
    hourNumber: i,
    count: 0
  }));

  cases.forEach(c => {
    const hour = new Date(c.IncidentFromDate).getHours();
    if (hour >= 0 && hour < 24) {
      hourlyData[hour].count++;
    }
  });

  // 2. Compile Category distribution data
  const categoryMap: Record<string, number> = {};
  cases.forEach(c => {
    categoryMap[c.crimeName] = (categoryMap[c.crimeName] || 0) + 1;
  });

  const categoryData = Object.entries(categoryMap).map(([name, count]) => ({
    name,
    count
  }));

  return (
    <div className="space-y-6">
      
      {/* Filters Strip */}
      <div className="glass-panel p-5 rounded-xl flex flex-wrap gap-6 items-center justify-between">
        <div className="flex items-center space-x-2 text-blue-400">
          <Filter size={18} />
          <span className="font-bold text-base tracking-wide uppercase">{t.filters}</span>
        </div>
        
        <div className="flex flex-wrap gap-4 items-center">
          {/* District Dropdown */}
          <div className="flex flex-col">
            <label className="text-xs text-gray-400 font-bold uppercase mb-1">{t.district}</label>
            <select
              value={selectedDistrict}
              onChange={handleDistrictChange}
              className="bg-[#0f1524] border border-police-border rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
            >
              <option value="">{t.allUnits}</option>
              {districts.map(d => (
                <option key={d.DistrictID} value={d.DistrictID}>{d.DistrictName}</option>
              ))}
            </select>
          </div>

          {/* Time Slice */}
          <div className="flex flex-col">
            <label className="text-xs text-gray-400 font-bold uppercase mb-1">{t.timeSlice}</label>
            <select
              value={selectedTimeSlice}
              onChange={e => updateFilter('timeSlice', e.target.value)}
              className="bg-[#0f1524] border border-police-border rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
            >
              <option value="">Full 24-Hour Cycle</option>
              <option value="0">{t.morning}</option>
              <option value="1">{t.afternoon}</option>
              <option value="2">{t.evening}</option>
              <option value="3">{t.night}</option>
            </select>
          </div>

          {/* Start Date */}
          <div className="flex flex-col">
            <label className="text-xs text-gray-400 font-bold uppercase mb-1">{t.fromDate}</label>
            <input
              type="date"
              value={startDate}
              onChange={e => updateFilter('startDate', e.target.value)}
              className="bg-[#0f1524] border border-police-border rounded-lg px-3 py-1 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* End Date */}
          <div className="flex flex-col">
            <label className="text-xs text-gray-400 font-bold uppercase mb-1">{t.toDate}</label>
            <input
              type="date"
              value={endDate}
              onChange={e => updateFilter('endDate', e.target.value)}
              className="bg-[#0f1524] border border-police-border rounded-lg px-3 py-1 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Main Map + Side Alert Panels Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Leaflet map Container */}
        <div className="xl:col-span-2 glass-panel p-6 rounded-xl flex flex-col h-[620px]">
          <div className="flex justify-between items-center mb-3 select-none">
            <div className="flex items-center space-x-2">
              <Layers className="text-blue-400 w-4 h-4" />
              <span className="text-lg font-extrabold tracking-wide">{t.hotspotsTitle}</span>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={generatePatrolRoute}
                disabled={filteredCases.length === 0}
                className="bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-800 text-white font-extrabold px-3 py-1.5 rounded text-xs uppercase tracking-wider transition-colors flex items-center gap-1 shadow-md animate-pulse"
              >
                🚨 Generate Patrol Route
              </button>
              <div className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-redglow"></span>
                <span className="text-xs text-gray-400 font-bold uppercase">{t.grave}</span>
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 ml-2"></span>
                <span className="text-xs text-gray-400 font-bold uppercase">{t.nongrave}</span>
              </div>
            </div>
          </div>
          
          <div className="flex-1 w-full relative z-10 border border-police-border rounded-lg overflow-hidden">
            {correlatedCaseLines && correlatedCaseLines.length > 0 && (
              <button 
                onClick={onClearMapLines}
                className="absolute top-4 right-4 z-[400] bg-[#881337] border border-rose-500/50 hover:bg-rose-900 text-rose-100 font-bold px-3 py-1.5 rounded-lg text-[10px] uppercase tracking-wider transition-colors shadow-lg"
              >
                Clear Visual Links
              </button>
            )}
            <MapContainer
              center={mapCenter}
              zoom={mapZoom}
              style={{ height: "100%", width: "100%" }}
            >
              <ChangeMapView center={mapCenter} zoom={mapZoom} />
              
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              />

              {patrolRoute.length > 0 && (
                <Polyline 
                  positions={patrolRoute}
                  pathOptions={{ color: '#06b6d4', weight: 4, opacity: 0.85 }}
                  className="animate-dash"
                />
              )}

              {/* Cross-Case Signature Weapon Linkage Overlay */}
              <Polyline 
                positions={[[12.9352, 77.6244], [12.9250, 77.5460]]}
                pathOptions={{ color: '#ec4899', weight: 3, opacity: 0.85, dashArray: '6, 8' }}
              >
                <LeafletTooltip sticky direction="top">
                  <div className="font-sans text-xs bg-[#0b101c] p-2 border border-purple-500/40 rounded shadow-md text-white select-none">
                    <span className="font-extrabold text-pink-400 block">⚡ Zia Weapon Linkage</span>
                    <span className="text-[10px] text-gray-300 block mt-0.5">Shared Weapon Profile: Iron Rod</span>
                    <span className="text-[8px] text-gray-500 block">Case CR/1001/2024 &harr; CR/1016/2024</span>
                  </div>
                </LeafletTooltip>
              </Polyline>

              {/* Dynamic Zia Correlated Case Vector Blueprint Overlays */}
              {correlatedCaseLines && correlatedCaseLines.map((line, idx) => (
                <Polyline 
                  key={`cor-line-${idx}`}
                  positions={line}
                  pathOptions={{ color: '#d946ef', weight: 4, opacity: 0.9, dashArray: '8, 8' }}
                >
                  <LeafletTooltip sticky direction="top">
                    <span className="font-extrabold text-pink-400 block text-[9px] uppercase tracking-wider">⚡ Zia Correlation Path</span>
                  </LeafletTooltip>
                </Polyline>
              ))}

              {/* Circle hotspots mapping */}
              {filteredCases.map(c => {
                const isGrave = c.GravityOffenceID === 1;
                const isSelectedAccusedCase = accusedCaseIds && accusedCaseIds.includes(c.CaseMasterID);
                const markerColor = isSelectedAccusedCase ? '#ef4444' : (isGrave ? '#f43f5e' : '#f59e0b');
                const radius = isSelectedAccusedCase ? 18 : (isGrave ? 14 : 9);
                
                return (
                  <CircleMarker
                    key={c.CaseMasterID}
                    center={[c.latitude, c.longitude]}
                    radius={radius}
                    fillColor={markerColor}
                    color={isSelectedAccusedCase ? '#fca5a5' : '#080c14'}
                    weight={isSelectedAccusedCase ? 4 : 2}
                    fillOpacity={isSelectedAccusedCase ? 0.8 : 0.6}
                    eventHandlers={{
                      click: () => onSelectCase(c)
                    }}
                  />
                );
              })}
            </MapContainer>

            {/* Overlay Dispatch Card */}
            {showDispatchCard && dispatchDetails && (
              <div className="absolute top-4 right-4 bg-[#080d16]/95 border border-cyan-500/50 p-3.5 rounded-lg z-[1000] max-w-[210px] shadow-2xl font-sans text-xs select-none backdrop-blur-sm animate-fadeIn">
                <div className="flex justify-between items-start mb-2 border-b border-police-border/40 pb-1">
                  <span className="text-[9px] uppercase font-black text-cyan-400 tracking-wider">Zia Dispatch Optimizer</span>
                  <button 
                    onClick={() => { setShowDispatchCard(false); setPatrolRoute([]); }}
                    className="text-gray-500 hover:text-white font-bold text-sm leading-none"
                  >
                    ×
                  </button>
                </div>
                <div className="space-y-2 text-[10px]">
                  <div>
                    <p className="text-gray-500 text-[8px] uppercase font-bold">Recommended Deployment</p>
                    <p className="font-extrabold text-cyan-300">{dispatchDetails.troops}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-[8px] uppercase font-bold">Estimated Route Distance</p>
                    <p className="font-extrabold text-gray-200 font-mono">{dispatchDetails.distance} km</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-[8px] uppercase font-bold">Priority Checkpoints</p>
                    <div className="text-[8px] font-mono text-gray-400 mt-1 max-h-[70px] overflow-y-auto space-y-0.5 scrollbar-thin">
                      {dispatchDetails.checkpoints.map((cp: string, idx: number) => (
                        <div key={idx} className="truncate">• {cp}</div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Alerts & Interactive Filters */}
        <div className="space-y-8 xl:col-span-1 flex flex-col justify-between h-[620px]">
          
          {/* Emerging Trend Alerts (localized) */}
          <div className="glass-panel p-5 rounded-xl h-[200px] flex flex-col">
            <div className="flex items-center space-x-2 text-rose-400 border-b border-police-border pb-2 mb-2">
              <AlertTriangle className="animate-pulse w-4.5 h-4.5 text-rose-500" />
              <span className="text-base font-bold uppercase tracking-wider">{t.trendsTitle}</span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {alerts.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-3 text-gray-500">
                  <Building2 size={24} className="mb-1 opacity-55" />
                  <p className="text-[10px] font-semibold">{t.emptyTrends}</p>
                </div>
              ) : (
                alerts.map((alert, i) => (
                  <div 
                    key={i} 
                    className={`p-2.5 rounded-lg border flex flex-col justify-between ${alert.severity === 'critical' ? 'bg-rose-950/20 border-rose-800/40 text-rose-200' : 'bg-amber-950/20 border-amber-800/40 text-amber-200'}`}
                  >
                    <div className="flex justify-between items-center mb-1 text-xs">
                      <span className="font-black uppercase tracking-wider">{alert.crimeName}</span>
                      <span className="text-[10px] bg-red-950 border border-red-800 text-red-400 px-1.5 py-0.5 rounded uppercase font-bold">Spike</span>
                    </div>
                    <p className="text-xs leading-normal text-gray-300">{alert.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Interactive Crime Categories Chart */}
          <div className="glass-panel p-5 rounded-xl h-[195px] flex flex-col">
            <div className="flex items-center space-x-2 text-indigo-400 border-b border-police-border pb-2 mb-2">
              <BarChart4 size={15} />
              <span className="text-base font-bold uppercase tracking-wider">Crime Type Filters (Click Bar)</span>
            </div>
            
            <div className="flex-1 w-full min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={categoryData}
                  onClick={(state) => {
                    if (state && state.activeLabel) {
                      onSetChartFilter({
                        category: activeFilters.category === state.activeLabel ? null : String(state.activeLabel),
                        hour: activeFilters.hour,
                        search: activeFilters.search
                      });
                    }
                  }}
                >
                  <XAxis dataKey="name" stroke="#4b5563" fontSize={10} tickLine={false} interval={0} />
                  <YAxis stroke="#4b5563" fontSize={10} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', fontSize: 12 }} />
                  <Bar dataKey="count" fill="#4f46e5" radius={[2, 2, 0, 0]}>
                    {categoryData.map((entry, index) => {
                      const isSelected = activeFilters.category === entry.name;
                      return (
                        <Cell 
                          key={`cell-${index}`}
                          fill={isSelected ? '#a855f7' : '#4f46e5'}
                          className="cursor-pointer hover:opacity-85 transition-opacity"
                        />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Temporal Hourly Cycle Interactive Chart */}
          <div className="glass-panel p-5 rounded-xl h-[195px] flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-police-border pb-2 mb-2">
              <div className="flex items-center space-x-2 text-blue-400">
                <Clock size={15} />
                <span className="text-base font-bold uppercase tracking-wider">{t.temporalTitle}</span>
              </div>
              <span className="text-xs text-gray-500 font-mono">{t.caseFreq}</span>
            </div>
            
            <div className="flex-1 w-full min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={hourlyData}
                  onClick={(state) => {
                    if (state && state.activePayload && state.activePayload.length > 0) {
                      const clickedHour = state.activePayload[0].payload.hourNumber;
                      onSetChartFilter({
                        hour: activeFilters.hour === clickedHour ? null : clickedHour,
                        category: activeFilters.category,
                        search: activeFilters.search
                      });
                    }
                  }}
                >
                  <XAxis 
                    dataKey="hour" 
                    stroke="#4b5563" 
                    fontSize={10} 
                    tickLine={false}
                    interval={3}
                  />
                  <YAxis stroke="#4b5563" fontSize={10} tickLine={false} allowDecimals={false} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(55, 65, 81, 0.2)' }}
                    contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', fontSize: 12 }}
                  />
                  <Bar dataKey="count" fill="#3b82f6" radius={[2, 2, 0, 0]}>
                    {hourlyData.map((entry, index) => {
                      const isSelected = activeFilters.hour === entry.hourNumber;
                      return (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={isSelected ? '#10b981' : (entry.count > 0 ? (index >= 18 || index < 6 ? '#8b5cf6' : '#3b82f6') : '#1f2937')}
                          className="cursor-pointer hover:opacity-85 transition-opacity"
                        />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
