const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mockData = require('./mockData');

// Integrate zcatalyst-sdk-node
let catalyst;
try {
  catalyst = require('zcatalyst-sdk-node');
} catch (e) {
  console.log("[Local Dev] zcatalyst-sdk-node is not installed or not running in Catalyst Cloud environment.");
}

const app = express();
app.use(cors());
app.use(bodyParser.json());

// In-memory data references (simulating Catalyst Data Store)
let cases = [...mockData.caseMaster];
let accused = [...mockData.accusedDetails];
let victims = [...mockData.victimDetails];
let complainants = [...mockData.complainantDetails];
let actAssociations = [...mockData.actSectionAssociations];
let arrestSurrenders = [...mockData.arrestSurrenders];
let chats = [...mockData.chatHistory || []];

// Wrapper for Catalyst cloud functions runtime
const catalystApp = (req, res) => {
  return app(req, res);
};

// --- CORE API GATEWAY ROUTES ---

// 1. Fetch metadata tables
app.get('/api/metadata', (req, res) => {
  res.json({
    states: mockData.states,
    districts: mockData.districts,
    units: mockData.units,
    unitTypes: mockData.unitTypes,
    ranks: mockData.ranks,
    designations: mockData.designations,
    employees: mockData.employees,
    caste: mockData.casteMaster,
    religion: mockData.religionMaster,
    occupation: mockData.occupationMaster,
    status: mockData.caseStatusMaster,
    courts: mockData.courts,
    crimeHeads: mockData.crimeHeads,
    crimeSubHeads: mockData.crimeSubHeads,
    acts: mockData.acts,
    sections: mockData.sections
  });
});

// 2. GIS & Spatiotemporal Clusters API
app.get('/api/gis-data', (req, res) => {
  const { districtId, timeSlice, startDate, endDate, search } = req.query;
  
  let filteredCases = cases.map(c => {
    const station = mockData.units.find(u => u.UnitID === c.PoliceStationID);
    const subhead = mockData.crimeSubHeads.find(sh => sh.CrimeSubHeadID === c.CrimeMinorHeadID);
    const status = mockData.caseStatusMaster.find(cs => cs.CaseStatusID === c.CaseStatusID);
    
    return {
      ...c,
      policeStationName: station ? station.UnitName : "Unknown PS",
      districtId: station ? station.DistrictID : null,
      crimeName: subhead ? subhead.CrimeHeadName : "Unknown Crime",
      statusName: status ? status.StatusName : "Unknown Status",
      hour: new Date(c.IncidentFromDate).getHours()
    };
  });

  if (districtId) {
    filteredCases = filteredCases.filter(c => c.districtId == districtId);
  }
  if (search) {
    const searchLower = search.toLowerCase();
    filteredCases = filteredCases.filter(c => {
      return (c.BriefFacts && c.BriefFacts.toLowerCase().includes(searchLower)) ||
             (c.crimeName && c.crimeName.toLowerCase().includes(searchLower));
    });
  }
  if (timeSlice) {
    filteredCases = filteredCases.filter(c => {
      const h = c.hour;
      if (timeSlice == 0) return h >= 6 && h < 12;
      if (timeSlice == 1) return h >= 12 && h < 18;
      if (timeSlice == 2) return h >= 18 && h < 24;
      if (timeSlice == 3) return h >= 0 && h < 6;
      return true;
    });
  }
  if (startDate) {
    filteredCases = filteredCases.filter(c => new Date(c.CrimeRegisteredDate) >= new Date(startDate));
  }
  if (endDate) {
    filteredCases = filteredCases.filter(c => new Date(c.CrimeRegisteredDate) <= new Date(endDate));
  }

  const trends = {};
  const alertSpikes = [];
  
  cases.forEach(c => {
    trends[c.CrimeMinorHeadID] = (trends[c.CrimeMinorHeadID] || 0) + 1;
  });

  const totalCasesCount = cases.length || 1;
  Object.keys(trends).forEach(subHeadId => {
    const subHeadCount = trends[subHeadId];
    const subHead = mockData.crimeSubHeads.find(sh => sh.CrimeSubHeadID == subHeadId);
    
    const ratio = subHeadCount / totalCasesCount;
    if (ratio > 0.20 && subHead) {
      alertSpikes.push({
        subHeadId: parseInt(subHeadId),
        crimeName: subHead.CrimeHeadName,
        currentCount: subHeadCount,
        ratio: (ratio * 100).toFixed(1),
        severity: ratio > 0.40 ? "critical" : "warning",
        message: `Alert: ${subHead.CrimeHeadName} is currently spiking, representing ${(ratio * 100).toFixed(0)}% of regional cases.`
      });
    }
  });

  res.json({
    cases: filteredCases,
    alerts: alertSpikes
  });
});

// Helper to extract entities from BriefFacts dynamically
function extractCaseEntities(brief) {
  const text = (brief || "").toLowerCase();
  
  // Extract weapons
  const weapons = [];
  if (text.includes("iron rod")) weapons.push("iron rod");
  if (text.includes("knife")) weapons.push("knife");
  if (text.includes("fist") || text.includes("beat") || text.includes("assault")) weapons.push("fists/beating");
  if (text.includes("weapon") || text.includes("stab")) weapons.push("sharp weapon");
  if (text.includes("apk") || text.includes("link") || text.includes("phish") || text.includes("scam")) weapons.push("cyber portal/apk");

  // Extract vehicles
  const vehicles = [];
  if (text.includes("hatchback") || text.includes("car")) vehicles.push("hatchback");
  if (text.includes("motorcycle") || text.includes("bike") || text.includes("scooter") || text.includes("vehicle") || text.includes("getaway")) vehicles.push("motorcycle/scooter");
  if (text.includes("auto")) vehicles.push("auto-rickshaw");

  return { weapons, vehicles };
}

