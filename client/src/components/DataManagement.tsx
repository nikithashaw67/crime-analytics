import { useState, useEffect } from 'react';
import { 
  Database, 
  PlusSquare, 
  FileSpreadsheet,
  Terminal,
  Play,
  Sparkles
} from 'lucide-react';


import { i18n, Language } from '../i18n';

interface DataManagementProps {
  language: Language;
  onDataChanged: () => void;
  onSelectCase?: (c: any) => void;
}

export default function DataManagement({ language, onDataChanged, onSelectCase }: DataManagementProps) {
  const t = i18n[language];
  // Database Tables lists
  const [selectedTable, setSelectedTable] = useState('CaseMaster');
  const [columns, setColumns] = useState<string[]>([]);
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // ZCQL Terminal state
  const [zcqlQuery, setZcqlQuery] = useState('SELECT * FROM CaseMaster WHERE CaseStatusID = 1');
  const [queryLoading, setQueryLoading] = useState(false);

  // Seeding states
  const [seedingLoading, setSeedingLoading] = useState(false);

  // Metadata for the dropdown choices
  const [metadata, setMetadata] = useState<any>(null);

  // Form registration state
  const [crimeNo, setCrimeNo] = useState('101011001202400010');
  const [caseNo, setCaseNo] = useState('CR/1010/2024');
  const [policeStationId, setPoliceStationId] = useState('1001');
  const [crimeMinorHeadId, setCrimeMinorHeadId] = useState('1103'); // vehicle theft
  const [sectionCode, setSectionCode] = useState('IPC_379');
  const [latitude, setLatitude] = useState('12.9301');
  const [longitude, setLongitude] = useState('77.6200');
  const [briefFacts, setBriefFacts] = useState('');
  
  // Entity links
  const [accusedName, setAccusedName] = useState('');
  const [victimName, setVictimName] = useState('');
  const [complainantName, setComplainantName] = useState('');

  // Fetch data rows from Catalyst SDK endpoint
  const queryTable = async (tableName: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/zcql-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: `SELECT * FROM ${tableName}` })
      });
      const data = await res.json();
      setColumns(data.columns || []);
      setRows(data.rows || []);
    } catch (err) {
      console.error("Error executing ZCQL table query:", err);
    } finally {
      setLoading(false);
    }
  };

  // Run Custom ZCQL Query
  const runCustomZCQL = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!zcqlQuery.trim()) return;
    setQueryLoading(true);
    try {
      const res = await fetch('/api/zcql-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: zcqlQuery })
      });
      const data = await res.json();
      setColumns(data.columns || []);
      setRows(data.rows || []);
      setSuccessMsg(`ZCQL query compiled and returned ${data.rows?.length || 0} rows successfully.`);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error("ZCQL Query Error:", err);
      alert("ZCQL Syntax Compile Error inside Zoho Catalyst SQL engine.");
    } finally {
      setQueryLoading(false);
    }
  };

  // Run Mock Seeder Script (commits realistic formatted crime records)
  const runSeeder = async () => {
    setSeedingLoading(true);
    try {
      // Mock seed cases with proper formatted CrimeNo: 1-digit Cat + 4-digit Dist + 4-digit PS + 4-digit Year + 5-digit Serial
      const mockSeeds = [
        {
          CrimeNo: "101041008202600001", // Hubballi (District 104, PS 1008), 2026, Case 1
          CaseNo: "CR/0001/2026",
          PoliceStationID: 1008,
          CrimeMinorHeadID: 1103, // Vehicle Theft
          sectionCode: "IPC_379",
          latitude: 15.3582,
          longitude: 75.1321,
          BriefFacts: "Theft of locked two-wheeler (Honda Activa, KA-25-H-9922) from Hubballi Court compound. Pillion riders tracked via CCTV towards Dharwad road. Accused suspect identified as Suresh Hegde.",
          accusedName: "Suresh Hegde",
          victimName: "Shivanna Gowda",
          complainantName: "Shivanna Gowda"
        },
        {
          CrimeNo: "101011004202600002", // Bengaluru Cyber (District 101, PS 1004), 2026, Case 2
          CaseNo: "CR/0002/2026",
          PoliceStationID: 1004,
          CrimeMinorHeadID: 1201, // Phishing
          sectionCode: "IT_66D",
          latitude: 12.9780,
          longitude: 77.6401,
          BriefFacts: "Unauthorized transfer of INR 6,20,000 from complainant's account. Victim received fake link regarding electricity bill suspension, installing a remote access APK. Monies diverted to shell accounts linked to Karthik Raja.",
          accusedName: "Karthik Raja",
          victimName: "Subramaniam Iyer",
          complainantName: "Subramaniam Iyer"
        },
        {
          CrimeNo: "101021005202600003", // Mysuru (District 102, PS 1005), 2026, Case 3
          CaseNo: "CR/0003/2026",
          PoliceStationID: 1005,
          CrimeMinorHeadID: 1101, // HBT Night
          sectionCode: "IPC_380",
          latitude: 12.3021,
          longitude: 76.6432,
          BriefFacts: "Night house breaking and theft at Chamundeshwari Nagar. Suspect entered after breaking window grill, stealing gold worth 3 Lakhs while owners were sleeping. Crowbar recovered matches lock breaking signatures of Suresh Hegde.",
          accusedName: "Suresh Hegde",
          victimName: "Ratnamma K.",
          complainantName: "Ratnamma K."
        }
      ];

      for (const seed of mockSeeds) {
        await fetch('/api/cases', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(seed)
        });
      }

      setSuccessMsg("Syndicate seed rows successfully committed to CaseMaster, Accused, and Victim tables!");
      queryTable(selectedTable);
      onDataChanged();
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      console.error("Seeder execution error:", err);
    } finally {
      setSeedingLoading(false);
    }
  };

  // Load tables list metadata & default table query on mount
  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const res = await fetch('/api/metadata');
        const data = await res.json();
        setMetadata(data);
      } catch (err) {
        console.error("Error loading console metadata:", err);
      }
    };
    fetchMeta();
    queryTable(selectedTable);
  }, [selectedTable]);

  // Form submission handler
  const handleRegisterCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crimeNo || !briefFacts || !latitude || !longitude) {
      alert("Please fill in all required fields.");
      return;
    }

    try {
      const selectedSubhead = metadata?.crimeSubHeads.find((sh: any) => sh.CrimeSubHeadID == crimeMinorHeadId);
      const majorHeadId = selectedSubhead ? selectedSubhead.CrimeHeadID : 10;

      const body = {
        CrimeNo: crimeNo,
        CaseNo: caseNo,
        PoliceStationID: parseInt(policeStationId),
        CrimeMinorHeadID: parseInt(crimeMinorHeadId),
        CrimeMajorHeadID: majorHeadId,
        sectionCode,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        BriefFacts: briefFacts,
        accusedName,
        victimName,
        complainantName
      };

      const res = await fetch('/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (res.ok) {
        setSuccessMsg('FIR Case successfully committed to Zoho Catalyst Data Store!');
        setBriefFacts('');
        setAccusedName('');
        setVictimName('');
        setComplainantName('');
        
        queryTable(selectedTable);
        onDataChanged();
        
        setTimeout(() => setSuccessMsg(''), 5000);
      } else {
        const error = await res.json();
        alert(`Error: ${error.error}`);
      }
    } catch (err) {
      console.error("Error committing case:", err);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Platform Title */}
      <div className="glass-panel p-4 rounded-xl flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-widest text-blue-400">
            Zoho Catalyst Datastore Console
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Admin console for executing ad-hoc ZCQL queries, inspecting schemas, and seeding spatiotemporal crime registries.
          </p>
        </div>

        {/* Seeder and custom actions */}
        <button
          onClick={runSeeder}
          disabled={seedingLoading}
          className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-800 text-white font-bold px-4 py-2 rounded-lg text-xs flex items-center space-x-1.5 transition-colors shadow-lg animate-pulse"
        >
          <Sparkles size={14} />
          <span>{seedingLoading ? 'Seeding Datastore...' : t.seederButton}</span>
        </button>
      </div>

      {successMsg && (
        <div className="bg-emerald-950/30 border border-emerald-500/50 text-emerald-400 p-3 rounded-lg text-xs font-bold flex items-center space-x-2 animate-bounce">
          <Database size={16} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* ZCQL Command terminal query runner */}
      <div className="glass-panel p-4 rounded-xl">
        <form onSubmit={runCustomZCQL} className="flex gap-3 flex-col sm:flex-row items-end">
          <div className="flex-1 flex flex-col w-full">
            <div className="flex items-center space-x-2 mb-1.5">
              <Terminal size={14} className="text-purple-400" />
              <label className="text-[10px] text-gray-400 font-bold uppercase">{t.zcqlTerminal}</label>
            </div>
            <input
              type="text"
              value={zcqlQuery}
              onChange={e => setZcqlQuery(e.target.value)}
              placeholder="SELECT * FROM CaseMaster WHERE CaseStatusID = 1"
              className="w-full bg-[#080d16] border border-police-border rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-purple-500"
            />
          </div>
          <button
            type="submit"
            disabled={queryLoading}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-800 text-white font-bold px-4 py-2 rounded-lg text-xs flex items-center space-x-1.5 transition-colors shrink-0"
          >
            <Play size={12} />
            <span>{queryLoading ? 'Compiling...' : t.runQuery}</span>
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left Column: FIR Registration form */}
        <div className="xl:col-span-1 glass-panel p-5 rounded-xl space-y-4 flex flex-col justify-between">
          <div className="flex items-center space-x-2 border-b border-police-border pb-3">
            <PlusSquare className="text-blue-400 w-5 h-5" />
            <span className="text-xs font-black uppercase tracking-wider text-gray-200">
              {t.registerFIR}
            </span>
          </div>

          <form onSubmit={handleRegisterCase} className="space-y-3 flex-1 overflow-y-auto pr-1">
            
            <div className="flex flex-col">
              <label className="text-[9px] text-gray-400 font-bold uppercase mb-1">Crime Number (CrimeNo)</label>
              <input
                type="text"
                value={crimeNo}
                onChange={e => setCrimeNo(e.target.value)}
                className="bg-[#0f1524] border border-police-border rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
                required
              />
            </div>

            <div className="flex flex-col">
              <label className="text-[9px] text-gray-400 font-bold uppercase mb-1">FIR Case Number (CaseNo)</label>
              <input
                type="text"
                value={caseNo}
                onChange={e => setCaseNo(e.target.value)}
                className="bg-[#0f1524] border border-police-border rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
                required
              />
            </div>

            <div className="flex flex-col">
              <label className="text-[9px] text-gray-400 font-bold uppercase mb-1">Investigating Unit</label>
              <select
                value={policeStationId}
                onChange={e => setPoliceStationId(e.target.value)}
                className="bg-[#0f1524] border border-police-border rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                {metadata?.units.map((u: any) => (
                  <option key={u.UnitID} value={u.UnitID}>{u.UnitName}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col">
              <label className="text-[9px] text-gray-400 font-bold uppercase mb-1">Crime Category</label>
              <select
                value={crimeMinorHeadId}
                onChange={e => setCrimeMinorHeadId(e.target.value)}
                className="bg-[#0f1524] border border-police-border rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                {metadata?.crimeSubHeads.map((sh: any) => (
                  <option key={sh.CrimeSubHeadID} value={sh.CrimeSubHeadID}>{sh.CrimeHeadName}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col">
              <label className="text-[9px] text-gray-400 font-bold uppercase mb-1">Penal Act Section</label>
              <select
                value={sectionCode}
                onChange={e => setSectionCode(e.target.value)}
                className="bg-[#0f1524] border border-police-border rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                {metadata?.sections.map((s: any) => (
                  <option key={s.SectionCode} value={s.SectionCode}>{s.SectionDescription}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col">
                <label className="text-[9px] text-gray-400 font-bold uppercase mb-1">Latitude</label>
                <input
                  type="text"
                  value={latitude}
                  onChange={e => setLatitude(e.target.value)}
                  className="bg-[#0f1524] border border-police-border rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
                  required
                />
              </div>
              <div className="flex flex-col">
                <label className="text-[9px] text-gray-400 font-bold uppercase mb-1">Longitude</label>
                <input
                  type="text"
                  value={longitude}
                  onChange={e => setLongitude(e.target.value)}
                  className="bg-[#0f1524] border border-police-border rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
                  required
                />
              </div>
            </div>

            <div className="bg-[#0e1424] p-3 rounded-lg border border-police-border space-y-2">
              <span className="text-[9px] text-gray-400 font-bold uppercase block mb-1">Link Associated Persons</span>
              
              <input
                type="text"
                placeholder="Accused Suspect Name"
                value={accusedName}
                onChange={e => setAccusedName(e.target.value)}
                className="w-full bg-[#070b13] border border-police-border rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
              />

              <input
                type="text"
                placeholder="Victim Name"
                value={victimName}
                onChange={e => setVictimName(e.target.value)}
                className="w-full bg-[#070b13] border border-police-border rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
              />

              <input
                type="text"
                placeholder="Complainant Name"
                value={complainantName}
                onChange={e => setComplainantName(e.target.value)}
                className="w-full bg-[#070b13] border border-police-border rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-[9px] text-gray-400 font-bold uppercase mb-1">Brief Facts of Offence</label>
              <textarea
                value={briefFacts}
                onChange={e => setBriefFacts(e.target.value)}
                placeholder="Describe details of crime..."
                className="bg-[#0f1524] border border-police-border rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-blue-500 min-h-[70px] resize-none"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-lg text-xs transition-all uppercase tracking-wider"
            >
              Commit to Datastore
            </button>
          </form>
        </div>

        {/* Right Column: Database Rows table viewer */}
        <div className="xl:col-span-2 glass-panel p-5 rounded-xl flex flex-col h-[560px]">
          <div className="flex flex-wrap justify-between items-center border-b border-police-border pb-3 mb-3 gap-2">
            <div className="flex items-center space-x-2">
              <FileSpreadsheet className="text-blue-400 w-5 h-5" />
              
              {/* Table Selector Dropdown */}
              <select
                value={selectedTable}
                onChange={e => setSelectedTable(e.target.value)}
                className="bg-[#0f1524] border border-police-border rounded-lg px-3 py-1 text-xs text-white font-extrabold uppercase focus:outline-none"
              >
                <option value="CaseMaster">CaseMaster</option>
                <option value="Accused">Accused</option>
                <option value="Victim">Victim</option>
                <option value="ComplainantDetails">ComplainantDetails</option>
                <option value="ActSectionAssociation">ActSectionAssociation</option>
                <option value="Act">Act</option>
                <option value="Section">Section</option>
              </select>
            </div>
            <span className="text-[10px] text-gray-500 font-mono">Row count: {rows.length}</span>
          </div>

          <div className="flex-1 overflow-x-auto overflow-y-auto border border-police-border rounded-lg">
            <table className="w-full text-left border-collapse text-xs select-text">
              <thead>
                <tr className="bg-[#0f1524] text-gray-300 font-bold border-b border-police-border">
                  {columns.map((col, idx) => (
                    <th key={idx} className="p-3 capitalize">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-police-border">
                {loading ? (
                  <tr>
                    <td colSpan={columns.length || 1} className="text-center p-8 text-gray-500">
                      Querying Zoho Catalyst Data Store tables...
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length || 1} className="text-center p-8 text-gray-500">
                      No records detected in table.
                    </td>
                  </tr>
                ) : (
                  rows.map((row, idx) => {
                    const isCaseMaster = selectedTable === 'CaseMaster';
                    return (
                      <tr 
                        key={idx} 
                        className={`hover:bg-[#101726]/40 transition-colors font-mono ${isCaseMaster ? 'cursor-pointer hover:bg-slate-800/60' : ''}`}
                        onClick={() => {
                          if (isCaseMaster && onSelectCase) {
                            onSelectCase(row);
                          }
                        }}
                      >
                        {columns.map((col, colIdx) => (
                          <td key={colIdx} className="p-3 text-gray-300 max-w-[200px] truncate" title={String(row[col])}>
                            {row[col] === true ? 'TRUE' : (row[col] === false ? 'FALSE' : String(row[col] ?? 'NULL'))}
                          </td>
                        ))}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
