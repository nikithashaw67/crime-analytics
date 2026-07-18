import { useState, useEffect } from 'react';
import { 
  BrainCircuit, 
  Search, 
  Scale, 
  AlertOctagon, 
  FileWarning
} from 'lucide-react';


export default function AIPanel() {
  const [cases, setCases] = useState<any[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  
  // Results states
  const [anomalyResult, setAnomalyResult] = useState<any>(null);
  const [riskResult, setRiskResult] = useState<any>(null);
  const [loadingCaseAnalysis, setLoadingCaseAnalysis] = useState(false);

  // Legal Assistant states
  const [inputNarrative, setInputNarrative] = useState('');
  const [assistantResult, setAssistantResult] = useState<any>(null);
  const [loadingNarrative, setLoadingNarrative] = useState(false);

  // Load cases list
  useEffect(() => {
    const fetchCasesList = async () => {
      try {
        const res = await fetch('/api/gis-data');
        const data = await res.json();
        setCases(data.cases || []);
        if (data.cases && data.cases.length > 0) {
          setSelectedCaseId(data.cases[0].CaseMasterID.toString());
        }
      } catch (err) {
        console.error("Error fetching cases list:", err);
      }
    };
    fetchCasesList();
  }, []);

  // Fetch AI Case Analysis
  const analyzeCase = async (id: string) => {
    if (!id) return;
    setLoadingCaseAnalysis(true);
    try {
      const res = await fetch('/api/ai-analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ caseId: id })
      });
      const data = await res.json();
      setAnomalyResult(data.anomaly);
      setRiskResult(data.demographicRisk);
    } catch (err) {
      console.error("Error analyzing case:", err);
    } finally {
      setLoadingCaseAnalysis(false);
    }
  };

  useEffect(() => {
    if (selectedCaseId) {
      analyzeCase(selectedCaseId);
    }
  }, [selectedCaseId]);

  // Fetch Legal Code translation and semantic lookup
  const analyzeNarrative = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputNarrative.trim()) return;
    setLoadingNarrative(true);
    try {
      const res = await fetch('/api/ai-analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ briefFacts: inputNarrative })
      });
      const data = await res.json();
      setAssistantResult(data.analysis);
    } catch (err) {
      console.error("Error analyzing narrative:", err);
    } finally {
      setLoadingNarrative(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Platform Title */}
      <div className="glass-panel p-4 rounded-xl flex items-center justify-between">
        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-widest text-blue-400">
            AI-Driven Intelligence Engine & Predictive scoring
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Zoho Catalyst Zia and Secure ML functions executing spatiotemporal anomalies, socio-demographic correlation, and legal assistant lookups.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* Left Column: Anomaly Detection & Demographic Risk */}
        <div className="space-y-6">
          
          <div className="glass-panel p-5 rounded-xl space-y-4">
            <div className="flex items-center space-x-2 border-b border-police-border pb-3">
              <AlertOctagon className="text-purple-400 w-5 h-5" />
              <span className="text-xs font-black uppercase tracking-wider text-gray-200">
                Case Classification Anomaly Detector
              </span>
            </div>

            {/* Case selector */}
            <div className="flex items-center space-x-3">
              <label className="text-xs text-gray-400 font-bold uppercase shrink-0">Select FIR Case:</label>
              <select
                value={selectedCaseId}
                onChange={e => setSelectedCaseId(e.target.value)}
                className="flex-1 bg-[#0f1524] border border-police-border rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                {cases.map(c => (
                  <option key={c.CaseMasterID} value={c.CaseMasterID}>
                    {c.CaseNo} ({c.crimeName})
                  </option>
                ))}
              </select>
            </div>

            {loadingCaseAnalysis ? (
              <div className="h-48 flex items-center justify-center text-xs text-gray-500">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500 mr-2"></div>
                Analyzing Catalyst Data Store tables...
              </div>
            ) : (
              <div className="space-y-4">
                
                {/* Anomaly Indicator */}
                {anomalyResult && (
                  <div className={`p-4 rounded-lg border flex space-x-3 ${anomalyResult.isAnomalous ? 'bg-red-950/20 border-red-800/40 text-red-200' : 'bg-emerald-950/20 border-emerald-800/40 text-emerald-200'}`}>
                    <FileWarning className={`w-5 h-5 shrink-0 ${anomalyResult.isAnomalous ? 'text-red-500 animate-bounce' : 'text-emerald-500'}`} />
                    <div className="text-xs space-y-1">
                      <p className="font-black uppercase tracking-wider">
                        {anomalyResult.isAnomalous ? 'Anomaly Flagged!' : 'Validation Success'}
                      </p>
                      <p className="text-gray-300 leading-relaxed">{anomalyResult.details}</p>
                    </div>
                  </div>
                )}

                {/* Risk score gauge */}
                {riskResult && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#0e1424] p-4 rounded-lg border border-police-border items-center">
                    
                    {/* SVG Gauge */}
                    <div className="flex flex-col items-center">
                      <div className="relative w-24 h-24">
                        <svg className="w-full h-full" viewBox="0 0 36 36">
                          {/* Background path */}
                          <path
                            className="text-gray-800"
                            strokeWidth="3"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                          {/* Foreground path */}
                          <path
                            className={riskResult.score > 75 ? "text-rose-500" : (riskResult.score > 50 ? "text-amber-500" : "text-blue-500")}
                            strokeDasharray={`${riskResult.score}, 100`}
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-lg font-black text-white font-mono">{riskResult.score}</span>
                          <span className="text-[8px] text-gray-500 uppercase font-black">Score</span>
                        </div>
                      </div>
                    </div>

                    <div className="sm:col-span-2 space-y-2 text-xs">
                      <div>
                        <span className="text-[10px] text-gray-500 font-bold uppercase">Socio-Demographic Risk level</span>
                        <p className={`text-sm font-black mt-0.5 ${
                          riskResult.riskLevel === 'CRITICAL' ? 'text-red-500 animate-pulse' : 
                          riskResult.riskLevel === 'MEDIUM' ? 'text-amber-500' : 'text-blue-500'
                        }`}>
                          {riskResult.riskLevel}
                        </p>
                      </div>
                      
                      <div>
                        <span className="text-[10px] text-gray-500 font-bold uppercase">Correlated Risk Factors</span>
                        <ul className="list-disc list-inside text-[10px] text-gray-400 mt-1 space-y-0.5">
                          {riskResult.factors.map((factor: string, i: number) => (
                            <li key={i}>{factor}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                  </div>
                )}

              </div>
            )}
          </div>

        </div>

        {/* Right Column: Narrative Legal Assistant & Semantic Search */}
        <div className="glass-panel p-5 rounded-xl space-y-5 flex flex-col">
          <div className="flex items-center space-x-2 border-b border-police-border pb-3">
            <Scale className="text-blue-400 w-5 h-5" />
            <span className="text-xs font-black uppercase tracking-wider text-gray-200">
              Legal Code Assistant & FIR Brief Facts Analyzer
            </span>
          </div>

          {/* Form input */}
          <form onSubmit={analyzeNarrative} className="space-y-3">
            <div className="flex flex-col">
              <label className="text-[10px] text-gray-400 font-bold uppercase mb-1">
                Enter complex Brief Facts / FIR Narrative
              </label>
              <textarea
                value={inputNarrative}
                onChange={e => setInputNarrative(e.target.value)}
                placeholder="Paste the narrative summary of the incident here... (e.g. 'Suspect lock broken in night. Theft of cash and gold. Motivated by local street gang...')"
                className="bg-[#0f1524] border border-police-border rounded-lg p-3 text-xs text-white focus:outline-none focus:border-blue-500 min-h-[90px] resize-none leading-relaxed"
              />
            </div>
            
            <button
              type="submit"
              disabled={loadingNarrative || !inputNarrative.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-800 text-white font-bold py-2 rounded-lg text-xs transition-colors flex items-center justify-center space-x-2"
            >
              {loadingNarrative ? (
                <>
                  <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white"></div>
                  <span>Running AI Semantic Vector Search...</span>
                </>
              ) : (
                <>
                  <BrainCircuit size={14} />
                  <span>Analyze FIR Narrative</span>
                </>
              )}
            </button>
          </form>

          {/* Assistant Results Container */}
          <div className="flex-1 overflow-y-auto pr-1">
            {!assistantResult ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-500 min-h-[180px]">
                <Search size={32} className="mb-2 opacity-50" />
                <p className="text-xs font-semibold">Submit a brief facts narrative to auto-translate IPC/BNS/IT sections and search similar historical files.</p>
              </div>
            ) : (
              <div className="space-y-4">
                
                {/* Detected Sections list */}
                <div>
                  <span className="text-[10px] text-gray-500 font-bold uppercase block mb-2">Suggested Sections & Simple Translations</span>
                  {assistantResult.suggestedSections.length === 0 ? (
                    <p className="text-xs text-gray-400 italic">No specific penal codes mapped automatically. Standard processing recommended.</p>
                  ) : (
                    <div className="space-y-2">
                      {assistantResult.suggestedSections.map((sec: any, i: number) => (
                        <div key={i} className="bg-[#0e1424] border border-police-border p-2.5 rounded-lg text-xs">
                          <p className="font-extrabold text-blue-400">{sec.description}</p>
                          <p className="text-gray-300 mt-1 leading-relaxed text-[11px]">{sec.simpleExplanation}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Similar cases search */}
                <div>
                  <span className="text-[10px] text-gray-500 font-bold uppercase block mb-2">Similar Historical Cases (Semantic Vector Matches)</span>
                  {assistantResult.similarHistoricalCases.length === 0 ? (
                    <p className="text-xs text-gray-400 italic">No historical case files with overlapping narrative signatures found.</p>
                  ) : (
                    <div className="space-y-2">
                      {assistantResult.similarHistoricalCases.map((c: any, i: number) => (
                        <div key={i} className="bg-[#0e1424] border border-police-border p-3 rounded-lg text-xs space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="font-extrabold text-white">{c.CaseNo}</span>
                            <span className="text-emerald-400 font-black font-mono bg-emerald-950/30 px-1.5 py-0.5 rounded border border-emerald-800/40 text-[10px]">
                              {c.similarityScore}% Match
                            </span>
                          </div>
                          <p className="text-gray-400 text-[11px] leading-relaxed italic border-l-2 border-gray-700 pl-2">
                            "{c.BriefFacts}"
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