// 3. Network Linkages API
app.get('/api/network-graph', (req, res) => {
  const nodes = [];
  const links = [];
  const addedNodes = new Set();

  const addNode = (id, label, type, details = {}) => {
    if (!addedNodes.has(id)) {
      addedNodes.add(id);
      nodes.push({ id, label, type, ...details });
    }
  };

  // Add Case nodes
  cases.forEach(c => {
    const subhead = mockData.crimeSubHeads.find(sh => sh.CrimeSubHeadID === c.CrimeMinorHeadID);
    addNode(`case_${c.CaseMasterID}`, c.CaseNo, "case", {
      title: `${subhead ? subhead.CrimeHeadName : 'Crime'} - ${c.CaseNo}`,
      briefFacts: c.BriefFacts,
      registeredDate: c.CrimeRegisteredDate,
      incidentHour: new Date(c.IncidentFromDate).getHours(),
      crimeCategory: c.crimeName
    });
  });

  // Add Accused, Victim, Location (PS) nodes
  accused.forEach(a => {
    const nodeId = `accused_${a.AccusedName.replace(/\s+/g, '_').toLowerCase()}`;
    addNode(nodeId, a.AccusedName, "accused", { age: a.AgeYear, gender: a.GenderID });
    
    // Link Accused to Case
    links.push({
      source: nodeId,
      target: `case_${a.CaseMasterID}`,
      relationship: "Accused",
      color: "#f43f5e" // Red Accused Link
    });
  });

  victims.forEach(v => {
    const nodeId = `victim_${v.VictimName.replace(/\s+/g, '_').toLowerCase()}`;
    addNode(nodeId, v.VictimName, "victim", { age: v.AgeYear, gender: v.GenderID });
    
    // Link Victim to Case
    links.push({
      source: nodeId,
      target: `case_${v.CaseMasterID}`,
      relationship: "Victim",
      color: "#3b82f6" // Blue Victim Link (Per prompt instructions)
    });
  });

  // Group locations by PoliceStationID
  const stationLocations = new Map();
  cases.forEach(c => {
    const station = mockData.units.find(u => u.UnitID === c.PoliceStationID);
    if (station && !stationLocations.has(station.UnitID)) {
      const locId = `loc_${station.UnitID}`;
      stationLocations.set(station.UnitID, locId);
      addNode(locId, station.UnitName, "location", {
        lat: c.latitude,
        lng: c.longitude,
        stationId: station.UnitID
      });
    }

    // Link Case to its Location
    const locNodeId = stationLocations.get(c.PoliceStationID);
    if (locNodeId) {
      links.push({
        source: `case_${c.CaseMasterID}`,
        target: locNodeId,
        relationship: "Registered At",
        color: "#10b981" // Green Location Link
      });
    }
  });

  // Add Modus Operandi (MO) parsed linkage between Accused individuals sharing a similar MO or Section cluster
  // Cross-relate accused nodes
  const accusedCaseLookup = {};
  accused.forEach(a => {
    if (!accusedCaseLookup[a.AccusedName]) accusedCaseLookup[a.AccusedName] = [];
    accusedCaseLookup[a.AccusedName].push(a.CaseMasterID);
  });

  const accusedNames = Object.keys(accusedCaseLookup);
  for (let i = 0; i < accusedNames.length; i++) {
    for (let j = i + 1; j < accusedNames.length; j++) {
      const name1 = accusedNames[i];
      const name2 = accusedNames[j];
      
      const cases1 = cases.filter(c => accusedCaseLookup[name1].includes(c.CaseMasterID));
      const cases2 = cases.filter(c => accusedCaseLookup[name2].includes(c.CaseMasterID));

      // Check for overlapping BriefFacts themes (simulating Zia text classification)
      const text1 = cases1.map(c => c.BriefFacts.toLowerCase()).join(' ');
      const text2 = cases2.map(c => c.BriefFacts.toLowerCase()).join(' ');

      let sharesMO = false;
      let reason = "";

      if (text1.includes("breaking") && text2.includes("breaking")) {
        sharesMO = true; reason = "Lock-Breaking Syndicate";
      } else if (text1.includes("chain") && text2.includes("chain")) {
        sharesMO = true; reason = "Chain-Snatching Syndicate";
      } else if (text1.includes("phish") && text2.includes("phish")) {
        sharesMO = true; reason = "Cyber Phishing Syndicate";
      }

      if (sharesMO) {
        const id1 = `accused_${name1.replace(/\s+/g, '_').toLowerCase()}`;
        const id2 = `accused_${name2.replace(/\s+/g, '_').toLowerCase()}`;
        links.push({
          source: id1,
          target: id2,
          relationship: `MO Link: ${reason}`,
          color: "#8b5cf6" // purple link for MO
        });
      }
    }
  }

  // Complainant Details linking
  complainants.forEach(co => {
    const nodeId = `complainant_${co.ComplainantName.replace(/\s+/g, '_').toLowerCase()}`;
    addNode(nodeId, co.ComplainantName, "complainant", { age: co.AgeYear });
    links.push({
      source: nodeId,
      target: `case_${co.CaseMasterID}`,
      relationship: "Complainant",
      color: "#f59e0b" // gold link
    });
  });

  // Compile repeat offender summaries
  const repeatOffenders = [];
  accusedNames.forEach(name => {
    if (accusedCaseLookup[name].length > 1) {
      const linkedCases = cases.filter(c => accusedCaseLookup[name].includes(c.CaseMasterID));
      const allFacts = linkedCases.map(c => c.BriefFacts.toLowerCase()).join(' ');
      
      const moKeywords = [];
      if (allFacts.includes("breaking") || allFacts.includes("lock")) moKeywords.push("HBT/Lock Breaking");
      if (allFacts.includes("chain") || allFacts.includes("snatch")) moKeywords.push("Chain Snatching");
      if (allFacts.includes("phish") || allFacts.includes("apk")) moKeywords.push("Apk Phishing");
      if (allFacts.includes("assault")) moKeywords.push("Bodily Harm");

      const sectionsInvolved = [];
      actAssociations.forEach(assoc => {
        if (accusedCaseLookup[name].includes(assoc.CaseMasterID)) {
          const sect = mockData.sections.find(s => s.SectionCode === assoc.SectionID);
          if (sect && !sectionsInvolved.includes(sect.SectionDescription)) {
            sectionsInvolved.push(sect.SectionDescription);
          }
        }
      });

      repeatOffenders.push({
        name,
        caseCount: accusedCaseLookup[name].length,
        cases: linkedCases.map(c => ({ id: c.CaseMasterID, crimeNo: c.CrimeNo, date: c.CrimeRegisteredDate, caseNo: c.CaseNo })),
        modusOperandi: moKeywords.length > 0 ? moKeywords : ["General Offences"],
        sections: sectionsInvolved
      });
    }
  });

  // Generalized Cross-Case Entity & Modus-Operandi Correlation Pipeline
  const caseEntities = cases.map(c => ({
    id: c.CaseMasterID,
    entities: extractCaseEntities(c.BriefFacts),
    lat: c.latitude,
    lng: c.longitude,
    minorHead: c.CrimeMinorHeadID
  }));

  const accusedByCase = {};
  accused.forEach(a => {
    if (!accusedByCase[a.CaseMasterID]) accusedByCase[a.CaseMasterID] = [];
    accusedByCase[a.CaseMasterID].push(a.AccusedName);
  });

  for (let i = 0; i < caseEntities.length; i++) {
    const c1 = caseEntities[i];
    const acc1 = accusedByCase[c1.id] || [];
    for (let j = i + 1; j < caseEntities.length; j++) {
      const c2 = caseEntities[j];
      const acc2 = accusedByCase[c2.id] || [];

      // A. Shared Weapon Profile Matches
      c1.entities.weapons.forEach(w1 => {
        if (c2.entities.weapons.includes(w1)) {
          links.push({
            source: `case_${c1.id}`,
            target: `case_${c2.id}`,
            relationship: `Shared Weapon: ${w1}`,
            color: "#e879f9"
          });
        }
      });

      // B. Shared Getaway Vehicle matches
      c1.entities.vehicles.forEach(v1 => {
        if (c2.entities.vehicles.includes(v1)) {
          links.push({
            source: `case_${c1.id}`,
            target: `case_${c2.id}`,
            relationship: `Shared Vehicle: ${v1}`,
            color: "#fbbf24"
          });
        }
      });

      // C. Co-Accused Network Matches
      const overlapAccused = acc1.filter(name => acc2.includes(name));
      overlapAccused.forEach(sharedName => {
        links.push({
          source: `case_${c1.id}`,
          target: `case_${c2.id}`,
          relationship: `Shared Accused: ${sharedName}`,
          color: "#f43f5e"
        });
      });

      // D. Spatiotemporal Proximity (Same classification + Radius within ~5km)
      if (c1.minorHead === c2.minorHead) {
        const dist = Math.sqrt(Math.pow(c1.lat - c2.lat, 2) + Math.pow(c1.lng - c2.lng, 2));
        if (dist < 0.05) {
          links.push({
            source: `case_${c1.id}`,
            target: `case_${c2.id}`,
            relationship: "Spatiotemporal Overlay",
            color: "#10b981"
          });
        }
      }
    }
  }

  res.json({
    nodes,
    links,
    repeatOffenders
  });
});
// Helper translation logic for Zia
function translateZiaResponse(text, targetLang) {
  if (!targetLang || targetLang === 'en') return text;
  
  if (targetLang === 'kn') {
    if (text.includes("Switching to the")) {
      return `ಝಿಯಾ ಆಜ್ಞೆ ಅಂಗೀಕರಿಸಲಾಗಿದೆ. **ನೆಟ್‌ವರ್ಕ್ ಲಿಂಕ್ ಗ್ರಾಫ್** ಪ್ಯಾನೆಲ್‌ಗೆ ಬದಲಾಯಿಸಲಾಗುತ್ತಿದೆ ಮತ್ತು ಆರೋಪಿ ನೆಟ್‌ವರ್ಕ್ ಅನ್ನು ಪ್ರತ್ಯೇಕಿಸಲಾಗುತ್ತಿದೆ.`;
    }
    if (text.includes("parsed legal sections")) {
      return `ಝಿಯಾ ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆಯು ಕಾನೂನು ನಿಯಮಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ವಿಶ್ಲೇಷಿಸಿದೆ. ಅಪರಾಧ ವಿವರಣೆಗಳು ಕೆಳಗೆ ಲಭ್ಯವಿವೆ.`;
    }
    if (text.includes("parsed search keyword")) {
      const term = text.match(/"([^"]+)"/)?.[1] || '';
      const count = text.match(/Found \*\*(\d+)\*\*/)?.[1] || '0';
      return `ಝಿಯಾ ಶೋಧನೆ ಪದ ವಿಶ್ಲೇಷಿಸಿದೆ: **"${term}"**. **${count}** ಹೊಂದಾಣಿಕೆಯಾಗುವ ಪ್ರಕರಣಗಳು ಪತ್ತೆಯಾಗಿವೆ. ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ನಕ್ಷೆ ಮತ್ತು ಚಾರ್ಟ್‌ಗಳಿಗೆ ಶೋಧಕಗಳನ್ನು ಅನ್ವಯಿಸಲಾಗುತ್ತಿದೆ.`;
    }
    if (text.includes("resetting all active")) {
      return `ಝಿಯಾ ಎಲ್ಲಾ ಸಕ್ರಿಯ ಶೋಧನೆಗಳನ್ನು ಮರುಹೊಂದಿಸುತ್ತಿದೆ. ಸಂಪೂರ್ಣ ಪ್ರಕಟಿತ ಪ್ರಕರಣಗಳ ವಿವರಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ.`;
    }
    if (text.includes("Zia received")) {
      return `ಝಿಯಾಗೆ ಮಾಹಿತಿ ಸಿಕ್ಕಿದೆ: "${text.match(/"([^"]+)"/)?.[1] || ''}".\n\n**ಸಲಹೆ**: ಹೀಗೆ ಟೈಪ್ ಮಾಡಿ:\n* *"Show criminal network for Karthik Raja"* (ನೆಟ್‌ವರ್ಕ್ ಲಿಂಕ್ ತೋರಿಸಲು)\n* *"Explain the charges for the case 10001"* (ಕಾನೂನು ವಿವರ ತಿಳಿಯಲು)`;
    }
  }
  
  if (targetLang === 'hi') {
    if (text.includes("Switching to the")) {
      return `जिया कमांड स्वीकार किया गया। **लिंक विश्लेषण ग्राफ़** पर स्विच किया जा रहा है और संदिग्ध का नेटवर्क अलग किया जा रहा है।`;
    }
    if (text.includes("parsed legal sections")) {
      return `जिया एआई ने कानूनी धाराओं का सफलतापूर्वक विश्लेषण किया। कानूनी विवरण नीचे प्रदर्शित है।`;
    }
    if (text.includes("parsed search keyword")) {
      const term = text.match(/"([^"]+)"/)?.[1] || '';
      const count = text.match(/Found \*\*(\d+)\*\*/)?.[1] || '0';
      return `जिया ने खोज शब्द का विश्लेषण किया: **"${term}"**। **${count}** मिलान वाले मामले मिले। डैशबोर्ड मानचित्र और चार्ट पर फ़िल्टर लागू किए जा रहे हैं।`;
    }
    if (text.includes("resetting all active")) {
      return `जिया सभी सक्रिय खोज फ़िल्टर को रीसेट कर रही है। संपूर्ण मामला रिकॉर्ड प्रदर्शित किया जा रहा है।`;
    }
    if (text.includes("Zia received")) {
      return `जिया को संदेश मिला: "${text.match(/"([^"]+)"/)?.[1] || ''}".\n\n**सुझाव**: निम्न टाइप करें:\n* *"Show criminal network for Karthik Raja"* (संदिग्ध नेटवर्क देखने के लिए)\n* *"Explain the charges for the case 10001"* (धाराओं और दंड का विवरण देखने के लिए)`;
    }
  }
  
  return text;
}

