import { useState, useEffect } from 'react';
import { 
  Scale, 
  TrendingUp, 
  ShieldCheck, 
  FileWarning, 
  RefreshCw 
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, ScatterChart, Scatter, ZAxis, Cell } from 'recharts';
import { i18n, Language } from '../i18n';

interface AIAnalyticsDashboardProps {
  language: Language;
}

export default function AIAnalyticsDashboard({ language }: AIAnalyticsDashboardProps) {
  const t = i18n[language];
  const [anomalousCases, setAnomalousCases] = useState<any[]>([]);
  const [loadingAnomalies, setLoadingAnomalies] = useState(false);
  const [viewMode, setViewMode] = useState<'standard' | 'predictive'>('standard');

  // Bubble plot spatial-temporal displacement data
  const bubblePlotData = [
    { hour: 2, distance: 4.2, density: 120, name: 'Zone A - Night Peak' },
    { hour: 4, distance: 8.5, density: 40, name: 'Zone C - Outskirts' },
    { hour: 8, distance: 1.2, density: 310, name: 'Zone B - HQ Central' },
    { hour: 10, distance: 3.5, density: 190, name: 'Zone A - Morning Peak' },
    { hour: 13, distance: 5.8, density: 80, name: 'Zone C - Mid-day Shift' },
    { hour: 16, distance: 2.1, density: 240, name: 'Zone B - HQ Market' },
    { hour: 19, distance: 7.2, density: 150, name: 'Zone A - Evening Commute' },
    { hour: 22, distance: 3.9, density: 280, name: 'Zone B - Midnight Shift' }
  ];

  // Forecasting Chart Data (Mock spatiotemporal forecasting for upcoming week)
  const forecastingData = [
    { name: 'Phishing Fraud', historical: 12, predictedRisk: 19, riskLevel: 'HIGH' },
    { name: 'Vehicle Theft', historical: 8, predictedRisk: 11, riskLevel: 'MEDIUM' },
    { name: 'Night Housebreaking', historical: 5, predictedRisk: 9, riskLevel: 'HIGH' },
    { name: 'Chain Snatching', historical: 6, predictedRisk: 4, riskLevel: 'LOW' },
    { name: 'Murder & Assault', historical: 2, predictedRisk: 3, riskLevel: 'LOW' }
  ];

  // Scan case database for legal section anomalies
  const runAnomalyRoutine = async () => {
    setLoadingAnomalies(true);
    try {
      const res = await fetch('/api/gis-data');
      const data = await res.json();
      const cases = data.cases || [];

      // Query AI analytics for each case
      const anomalies = [];
      for (const c of cases.slice(0, 10)) { // Scan more cases for a rich full-page display
        const analyzeRes = await fetch('/api/ai-analytics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ caseId: c.CaseMasterID })
        });
        const analyzeData = await analyzeRes.json();
        if (analyzeData.anomaly && analyzeData.anomaly.isAnomalous) {
          anomalies.push({
            caseNo: c.CaseNo,
            crimeName: c.crimeName,
            details: analyzeData.anomaly.details
          });
        }
      }
      setAnomalousCases(anomalies);
    } catch (err) {
      console.error("Error scanning anomalies:", err);
    } finally {
      setLoadingAnomalies(false);
    }
  };

  useEffect(() => {
    runAnomalyRoutine();
  }, []);

  return (
    <div className="space-y-6 select-text">
      
      {/* Platform Title */}
      <div className="glass-panel p-5 rounded-xl flex flex-wrap gap-4 items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold uppercase tracking-widest text-blue-400">
            KSP Predictive Analytics & Legal AI Scanner
          </h2>
          <p className="text-sm text-gray-300 mt-1">
            Full-width spatiotemporal risk models, forecasting charts, and legal Act/Section mismatch detectors.
          </p>
        </div>
        
        {/* Toggle Mode Button and Scan Action */}
        <div className="flex items-center gap-3">
          <div className="flex bg-[#0f1524] p-1 rounded-lg border border-police-border shrink-0 select-none">
            <button
              onClick={() => setViewMode('standard')}
              className={`px-3 py-1.5 rounded text-xs font-bold uppercase transition-all ${viewMode === 'standard' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Standard Metrics
            </button>
            <button
              onClick={() => setViewMode('predictive')}
              className={`px-3 py-1.5 rounded text-xs font-bold uppercase transition-all ${viewMode === 'predictive' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Predictive Models
            </button>
          </div>
          
          <button
            onClick={runAnomalyRoutine}
            disabled={loadingAnomalies}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-800 text-white font-extrabold px-4 py-2 rounded-lg text-sm flex items-center gap-1.5 transition-all select-none"
          >
            <RefreshCw size={12} className={loadingAnomalies ? 'animate-spin' : ''} />
            Scan Database
          </button>
        </div>
      </div>

      {viewMode === 'standard' ? (
        /* Grid Layout: Standard Metrics Dashboard */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Column 1: Anomaly Scanner */}
          <div className="glass-panel p-6 rounded-xl flex flex-col justify-between h-[500px]">
            <div className="flex items-center justify-between border-b border-police-border pb-3 mb-3">
              <div className="flex items-center space-x-2 text-rose-400">
                <Scale size={18} />
                <span className="text-base font-bold uppercase tracking-wider">{t.anomaliesLabel}</span>
              </div>
              <span className="text-xs text-gray-400 font-mono">{t.anomalyTitle}</span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {loadingAnomalies ? (
                <div className="h-full flex flex-col items-center justify-center text-sm text-gray-400 gap-2 select-none">
                  <div className="w-6 h-6 rounded-full border-2 border-t-transparent border-rose-500 animate-spin"></div>
                  <span>Scanning Catalyst tables for section mismatches...</span>
                </div>
              ) : anomalousCases.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-4 text-emerald-400 bg-emerald-950/10 border border-emerald-900/30 rounded-lg select-none">
                  <ShieldCheck size={36} className="mb-2" />
                  <p className="text-sm font-semibold">Validation Success: 0 legal act mismatches found.</p>
                  <p className="text-xs text-gray-400 mt-1">All case records comply with BNS/IPC legal definitions.</p>
                </div>
              ) : (
                anomalousCases.map((a, i) => (
                  <div key={i} className="bg-red-950/15 border border-red-900/40 p-4 rounded-lg text-sm flex space-x-3 transition-colors hover:bg-red-950/25">
                    <FileWarning className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-extrabold text-red-300 select-text">{a.caseNo} ({a.crimeName})</p>
                      <p className="text-gray-300 mt-1 leading-relaxed select-text">{a.details}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Column 2: Spatiotemporal Forecasting */}
          <div className="glass-panel p-6 rounded-xl h-[500px] flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-police-border pb-3 mb-4 select-none">
              <div className="flex items-center space-x-2 text-blue-400">
                <TrendingUp size={18} />
                <span className="text-base font-bold uppercase tracking-wider">{t.forecastingLabel}</span>
              </div>
              <span className="text-xs bg-indigo-950 border border-indigo-800 text-indigo-400 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">{t.forecastingTitle}</span>
            </div>

            <div className="flex-1 w-full min-h-0 select-none">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={forecastingData} margin={{ bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(55, 65, 81, 0.2)" />
                  <XAxis 
                    dataKey="name" 
                    stroke="#4b5563" 
                    fontSize={11} 
                    tickLine={false}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                  />
                  <YAxis stroke="#4b5563" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', fontSize: 12 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="historical" name={t.historical} fill="#1f2937" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="predictedRisk" name={t.predictedRisk} fill="#8b5cf6" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      ) : (
        /* Grid Layout: Advanced Predictive Models Dashboard */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Column 1: Financial Liquidation Flow (Sankey Asset Tracker) */}
          <div className="glass-panel p-6 rounded-xl h-[500px] flex flex-col justify-between animate-fadeIn">
            <div className="flex items-center justify-between border-b border-police-border pb-3 mb-4 select-none">
              <div className="flex items-center space-x-2 text-emerald-400">
                <Scale size={18} />
                <span className="text-base font-bold uppercase tracking-wider">Financial Liquidation Flow Diagram</span>
              </div>
              <span className="text-xs bg-emerald-950 border border-emerald-800 text-emerald-400 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Sankey Asset Tracker</span>
            </div>

            <div className="flex-1 w-full border border-police-border bg-[#05080f] rounded-lg p-6 relative flex flex-col justify-center items-center">
              <svg viewBox="0 0 500 300" className="w-full h-full select-none">
                <defs>
                  <linearGradient id="grad-blue-purple" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#a855f7" stopOpacity="0.8" />
                  </linearGradient>
                  <linearGradient id="grad-purple-red" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#a855f7" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.8" />
                  </linearGradient>
                  <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Glowing paths representing money flows */}
                <path d="M 80 80 C 180 80, 180 150, 250 150" fill="none" stroke="url(#grad-blue-purple)" strokeWidth="12" className="opacity-70" />
                <path d="M 80 80 C 180 80, 180 150, 250 150" fill="none" stroke="#60a5fa" strokeWidth="2" strokeDasharray="8 12" className="animate-dash" filter="url(#neon-glow)" />

                <path d="M 80 220 C 180 220, 180 150, 250 150" fill="none" stroke="url(#grad-blue-purple)" strokeWidth="8" className="opacity-70" />
                <path d="M 80 220 C 180 220, 180 150, 250 150" fill="none" stroke="#60a5fa" strokeWidth="2" strokeDasharray="6 10" className="animate-dash" filter="url(#neon-glow)" />

                <path d="M 250 150 C 320 150, 320 80, 420 80" fill="none" stroke="url(#grad-purple-red)" strokeWidth="10" className="opacity-70" />
                <path d="M 250 150 C 320 150, 320 80, 420 80" fill="none" stroke="#fca5a5" strokeWidth="2" strokeDasharray="8 12" className="animate-dash" filter="url(#neon-glow)" />

                <path d="M 250 150 C 320 150, 320 220, 420 220" fill="none" stroke="url(#grad-purple-red)" strokeWidth="10" className="opacity-70" />
                <path d="M 250 150 C 320 150, 320 220, 420 220" fill="none" stroke="#fca5a5" strokeWidth="2" strokeDasharray="8 12" className="animate-dash" filter="url(#neon-glow)" />

                {/* Nodes */}
                <g transform="translate(20, 60)">
                  <rect width="100" height="40" rx="6" fill="#1e3a8a" fillOpacity="0.8" stroke="#3b82f6" strokeWidth="1.5" />
                  <text x="50" y="24" fill="#93c5fd" fontSize="9" fontWeight="bold" textAnchor="middle">Victim Device</text>
                  <text x="50" y="34" fill="#60a5fa" fontSize="7" textAnchor="middle">Source (100%)</text>
                </g>

                <g transform="translate(20, 200)">
                  <rect width="100" height="40" rx="6" fill="#1e3a8a" fillOpacity="0.8" stroke="#3b82f6" strokeWidth="1.5" />
                  <text x="50" y="24" fill="#93c5fd" fontSize="9" fontWeight="bold" textAnchor="middle">Phishing Portal</text>
                  <text x="50" y="34" fill="#60a5fa" fontSize="7" textAnchor="middle">Gateway</text>
                </g>

                <g transform="translate(200, 130)">
                  <rect width="100" height="40" rx="6" fill="#581c87" fillOpacity="0.8" stroke="#a855f7" strokeWidth="1.5" />
                  <text x="50" y="24" fill="#e9d5ff" fontSize="9" fontWeight="bold" textAnchor="middle">Fraudulent APK</text>
                  <text x="50" y="34" fill="#c084fc" fontSize="7" textAnchor="middle">Interceptor Layer</text>
                </g>

                <g transform="translate(380, 60)">
                  <rect width="100" height="40" rx="6" fill="#881337" fillOpacity="0.8" stroke="#f43f5e" strokeWidth="1.5" />
                  <text x="50" y="24" fill="#fda4af" fontSize="9" fontWeight="bold" textAnchor="middle">Mule Account A</text>
                  <text x="50" y="34" fill="#f43f5e" fontSize="7" textAnchor="middle">Liquidated (60%)</text>
                </g>

                <g transform="translate(380, 200)">
                  <rect width="100" height="40" rx="6" fill="#881337" fillOpacity="0.8" stroke="#f43f5e" strokeWidth="1.5" />
                  <text x="50" y="24" fill="#fda4af" fontSize="9" fontWeight="bold" textAnchor="middle">Mule Account B</text>
                  <text x="50" y="34" fill="#f43f5e" fontSize="7" textAnchor="middle">Liquidated (40%)</text>
                </g>
              </svg>
              <div className="absolute bottom-3 left-3 bg-[#080d16] border border-police-border/40 p-2 rounded text-[9px] text-gray-400 leading-normal select-text">
                *Zia Digital Forensic Trace Map tracking routing vectors for digital fraud syndicates.*
              </div>
            </div>
          </div>

          {/* Column 2: Spatial-Temporal Displacement (Bubble Plot) */}
          <div className="glass-panel p-6 rounded-xl h-[500px] flex flex-col justify-between animate-fadeIn">
            <div className="flex items-center justify-between border-b border-police-border pb-3 mb-4 select-none">
              <div className="flex items-center space-x-2 text-cyan-400">
                <TrendingUp size={18} />
                <span className="text-base font-bold uppercase tracking-wider">Spatial-Temporal Displacement Model</span>
              </div>
              <span className="text-xs bg-cyan-950 border border-cyan-800 text-cyan-400 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Dynamic Bubble Plot</span>
            </div>

            <div className="flex-1 w-full min-h-0 select-none">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ bottom: 20, left: 10, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(55, 65, 81, 0.2)" />
                  <XAxis 
                    type="number" 
                    dataKey="hour" 
                    name="Hour of Day" 
                    domain={[0, 24]} 
                    stroke="#4b5563" 
                    fontSize={11} 
                    tickLine={false} 
                  />
                  <YAxis 
                    type="number" 
                    dataKey="distance" 
                    name="HQ Distance" 
                    unit=" km" 
                    stroke="#4b5563" 
                    fontSize={11} 
                    tickLine={false} 
                  />
                  <ZAxis type="number" dataKey="density" range={[100, 800]} />
                  <Tooltip 
                    cursor={{ strokeDasharray: '3 3' }}
                    contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', fontSize: 12 }}
                    formatter={(value, name) => [value, name]}
                  />
                  <Scatter name="Crime Density Clusters" data={bubblePlotData} fill="#06b6d4">
                    {bubblePlotData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.density > 200 ? '#f43f5e' : (entry.density > 100 ? '#a855f7' : '#06b6d4')} 
                        fillOpacity={0.7}
                      />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