// 4. Conversational AI Chat Endpoint (Catalyst Zia simulation)
app.post('/api/ai-chat', (req, res) => {
  const { query, lang } = req.body;
  if (!query) {
    return res.status(400).json({ error: "Missing query parameter." });
  }

  // Pre-process and correct typos for robust NLP matching
  let normalized = query.toLowerCase().trim();
  normalized = normalized.replace(/\bphising\b/g, "phishing");
  normalized = normalized.replace(/\btheif\b/g, "theft");
  normalized = normalized.replace(/\bburglar\b/g, "burglary");
  normalized = normalized.replace(/\bmurderer\b/g, "murder");

  // Helper function to save chat history and send response
  const sendResponse = (respData) => {
    chats.push({
      id: chats.length + 1,
      query: query, // Original user query
      response: respData.message,
      details: respData.details,
      action: respData.action,
      tab: respData.tab,
      targetNode: respData.targetNode,
      searchQuery: respData.searchQuery,
      visualNodes: respData.visualNodes,
      timeline: respData.timeline,
      investigativeLeads: respData.investigativeLeads,
      timestamp: new Date().toISOString()
    });
    return res.json(respData);
  };

  // 1. Check for Suspect/Accused name matches in the query to switch to Link Analysis Graph
  const suspectsList = ["Karthik Raja", "Suresh Hegde", "Mohan Das", "Rakesh Shetty"];
  const matchedSuspectName = suspectsList.find(name => normalized.includes(name.toLowerCase()));

  if (matchedSuspectName && (
    normalized.includes("network") || 
    normalized.includes("link") || 
    normalized.includes("show") || 
    normalized.includes("map") || 
    normalized.includes("who is") ||
    normalized.includes("syndicate") ||
    normalized.includes("associate")
  )) {
    const rawMsg = `Switching to the **Link Analysis Graph** and isolating the network for suspect **"${matchedSuspectName}"**.`;
    
    // Add default motive flowchart and leads for that suspect
    const isKarthik = matchedSuspectName.toLowerCase().includes("karthik");
    const visualNodes = isKarthik ? [
      { id: "A1", label: "Karthik Raja (Accused)", type: "accused", x: 100, y: 150 },
      { id: "Motive", label: "Financial Gain / Extortion", type: "motive", x: 250, y: 50 },
      { id: "Impact", label: "Multi-case Syndicate activity", type: "impact", x: 400, y: 150 },
      { id: "V1", label: "Nitin Murthy (Victim)", type: "victim", x: 550, y: 150 }
    ] : [
      { id: "A1", label: `${matchedSuspectName} (Accused)`, type: "accused", x: 100, y: 150 },
      { id: "Motive", label: "Habitual Theft / Offence", type: "motive", x: 250, y: 50 },
      { id: "Impact", label: "Property / Physical Damage", type: "impact", x: 400, y: 150 }
    ];

    const timeline = [
      { time: "Syndicate Active", event: "Multiple cases registered across districts", type: "start" },
      { time: "Recent Registration", event: "Suspect identified via CCTV and forensics", type: "end" }
    ];

    const investigativeLeads = [
      {
        id: "L1",
        title: "Syndicate Mapping",
        description: `Center the graph view on ${matchedSuspectName} to observe all links.`,
        priority: "HIGH",
        type: "venn",
        vennTitle: `${matchedSuspectName} Connections`,
        vennOverlaps: [matchedSuspectName, "Getaway Vehicle", "Bengaluru Proximity"],
        suspectNode: matchedSuspectName
      }
    ];

    return sendResponse({
      action: "SWITCH_TAB",
      tab: "network",
      targetNode: matchedSuspectName,
      message: translateZiaResponse(rawMsg, lang),
      visualNodes,
      timeline,
      investigativeLeads
    });
  }

  // 2. Check for Case ID / Case Number matches in the query to explain charges & generate visual blueprint
  const caseNumberMatch = normalized.match(/\b(1000\d)\b/) || normalized.match(/\b(101\d{15})\b/) || normalized.match(/\b(\d{5,})\b/);
  const caseNoMatch = normalized.match(/\b(cr\/\d{3,4}\/\d{4})\b/) || normalized.match(/\b(cr\/\d+)\b/);

  let matchedCase = null;
  if (caseNumberMatch) {
    const id = caseNumberMatch[1];
    matchedCase = cases.find(c => c.CaseMasterID.toString() === id || c.CrimeNo.includes(id));
  } else if (caseNoMatch) {
    const no = caseNoMatch[1];
    matchedCase = cases.find(c => c.CaseNo.toLowerCase().includes(no.toLowerCase()));
  } else {
    // Check if there is any number at all
    const anyNumberMatch = normalized.match(/\b(\d+)\b/);
    if (anyNumberMatch) {
      const num = anyNumberMatch[1];
      matchedCase = cases.find(c => c.CaseMasterID.toString().includes(num) || c.CaseNo.toLowerCase().includes(num));
    }
  }

  if (matchedCase) {
    const associatedSects = actAssociations.filter(a => a.CaseMasterID === matchedCase.CaseMasterID);
    let detailsString = `### ⚖️ Legal Charge Explanations for **${matchedCase.CaseNo}**\n\n`;

    if (associatedSects.length === 0) {
      detailsString += `*No legal codes or sections registered in ActSectionAssociation for this case yet. Use the Datastore Console to link charges.*`;
    } else {
      associatedSects.forEach((assoc, index) => {
        const matchSec = mockData.sections.find(s => s.SectionCode === assoc.SectionID);
        if (matchSec) {
          const translation = getLegalBreakdown(matchSec.SectionCode);
          detailsString += `#### ${index + 1}. ${matchSec.SectionDescription}\n`;
          detailsString += `* **Legal Definition**: ${translation.definition}\n`;
          detailsString += `* **Prescribed Penalty**: ${translation.penalty}\n`;
          detailsString += `* **Bail Category**: ${translation.bail}\n\n`;
        }
      });
    }

    const rawMsg = `Zia parsed legal sections. Plotted legal breakdown details below.`;

    // Visual Timelines and Motive Flowcharts based on case ID
    let visualNodes = [];
    let timeline = [];
    let investigativeLeads = [];

    if (matchedCase.CaseMasterID === 10001 || matchedCase.BriefFacts.toLowerCase().includes("murder") || matchedCase.BriefFacts.toLowerCase().includes("killed")) {
      visualNodes = [
        { id: "A1", label: "Karthik Raja (Accused)", type: "accused", x: 100, y: 150 },
        { id: "Motive", label: "Financial Dispute (Motive)", type: "motive", x: 250, y: 50 },
        { id: "Weapon", label: "Heavy Iron Rod (Weapon)", type: "weapon", x: 250, y: 250 },
        { id: "Impact", label: "Severe Head Trauma", type: "impact", x: 400, y: 150 },
        { id: "V1", label: "Nitin Murthy (Victim)", type: "victim", x: 550, y: 150 },
        { id: "Escape", label: "White Hatchback (Escape Route)", type: "vehicle", x: 100, y: 270 }
      ];

      timeline = [
        { time: "March 11, 23:30", event: "Incident Occurrence", type: "start" },
        { time: "March 12, 00:15", event: "A1 attacks victim with iron rod", type: "mid", gap: "45 min gap" },
        { time: "March 12, 01:30", event: "A1 flees scene in white hatchback", type: "mid", gap: "1h 15m gap" },
        { time: "March 12, 06:00", event: "FIR registered at Koramangala PS", type: "end", gap: "4.5h delay" }
      ];

      investigativeLeads = [
        {
          id: "L1",
          title: "Karthik Raja Syndicate Overlaps",
          description: "Suspect overlaps with Case 10002 (Burglary) and Case 10003 (Chain Snatching). Common denominators: suspect identity, getaway vehicle.",
          priority: "HIGH",
          type: "venn",
          vennTitle: "Karthik Raja Syndicate",
          vennOverlaps: ["Karthik Raja (A1)", "White Hatchback", "Koramangala Proximity"],
          suspectNode: "Karthik Raja"
        },
        {
          id: "L2",
          title: "CCTV Getaway Vehicle Track",
          description: "Check traffic cameras near Koramangala 4th block on March 11 night for white hatchback license plates.",
          priority: "HIGH",
          type: "next_step",
          latitude: 12.9352,
          longitude: 77.6244
        },
        {
          id: "L3",
          title: "Forensic Fingerprint Sweep",
          description: "Verify fingerprint matches on the retrieved iron rod weapon against state criminal database.",
          priority: "MEDIUM",
          type: "next_step"
        }
      ];
    } else if (matchedCase.CaseMasterID === 10004 || matchedCase.BriefFacts.toLowerCase().includes("phish") || matchedCase.BriefFacts.toLowerCase().includes("apk")) {
      visualNodes = [
        { id: "A1", label: "EB Impersonator (Accused)", type: "accused", x: 100, y: 150 },
        { id: "Motive", label: "Electricity Bill Threat (Motive)", type: "motive", x: 250, y: 50 },
        { id: "Weapon", label: "Remote Access APK (Method)", type: "weapon", x: 250, y: 250 },
        { id: "Impact", label: "INR 4,50,000 Transferred", type: "impact", x: 400, y: 150 },
        { id: "V1", label: "Praveen Kumar (Victim)", type: "victim", x: 550, y: 150 },
        { id: "Escape", label: "Raja Enterprises Account (Beneficiary)", type: "vehicle", x: 400, y: 270 }
      ];

      timeline = [
        { time: "May 19, 10:00", event: "Impersonator Call Received", type: "start" },
        { time: "May 19, 11:30", event: "Complainant downloads remote APK link", type: "mid", gap: "1.5h gap" },
        { time: "May 19, 12:00", event: "INR 4,50,000 debited from bank account", type: "mid", gap: "30 min gap" },
        { time: "May 20, 11:00", event: "FIR registered at CEN Cyber PS", type: "end", gap: "23h delay" }
      ];

      investigativeLeads = [
        {
          id: "L1",
          title: "APK Phishing Syndicate Overlaps",
          description: "Syndicate matches Case 10008 and 10009. Common denominator: Raja Enterprises dummy account.",
          priority: "HIGH",
          type: "venn",
          vennTitle: "Cyber Syndicate Venn",
          vennOverlaps: ["Raja Enterprises Account", "Electricity Disconnection Threat", "Remote APK"],
          suspectNode: "Karthik Raja"
        },
        {
          id: "L2",
          title: "Freeze Beneficiary Account",
          description: "Freeze beneficiary account Raja Enterprises at bank branch in Whitefield.",
          priority: "HIGH",
          type: "next_step",
          latitude: 12.9562,
          longitude: 77.7011
        },
        {
          id: "L3",
          title: "APK Server IP Trace",
          description: "Trace server hosting locations for the remote control APK.",
          priority: "MEDIUM",
          type: "next_step",
          latitude: 12.8500,
          longitude: 77.6600
        }
      ];
    } else {
      // Default case blueprint
      visualNodes = [
        { id: "A1", label: "Suspect / Accused", type: "accused", x: 100, y: 150 },
        { id: "Motive", label: "Motive of Crime", type: "motive", x: 250, y: 50 },
        { id: "Weapon", label: "Crime Methodology", type: "weapon", x: 250, y: 250 },
        { id: "Impact", label: "Direct Impact", type: "impact", x: 400, y: 150 },
        { id: "V1", label: "Victim Details", type: "victim", x: 550, y: 150 }
      ];

      timeline = [
        { time: matchedCase.IncidentFromDate.split('T')[0], event: "Incident committed", type: "start" },
        { time: matchedCase.CrimeRegisteredDate, event: "FIR registered at Police Station", type: "end" }
      ];

      investigativeLeads = [
        {
          id: "L1",
          title: "Proximity Signature Match",
          description: "Scan local cases with identical modus operandi.",
          priority: "MEDIUM",
          type: "venn",
          vennTitle: "Regional MO Proximity",
          vennOverlaps: ["Police Station Proximity", "Offence Group Signature"],
          suspectNode: "Suresh Hegde"
        },
        {
          id: "L2",
          title: "Locate Offence Scene",
          description: "Check visual evidence near the registered coordinates.",
          priority: "MEDIUM",
          type: "next_step",
          latitude: matchedCase.latitude,
          longitude: matchedCase.longitude
        }
      ];
    }

    return sendResponse({
      action: "EXPLAIN_CHARGES",
      details: detailsString,
      message: translateZiaResponse(rawMsg, lang),
      visualNodes,
      timeline,
      investigativeLeads,
      caseNo: matchedCase.CaseNo
    });
  }

  // 3. Check for Reset / Clear filtering commands
  if (normalized.includes("clear filter") || normalized.includes("show all cases") || normalized.includes("reset filter") || normalized.includes("show all")) {
    return sendResponse({
      action: "FILTER_CASES",
      searchQuery: null,
      message: translateZiaResponse("Zia NLP resetting all active search filters. Displaying complete case records.", lang)
    });
  }

  // 4. Check for Search/Filter keywords (e.g. "phishing attacks", "theft", "burglary", etc.)
  const filterKeywords = [
    "phishing", "cyber", "apk", "identity theft", "impersonation",
    "theft", "burglary", "house breaking", "hbt", "chain snatching", "snatch", "stolen", "robbery",
    "murder", "assault", "grievous hurt", "killed", "death"
  ];

  const matchedKeyword = filterKeywords.find(k => normalized.includes(k));

  if (matchedKeyword || normalized.includes("search for") || normalized.includes("filter by") || normalized.includes("find")) {
    let filterTerm = matchedKeyword;
    if (!filterTerm) {
      const match = normalized.match(/(?:search for|filter by|find)\s+["']?([^"'\s]+)/);
      if (match) {
        filterTerm = match[1];
      }
    }

    if (filterTerm) {
      const matchedCases = cases.filter(c => {
        const subhead = mockData.crimeSubHeads.find(sh => sh.CrimeSubHeadID === c.CrimeMinorHeadID);
        const crimeHeadName = subhead ? subhead.CrimeHeadName : "";
        return (c.BriefFacts && c.BriefFacts.toLowerCase().includes(filterTerm)) ||
               (crimeHeadName && crimeHeadName.toLowerCase().includes(filterTerm));
      });
      const count = matchedCases.length;
      const rawMsg = `Zia NLP parsed search keyword: "${filterTerm}". Found **${count}** matching case records. Applying filters to the Dashboard Map and Charts.`;

      // Set up visual timeline and nodes for search term
      const isCyber = filterTerm.includes("phish") || filterTerm.includes("cyber") || filterTerm.includes("apk");
      const isHeinous = filterTerm.includes("murder") || filterTerm.includes("kill") || filterTerm.includes("assault") || filterTerm.includes("hurt");

      const visualNodes = isCyber ? [
        { id: "A1", label: "Impersonator / Cyber Criminal", type: "accused", x: 100, y: 150 },
        { id: "Motive", label: "Financial Gain / Fraud", type: "motive", x: 250, y: 50 },
        { id: "Weapon", label: "Phishing Link / Remote APK", type: "weapon", x: 250, y: 250 },
        { id: "Impact", label: "Bank Account Transfer", type: "impact", x: 400, y: 150 },
        { id: "V1", label: "Complainant Victim", type: "victim", x: 550, y: 150 }
      ] : isHeinous ? [
        { id: "A1", label: "Accused / Assailant", type: "accused", x: 100, y: 150 },
        { id: "Motive", label: "Personal Dispute / Rivalry", type: "motive", x: 250, y: 50 },
        { id: "Weapon", label: "Lethal Weapon / Assault tool", type: "weapon", x: 250, y: 250 },
        { id: "Impact", label: "Severe Physical Injury / Death", type: "impact", x: 400, y: 150 },
        { id: "V1", label: "Victim Details", type: "victim", x: 550, y: 150 }
      ] : [
        { id: "A1", label: "Thief / Intruder", type: "accused", x: 100, y: 150 },
        { id: "Motive", label: "Property Steal", type: "motive", x: 250, y: 50 },
        { id: "Weapon", label: "Lock-breaking tools / crowbar", type: "weapon", x: 250, y: 250 },
        { id: "Impact", label: "Valuables stolen", type: "impact", x: 400, y: 150 },
        { id: "V1", label: "House Owner", type: "victim", x: 550, y: 150 }
      ];

      const timeline = [
        { time: "Incident Occurred", event: `Offence (${filterTerm}) committed`, type: "start" },
        { time: "FIR Registration", event: "FIR registered under legal charges", type: "end" }
      ];

      const investigativeLeads = [
        {
          id: "L1",
          title: `${filterTerm} Signature Matching`,
          description: `Venn overlap matching this ${filterTerm} case with unresolved reports.`,
          priority: "HIGH",
          type: "venn",
          vennTitle: `${filterTerm} Analysis`,
          vennOverlaps: [`${filterTerm} MO Signature`, "District Proximity", "Repeat suspect match"],
          suspectNode: isCyber ? "Karthik Raja" : isHeinous ? "Mohan Das" : "Suresh Hegde"
        },
        {
          id: "L2",
          title: "Center of Gravity Scan",
          description: "Map coordinates centered on high-risk hot-spots.",
          priority: "HIGH",
          type: "next_step",
          latitude: isCyber ? 12.9562 : isHeinous ? 13.0350 : 12.9100,
          longitude: isCyber ? 77.7011 : isHeinous ? 77.5900 : 77.6400
        }
      ];

      return sendResponse({
        action: "FILTER_CASES",
        searchQuery: filterTerm,
        message: translateZiaResponse(rawMsg, lang),
        visualNodes,
        timeline,
        investigativeLeads
      });
    }
  }

  const rawFallback = `Zia received: "${query}".\n\n**Tip**: Try typing:\n* *"Show criminal network for Karthik Raja"* (Switches tabs and isolates linkages)\n* *"Explain the charges for the case 10001"* (Auto-loads legal penalties, bail terms and explanations)`;
  return sendResponse({
    action: "MESSAGE",
    message: translateZiaResponse(rawFallback, lang)
  });
});

// 4a. Get Chat History
app.get('/api/ai-chat/history', (req, res) => {
  res.json({ history: chats });
});

// 4a-2. Delete Chat History Item
app.delete('/api/ai-chat/history/:id', (req, res) => {
  const { id } = req.params;
  chats = chats.filter(c => c.id !== parseInt(id));
  res.json({ success: true });
});

// 4b. Deep-Link Unified Search Aggregator (Multi-Table ZCQL representation)
app.get('/api/unified-search', (req, res) => {
  const { q } = req.query;
  if (!q) {
    return res.status(400).json({ error: "Missing search term 'q'" });
  }

  const queryTerm = q.toLowerCase().trim();

  // Search across cases, accused, victims, complainants, and MO facts
  const matchedCases = cases.filter(c => {
    if (c.CaseMasterID.toString().includes(queryTerm) || 
        c.CaseNo.toLowerCase().includes(queryTerm) ||
        c.CrimeNo.includes(queryTerm) ||
        c.BriefFacts.toLowerCase().includes(queryTerm)) {
      return true;
    }
    
    const hasAccused = accused.some(a => a.CaseMasterID === c.CaseMasterID && a.AccusedName.toLowerCase().includes(queryTerm));
    const hasVictim = victims.some(v => v.CaseMasterID === c.CaseMasterID && v.VictimName.toLowerCase().includes(queryTerm));
    const hasComplainant = complainants.some(co => co.CaseMasterID === c.CaseMasterID && co.ComplainantName.toLowerCase().includes(queryTerm));
    
    return hasAccused || hasVictim || hasComplainant;
  });

  const hydrated = matchedCases.map(c => {
    const matchedAccused = accused.filter(a => a.CaseMasterID === c.CaseMasterID).map(a => ({
      name: a.AccusedName,
      age: a.AgeYear,
      gender: a.GenderID
    }));
    
    const matchedVictims = victims.filter(v => v.CaseMasterID === c.CaseMasterID).map(v => ({
      name: v.VictimName,
      age: v.AgeYear,
      gender: v.GenderID
    }));

    const matchedComplainants = complainants.filter(co => co.CaseMasterID === c.CaseMasterID).map(co => ({
      name: co.ComplainantName,
      age: co.AgeYear
    }));

    const station = mockData.units.find(u => u.UnitID === c.PoliceStationID);
    const subhead = mockData.crimeSubHeads.find(sh => sh.CrimeSubHeadID === c.CrimeMinorHeadID);
    
    const sectionsLinked = actAssociations.filter(a => a.CaseMasterID === c.CaseMasterID).map(assoc => {
      const sectInfo = mockData.sections.find(s => s.SectionCode === assoc.SectionID);
      return sectInfo ? sectInfo.SectionDescription : assoc.SectionID;
    });

    // Evidence image attachment mapping (Zia simulation)
    const isCyber = c.CrimeMinorHeadID === 1201 || c.CrimeMinorHeadID === 1202 || c.BriefFacts.toLowerCase().includes("phish") || c.BriefFacts.toLowerCase().includes("apk");
    const evidenceImage = isCyber ? "/images/phishing_flow_diagram.png" : "/images/crime_scene_diagram.png";

    return {
      caseId: c.CaseMasterID,
      caseNo: c.CaseNo,
      crimeNo: c.CrimeNo,
      registeredDate: c.CrimeRegisteredDate,
      briefFacts: c.BriefFacts,
      latitude: c.latitude,
      longitude: c.longitude,
      stationName: station ? station.UnitName : "Unknown Unit",
      categoryName: subhead ? subhead.CrimeHeadName : "General",
      accused: matchedAccused,
      victims: matchedVictims,
      complainants: matchedComplainants,
      sections: sectionsLinked,
      evidenceImage
    };
  });

  res.json({
    count: hydrated.length,
    results: hydrated
  });
});

// Helper for charge definitions
function getLegalBreakdown(sectionCode) {
  const dictionary = {
    "IPC_302": {
      definition: "Punishes committing murder by intentionally or knowingly causing the death of a human being.",
      penalty: "Death sentence or Imprisonment for Life, and liability to fine.",
      bail: "Strictly Non-Bailable. Requires special High Court/Sessions Court petition."
    },
    "IPC_307": {
      definition: "Attempt to Murder. Committing an act with the intent or knowledge that it could cause death.",
      penalty: "Imprisonment of either description for a term which may extend to 10 years, and fine.",
      bail: "Non-Bailable."
    },
    "IPC_326": {
      definition: "Voluntarily causing grievous hurt using dangerous weapons, instruments, fire, or chemicals.",
      penalty: "Life imprisonment, or imprisonment up to 10 years, and fine.",
      bail: "Non-Bailable."
    },
    "IPC_379": {
      definition: "Punishment for simple theft (dishonest removal of movable property from anyone's possession without consent).",
      penalty: "Imprisonment up to 3 years, or fine, or both.",
      bail: "Bailable (under standard police station bail bonds)."
    },
    "IPC_380": {
      definition: "Theft inside a building, tent, or vessel used as a human dwelling or for custody of property.",
      penalty: "Imprisonment up to 7 years, and fine.",
      bail: "Non-Bailable."
    },
    "IPC_420": {
      definition: "Cheating and dishonestly inducing the victim to transfer money or property.",
      penalty: "Imprisonment up to 7 years, and fine.",
      bail: "Non-Bailable."
    },
    "BNS_103": {
      definition: "Murder (replaces IPC 302 under Bharatiya Nyaya Sanhita). Intentional homicide.",
      penalty: "Death penalty or imprisonment for life, and liability to fine.",
      bail: "Non-Bailable."
    },
    "BNS_303": {
      definition: "Theft (replaces IPC 378/379 under BNS).",
      penalty: "Imprisonment up to 3 years, or fine, or community service.",
      bail: "Bailable (for simple offences)."
    },
    "BNS_318": {
      definition: "Cheating (replaces IPC 420 under BNS).",
      penalty: "Imprisonment up to 7 years, and fine.",
      bail: "Non-Bailable."
    },
    "IT_66C": {
      definition: "Identity theft (fraudulent use of electronic signatures, passwords, or biometrics).",
      penalty: "Imprisonment up to 3 years, and fine up to 1 Lakh.",
      bail: "Bailable."
    },
    "IT_66D": {
      definition: "Cheating by personation using a computer resource (phishing scams, fake profiles).",
      penalty: "Imprisonment up to 3 years, and fine up to 1 Lakh.",
      bail: "Bailable."
    }
  };
  return dictionary[sectionCode] || {
    definition: "Standard penal section.",
    penalty: "Imprisonment or fine as ordered by court.",
    bail: "Subject to magistrate discretion."
  };
}

// 5. ZCQL Console Query execution simulation
app.post('/api/zcql-query', (req, res) => {
  const { query } = req.body;
  if (!query) {
    return res.status(400).json({ error: "Missing query string." });
  }

  let sql = query.toLowerCase().trim();

  // Fix/rewrite query join fields if they use CaseNo/CaseNo to CaseMasterID/CaseMasterID
  if (sql.includes("join") && (sql.includes(".caseno") || sql.includes(" case_no "))) {
    // Rewrite to use CaseMasterID to ensure integer relational alignment
    sql = sql.replace(/\b[\w\.]*caseno\s*=\s*[\w\.]*caseno\b/gi, "CaseMaster.CaseMasterID = Accused.CaseMasterID");
    sql = sql.replace(/\b[\w\.]*case_no\s*=\s*[\w\.]*case_no\b/gi, "CaseMaster.CaseMasterID = Accused.CaseMasterID");
  }

  // Perform simulated join execution
  if (sql.includes("join")) {
    const tables = [];
    if (sql.includes("casemaster")) tables.push("CaseMaster");
    if (sql.includes("accused")) tables.push("Accused");
    if (sql.includes("victim")) tables.push("Victim");
    if (sql.includes("complainantdetails")) tables.push("ComplainantDetails");
    if (sql.includes("actsectionassociation")) tables.push("ActSectionAssociation");

    if (tables.length >= 2) {
      const primaryTable = tables[0];
      const secondaryTable = tables[1];
      
      let primaryData = primaryTable === "CaseMaster" ? cases : (primaryTable === "Accused" ? accused : (primaryTable === "Victim" ? victims : complainants));
      let secondaryData = secondaryTable === "CaseMaster" ? cases : (secondaryTable === "Accused" ? accused : (secondaryTable === "Victim" ? victims : complainants));
      
      if (primaryTable === "ActSectionAssociation") primaryData = actAssociations;
      if (secondaryTable === "ActSectionAssociation") secondaryData = actAssociations;

      const joinedRows = [];
      primaryData.forEach(p => {
        secondaryData.forEach(s => {
          // Relational join explicitly matches integer primary key CaseMasterID to avoid empty arrays
          if (p.CaseMasterID && s.CaseMasterID && parseInt(p.CaseMasterID) === parseInt(s.CaseMasterID)) {
            joinedRows.push({ ...p, ...s });
          }
        });
      });

      const columns = joinedRows.length > 0 ? Object.keys(joinedRows[0]) : ["CaseMasterID"];
      return res.json({ columns, rows: joinedRows });
    }
  }

  // Direct mock data tables mapper
  if (sql.includes("from casemaster")) {
    return res.json({ columns: Object.keys(cases[0] || {}), rows: cases });
  }
  if (sql.includes("from accused")) {
    return res.json({ columns: Object.keys(accused[0] || {}), rows: accused });
  }
  if (sql.includes("from victim")) {
    return res.json({ columns: Object.keys(victims[0] || {}), rows: victims });
  }
  if (sql.includes("from complainantdetails")) {
    return res.json({ columns: Object.keys(complainants[0] || {}), rows: complainants });
  }
  if (sql.includes("from actsectionassociation")) {
    return res.json({ columns: Object.keys(actAssociations[0] || {}), rows: actAssociations });
  }
  if (sql.includes("from act")) {
    return res.json({ columns: Object.keys(mockData.acts[0] || {}), rows: mockData.acts });
  }
  if (sql.includes("from section")) {
    return res.json({ columns: Object.keys(mockData.sections[0] || {}), rows: mockData.sections });
  }
  
  // Custom queries return mock empty schemas
  return res.json({
    columns: ["ROWID", "Status"],
    rows: [{ ROWID: "1", Status: "Query Executed Successfully - 0 matching rows." }]
  });
});

// 6. AI Anomaly and Demographic Risk endpoint
app.post('/api/ai-analytics', (req, res) => {
  const { caseId, briefFacts } = req.body;

  if (caseId) {
    const c = cases.find(item => item.CaseMasterID == caseId);
    if (!c) {
      return res.status(404).json({ error: "Case not found" });
    }

    const sectionsAssoc = actAssociations.filter(a => a.CaseMasterID == caseId);
    const subhead = mockData.crimeSubHeads.find(sh => sh.CrimeSubHeadID === c.CrimeMinorHeadID);
    
    let isAnomalous = false;
    let anomalyDetails = "Normal configuration - legal sections align with crime head classification.";
    
    if (sectionsAssoc.length > 0 && subhead) {
      const sectionCodes = sectionsAssoc.map(s => s.SectionID);
      
      if (subhead.CrimeHeadName === "Murder" && !sectionCodes.includes("IPC_302") && !sectionCodes.includes("BNS_103")) {
        isAnomalous = true;
        anomalyDetails = "Mismatch Alert: This case is classified under Murder, but lacks the appropriate homicide section (IPC 302 / BNS 103). Review required.";
      }
      if (subhead.CrimeHeadID === 12 && !sectionCodes.some(sc => sc.startsWith("IT_"))) {
        isAnomalous = true;
        anomalyDetails = "Mismatch Alert: Classified as Cyber Crime, but lacks relevant IT Act sections (e.g., Section 66C/66D).";
      }
    }

    const complainant = complainants.find(co => co.CaseMasterID == caseId);
    let riskScore = 45;
    let riskFactors = [];

    if (complainant) {
      if (complainant.AgeYear > 60) {
        riskScore += 15;
        riskFactors.push("Senior Citizen vulnerability index high.");
      } else if (complainant.AgeYear < 25) {
        riskScore += 5;
        riskFactors.push("Youth classification index.");
      }

      const occ = mockData.occupationMaster.find(o => o.OccupationID === complainant.OccupationID);
      if (occ) {
        if (occ.OccupationName === "Unemployed") {
          riskScore += 20;
          riskFactors.push("Economic distress profile matched.");
        } else if (occ.OccupationName === "IT Professional") {
          riskScore += 10;
          riskFactors.push("High cyber target correlation.");
        }
      }
    }

    if (c.latitude > 12.93 && c.latitude < 12.98 && c.longitude > 77.60 && c.longitude < 77.66) {
      riskScore += 15;
      riskFactors.push("High density hotspot location (Zone 1 correlation).");
    }

    res.json({
      caseId: c.CaseMasterID,
      anomaly: {
        isAnomalous,
        details: anomalyDetails
      },
      demographicRisk: {
        score: Math.min(riskScore, 95),
        riskLevel: riskScore > 75 ? "CRITICAL" : (riskScore > 50 ? "MEDIUM" : "LOW"),
        factors: riskFactors
      }
    });
  } else if (briefFacts) {
    const text = briefFacts.toLowerCase();
    const suggestedSections = [];
    let translatedExplanations = [];

    if (text.includes("murder") || text.includes("killed") || text.includes("death")) {
      suggestedSections.push("IPC_302", "BNS_103");
    }
    if (text.includes("theft") || text.includes("stolen") || text.includes("stole")) {
      suggestedSections.push("IPC_379", "IPC_380", "BNS_303");
    }
    if (text.includes("cheated") || text.includes("fraud") || text.includes("bank account")) {
      suggestedSections.push("IPC_420", "BNS_318");
    }
    if (text.includes("phishing") || text.includes("apk") || text.includes("cyber")) {
      suggestedSections.push("IT_66C", "IT_66D");
    }
    if (text.includes("assault") || text.includes("beaten") || text.includes("iron rod")) {
      suggestedSections.push("IPC_326");
    }

    suggestedSections.forEach(secCode => {
      const match = mockData.sections.find(s => s.SectionCode === secCode);
      if (match) {
        translatedExplanations.push({
          code: match.SectionCode,
          description: match.SectionDescription,
          simpleExplanation: getSimpleExplanation(match.SectionCode)
        });
      }
    });

    const scoredCases = cases.map(c => {
      const caseWords = new Set(c.BriefFacts.toLowerCase().split(/\W+/));
      const inputWords = text.split(/\W+/);
      let matchCount = 0;

      inputWords.forEach(w => {
        if (w.length > 3 && caseWords.has(w)) {
          matchCount++;
        }
      });

      return {
        ...c,
        matchCount,
        subhead: mockData.crimeSubHeads.find(sh => sh.CrimeSubHeadID === c.CrimeMinorHeadID)?.CrimeHeadName || "General"
      };
    });

    const similarCases = scoredCases
      .filter(c => c.matchCount > 0)
      .sort((a, b) => b.matchCount - a.matchCount)
      .slice(0, 3)
      .map(c => ({
        CaseMasterID: c.CaseMasterID,
        CrimeNo: c.CrimeNo,
        CaseNo: c.CaseNo,
        CrimeRegisteredDate: c.CrimeRegisteredDate,
        BriefFacts: c.BriefFacts,
        CrimeGroupName: c.subhead,
        similarityScore: Math.min(Math.round((c.matchCount / 10) * 100), 98)
      }));

    res.json({
      analysis: {
        detectedKeywords: Array.from(new Set(text.match(/(murder|kill|stole|theft|rob|cheat|fraud|phish|apk|assault|iron rod|beaten)/gi) || [])),
        suggestedSections: translatedExplanations,
        similarHistoricalCases: similarCases
      }
    });
  } else {
    res.status(400).json({ error: "Missing parameters." });
  }
});

function getSimpleExplanation(sectionCode) {
  const dictionary = {
    "IPC_302": "Applies to Murder charges, carrying life imprisonment or death penalty.",
    "IPC_307": "Charge for Attempt to Murder. Applicable when victim survives.",
    "IPC_326": "Voluntarily causing grievous hurt using dangerous weapons (iron rods, knives, acids).",
    "IPC_379": "Simple theft, such as snatching a bag or stealing a bike.",
    "IPC_380": "Theft inside a residential dwelling or secure building.",
    "IPC_392": "Robbery, which is theft accompanied by physical force or intimidation.",
    "IPC_420": "Cheating and dishonestly inducing the victim to deliver property (digital transfers, money).",
    "BNS_103": "New BNS replacement for IPC 302 codifying Murder.",
    "BNS_303": "New BNS replacement for IPC 378/379 outlining Theft.",
    "BNS_318": "New BNS replacement for IPC 420 outlining Cheating/Fraud.",
    "IT_66C": "Identity theft (using someone else's electronic codes, passwords, or biometrics).",
    "IT_66D": "Cheating by personation using a computer resource (phishing links, fake client calls)."
  };
  return dictionary[sectionCode] || "Standard legal section.";
}

// 7. Case registration & Seeder
app.post('/api/cases', (req, res) => {
  const newCase = req.body;
  if (!newCase.CrimeNo || !newCase.BriefFacts || !newCase.latitude || !newCase.longitude) {
    return res.status(400).json({ error: "Missing required fields." });
  }

  const generatedId = cases.length > 0 ? Math.max(...cases.map(c => c.CaseMasterID)) + 1 : 10001;
  const item = {
    CaseMasterID: generatedId,
    CrimeNo: newCase.CrimeNo,
    CaseNo: newCase.CaseNo || `CR/${generatedId - 9000}/2024`,
    CrimeRegisteredDate: newCase.CrimeRegisteredDate || new Date().toISOString().split('T')[0],
    PolicePersonID: parseInt(newCase.PolicePersonID) || 201,
    PoliceStationID: parseInt(newCase.PoliceStationID) || 1001,
    CaseCategoryID: parseInt(newCase.CaseCategoryID) || 1,
    GravityOffenceID: parseInt(newCase.GravityOffenceID) || 2,
    CrimeMajorHeadID: parseInt(newCase.CrimeMajorHeadID) || 10,
    CrimeMinorHeadID: parseInt(newCase.CrimeMinorHeadID) || 1001,
    CaseStatusID: parseInt(newCase.CaseStatusID) || 1,
    CourtID: parseInt(newCase.CourtID) || 501,
    IncidentFromDate: newCase.IncidentFromDate || new Date().toISOString(),
    IncidentToDate: newCase.IncidentToDate || new Date().toISOString(),
    InfoReceivedPSDate: new Date().toISOString(),
    latitude: parseFloat(newCase.latitude),
    longitude: parseFloat(newCase.longitude),
    BriefFacts: newCase.BriefFacts
  };

  cases.push(item);

  if (newCase.accusedName) {
    accused.push({
      AccusedMasterID: accused.length > 0 ? Math.max(...accused.map(a => a.AccusedMasterID)) + 1 : 50001,
      CaseMasterID: generatedId,
      AccusedName: newCase.accusedName,
      AgeYear: parseInt(newCase.accusedAge) || 30,
      GenderID: parseInt(newCase.accusedGender) || 1,
      PersonID: "A1"
    });
  }

  if (newCase.victimName) {
    victims.push({
      VictimMasterID: victims.length > 0 ? Math.max(...victims.map(v => v.VictimMasterID)) + 1 : 40001,
      CaseMasterID: generatedId,
      VictimName: newCase.victimName,
      AgeYear: parseInt(newCase.victimAge) || 28,
      GenderID: parseInt(newCase.victimGender) || 1,
      VictimPolice: false
    });
  }

  if (newCase.complainantName) {
    complainants.push({
      ComplainantID: complainants.length > 0 ? Math.max(...complainants.map(c => c.ComplainantID)) + 1 : 30001,
      CaseMasterID: generatedId,
      ComplainantName: newCase.complainantName,
      AgeYear: parseInt(newCase.complainantAge) || 35,
      OccupationID: 2,
      ReligionID: 1,
      CasteID: 1,
      GenderID: 1
    });
  }

  if (newCase.sectionCode) {
    const sectInfo = mockData.sections.find(s => s.SectionCode === newCase.sectionCode);
    if (sectInfo) {
      actAssociations.push({
        CaseMasterID: generatedId,
        ActID: sectInfo.ActCode,
        SectionID: sectInfo.SectionCode,
        ActOrderID: 1,
        SectionOrderID: 1
      });
    }
  }

  res.status(201).json({
    message: "Case registered successfully",
    case: item
  });
});

module.exports = catalystApp;
