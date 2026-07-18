export type Language = 'en' | 'kn' | 'hi';

export interface Translations {
  title: string;
  subtitle: string;
  restricted: string;
  totalCases: string;
  underInvestigation: string;
  repeatOffenders: string;
  trends: string;
  gisTab: string;
  linkTab: string;
  aiTab: string;
  consoleTab: string;
  officerSegment: string;
  connected: string;
  filters: string;
  district: string;
  allUnits: string;
  timeSlice: string;
  morning: string;
  afternoon: string;
  evening: string;
  night: string;
  fromDate: string;
  toDate: string;
  hotspotsTitle: string;
  grave: string;
  nongrave: string;
  station: string;
  date: string;
  trendsTitle: string;
  emptyTrends: string;
  temporalTitle: string;
  caseFreq: string;
  linkageTitle: string;
  linkageSubtitle: string;
  inspectorTitle: string;
  emptyInspector: string;
  age: string;
  gender: string;
  repeatOffenderTitle: string;
  moLabel: string;
  associatedOffences: string;
  activeSections: string;
  detailsLabel: string;
  clearFilter: string;
  askZia: string;
  dialogueLog: string;
  anomaliesLabel: string;
  anomalyTitle: string;
  forecastingLabel: string;
  forecastingTitle: string;
  historical: string;
  predictedRisk: string;
  runQuery: string;
  zcqlTerminal: string;
  seederButton: string;
  commitButton: string;
  registerFIR: string;
  crimeNo: string;
  caseNo: string;
  unit: string;
  crimeCategory: string;
  coordinates: string;
  facts: string;
  associatedPersons: string;
  suspectName: string;
  victimName: string;
  complainantName: string;
  caseTableTitle: string;
  rowCount: string;
  crimeNumberLabel: string;
  registrationDateLabel: string;
  investigatingUnitLabel: string;
  crimeClassificationLabel: string;
  statusLabel: string;
  briefFactsLabel: string;
  predictiveAITab: string;
  evidenceGalleryTab: string;
}

export const i18n: Record<Language, Translations> = {
  en: {
    title: "KARNATAKA STATE POLICE",
    subtitle: "AI-Driven Crime Analytics & Link Visualization Platform",
    restricted: "KSP RESTRICTED",
    totalCases: "Total Cases",
    underInvestigation: "Under Inv.",
    repeatOffenders: "Repeats",
    trends: "Trends",
    gisTab: "GIS & Hotspot Map",
    linkTab: "Link Analysis Graph",
    aiTab: "AI Predictive Logic",
    consoleTab: "Datastore Console",
    officerSegment: "Catalyst Segment: L1_OFFICER_SEGMENT",
    connected: "API Gateway Connected",
    filters: "Spatiotemporal Filters",
    district: "Police Unit / District",
    allUnits: "All Karnataka Units",
    timeSlice: "Time Slice",
    morning: "Morning (06:00 - 12:00)",
    afternoon: "Afternoon (12:00 - 18:00)",
    evening: "Evening (18:00 - 24:00)",
    night: "Night (00:00 - 06:00)",
    fromDate: "From Date",
    toDate: "To Date",
    hotspotsTitle: "Geospatial Hotspots Heatmap",
    grave: "Grave Crime",
    nongrave: "Non-Grave",
    station: "Station",
    date: "Date",
    trendsTitle: "Emerging Trend Alerts",
    emptyTrends: "No anomalous crime head spikes recorded in rolling 60-day window.",
    temporalTitle: "Temporal Cycle (24h)",
    caseFreq: "Case Frequency",
    linkageTitle: "Criminological Link & Network Topology Analysis",
    linkageSubtitle: "Topological node relationship mapper parsing Accused (Red), Victims (Blue), Locations (Green), and Cases (Gold).",
    inspectorTitle: "Criminological Inspector",
    emptyInspector: "Click on any node in the graph to isolate their syndicate network, reveal MO links, and view history.",
    age: "Age",
    gender: "Gender ID",
    repeatOffenderTitle: "Repeat Offender Profile",
    moLabel: "Modus Operandi (MO)",
    associatedOffences: "Associated Offences",
    activeSections: "Active Sections Associated",
    detailsLabel: "Incident Brief Facts",
    clearFilter: "Clear Network Filter",
    askZia: "Ask Zia Command Console",
    dialogueLog: "Ask Zia to analyze, map, or link cases...",
    anomaliesLabel: "Demographic Legal Anomalies",
    anomalyTitle: "Routine Scan",
    forecastingLabel: "Predictive Spatiotemporal Forecast",
    forecastingTitle: "Upcoming Week",
    historical: "Hist. Average",
    predictedRisk: "Forecasted Risk",
    runQuery: "Run Query",
    zcqlTerminal: "Execute ZCQL (Zoho Catalyst Query Language)",
    seederButton: "Seed Crime Syndicate Data",
    commitButton: "Commit to Datastore",
    registerFIR: "Register New FIR Record",
    crimeNo: "Crime Number (CrimeNo)",
    caseNo: "FIR Case Number (CaseNo)",
    unit: "Investigating Unit",
    crimeCategory: "Crime Category",
    coordinates: "Coordinates",
    facts: "Brief Facts of Offence",
    associatedPersons: "Link Associated Persons",
    suspectName: "Accused Suspect Name",
    victimName: "Victim Name",
    complainantName: "Complainant Name",
    caseTableTitle: "CaseMaster Records View (ZCQL Engine)",
    rowCount: "Row count",
    crimeNumberLabel: "Crime Number",
    registrationDateLabel: "Registration Date",
    investigatingUnitLabel: "Investigating Unit",
    crimeClassificationLabel: "Crime Classification",
    statusLabel: "Status",
    briefFactsLabel: "Brief Facts of Case",
    predictiveAITab: "Predictive AI",
    evidenceGalleryTab: "Evidence Gallery"
  },
  kn: {
    title: "ಕರ್ನಾಟಕ ರಾಜ್ಯ ಪೊಲೀಸ್",
    subtitle: "ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ಆಧಾರಿತ ಅಪರಾಧ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಲಿಂಕ್ ದೃಶ್ಯೀಕರಣ ವೇದಿಕೆ",
    restricted: "ಕೆಎಸ್ಪಿ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ",
    totalCases: "ಒಟ್ಟು ಪ್ರಕರಣಗಳು",
    underInvestigation: "ತನಿಖೆಯಲ್ಲಿದೆ",
    repeatOffenders: "ಮರು ಅಪರಾಧಿಗಳು",
    trends: "ಪ್ರವೃತ್ತಿಗಳು",
    gisTab: "ಜಿಐಎಸ್ ಮತ್ತು ಹಾಟ್‌ಸ್ಪಾಟ್ ನಕ್ಷೆ",
    linkTab: "ಲಿಂಕ್ ವಿಶ್ಲೇಷಣೆ ಗ್ರಾಫ್",
    aiTab: "AI ಮುನ್ಸೂಚನೆ ತರ್ಕ",
    consoleTab: "ಡೇಟಾಸ್ಟೋರ್ ಕನ್ಸೋಲ್",
    officerSegment: "ಕ್ಯಾಟಲಿಸ್ಟ್ ಸೆಗ್ಮೆಂಟ್: L1_OFFICER_SEGMENT",
    connected: "ಎಪಿಐ ಗೇಟ್‌ವೇ ಸಂಪರ್ಕಗೊಂಡಿದೆ",
    filters: "ಪ್ರಾದೇಶಿಕ ಮತ್ತು ತಾತ್ಕಾಲಿಕ ಫಿಲ್ಟರ್‌ಗಳು",
    district: "ಪೊಲೀಸ್ ಘಟಕ / ಜಿಲ್ಲೆ",
    allUnits: "ಎಲ್ಲಾ ಕರ್ನಾಟಕ ಘಟಕಗಳು",
    timeSlice: "ಸಮಯದ ಸ್ಲೈಸ್",
    morning: "ಬೆಳಿಗ್ಗೆ (06:00 - 12:00)",
    afternoon: "ಮಧ್ಯಾಹ್ನ (12:00 - 18:00)",
    evening: "ಸಂಜೆ (18:00 - 24:00)",
    night: "ರಾತ್ರಿ (00:00 - 06:00)",
    fromDate: "ಪ್ರಾರಂಭ ದಿನಾಂಕ",
    toDate: "ಮುಕ್ತಾಯ ದಿನಾಂಕ",
    hotspotsTitle: "ಹಾಟ್‌ಸ್ಪಾಟ್‌ಗಳ ನಕ್ಷೆ",
    grave: "ಗಂಭೀರ ಅಪರಾಧ",
    nongrave: "ಸಾಮಾನ್ಯ ಅಪರಾಧ",
    station: "ಠಾಣೆ",
    date: "ದಿನಾಂಕ",
    trendsTitle: "ಹೊಸ ಅಪರಾಧ ಪ್ರವೃತ್ತಿ ಎಚ್ಚರಿಕೆಗಳು",
    emptyTrends: "ಕಳೆದ 60 ದಿನಗಳಲ್ಲಿ ಯಾವುದೇ ಅಸಹಜ ಅಪರಾಧಗಳು ದಾಖಲಾಗಿಲ್ಲ.",
    temporalTitle: "ತಾತ್ಕಾಲಿಕ ಚಕ್ರ (24 ಗಂಟೆಗಳು)",
    caseFreq: "ಪ್ರಕರಣಗಳ ಆವರ್ತನ",
    linkageTitle: "ಅಪರಾಧ ಲಿಂಕ್ ಮತ್ತು ನೆಟ್‌ವರ್ಕ್ ವಿಶ್ಲೇಷಣೆ",
    linkageSubtitle: "ಆರೋಪಿಗಳು (ಕೆಂಪು), ಸಂತ್ರಸ್ತರು (ನೀಲಿ), ಸ್ಥಳಗಳು (ಹಸಿರು), ಮತ್ತು ಪ್ರಕರಣಗಳು (ಚಿನ್ನ) ಲಿಂಕ್ ನಕ್ಷೆ.",
    inspectorTitle: "ಅಪರಾಧ ಲಿಂಕ್ ಇನ್ಸ್ಪೆಕ್ಟರ್",
    emptyInspector: "ನೆಟ್‌ವರ್ಕ್ ವೀಕ್ಷಿಸಲು ನಕ್ಷೆಯಲ್ಲಿನ ಯಾವುದೇ ನೋಡ್ ಅನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ.",
    age: "ವಯಸ್ಸು",
    gender: "ಲಿಂಗ ಐಡಿ",
    repeatOffenderTitle: "ಮರು ಅಪರಾಧದ ವಿವರ",
    moLabel: "ಕಾರ್ಯ ವಿಧಾನ (MO)",
    associatedOffences: "ಸಂಬಂಧಿತ ಅಪರಾಧಗಳು",
    activeSections: "ಸಂಬಂಧಿತ ಕಾನೂನು ಸೆಕ್ಷನ್‌ಗಳು",
    detailsLabel: "ಪ್ರಕರಣದ ಸಾರಾಂಶ",
    clearFilter: "ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ",
    askZia: "ಜಿಯಾ ಕಮಾಂಡ್ ಕನ್ಸೋಲ್",
    dialogueLog: "ಅಪರಾಧಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಲು ಜಿಯಾಗೆ ಕೇಳಿ...",
    anomaliesLabel: "ಜನಸಂಖ್ಯಾ ಕಾನೂನು ವೈಪರೀತ್ಯಗಳು",
    anomalyTitle: "ವಾಡಿಕೆಯ ಸ್ಕ್ಯಾನ್",
    forecastingLabel: "ಮುನ್ಸೂಚಕ ಅಪರಾಧ ಮುನ್ಸೂಚನೆ",
    forecastingTitle: "ಮುಂದಿನ ವಾರ",
    historical: "ಐತಿಹಾಸಿಕ ಸರಾಸರಿ",
    predictedRisk: "ಮುನ್ಸೂಚಿತ ಅಪಾಯ",
    runQuery: "ಕ್ವೆರಿ ರನ್ ಮಾಡಿ",
    zcqlTerminal: "ZCQL ಕ್ವೆರಿ ರನ್ ಮಾಡಿ",
    seederButton: "ಮಾದರಿ ಡೇಟಾ ಸೇರಿಸಿ",
    commitButton: "ಡೇಟಾಸ್ಟೋರ್‌ಗೆ ಸೇರಿಸಿ",
    registerFIR: "ಹೊಸ ಎಫ್‌ಐಆರ್ ದಾಖಲಿಸಿ",
    crimeNo: "ಅಪರಾಧ ಸಂಖ್ಯೆ (CrimeNo)",
    caseNo: "ಎಫ್‌ಐಆರ್ ಪ್ರಕರಣ ಸಂಖ್ಯೆ (CaseNo)",
    unit: "ತನಿಖಾ ಘಟಕ",
    crimeCategory: "ಅಪರಾಧದ ವರ್ಗ",
    coordinates: "ಸಂಯೋಜಕಾಂಕಗಳು",
    facts: "ಅಪರಾಧದ ವಿವರಗಳು",
    associatedPersons: "ವ್ಯಕ್ತಿಗಳನ್ನು ಲಿಂಕ್ ಮಾಡಿ",
    suspectName: "ಆರೋಪಿಯ ಹೆಸರು",
    victimName: "ಸಂತ್ರಸ್ತನ ಹೆಸರು",
    complainantName: "ಫಿರ್ಯಾದಿದಾರನ ಹೆಸರು",
    caseTableTitle: "CaseMaster ದಾಖಲೆಗಳ ವೀಕ್ಷಣೆ (ZCQL ಎಂಜಿನ್)",
    rowCount: "ಒಟ್ಟು ಸಾಲುಗಳು",
    crimeNumberLabel: "ಅಪರಾಧ ಸಂಖ್ಯೆ",
    registrationDateLabel: "ನೋಂದಣಿ ದಿನಾಂಕ",
    investigatingUnitLabel: "ತನಿಖಾ ಘಟಕ",
    crimeClassificationLabel: "ಅಪರಾಧ ವರ್ಗೀಕರಣ",
    statusLabel: "ಸ್ಥಿತಿ",
    briefFactsLabel: "ಪ್ರಕರಣದ ಸಾರಾಂಶ",
    predictiveAITab: "ಮುನ್ಸೂಚಕ AI",
    evidenceGalleryTab: "ಸಾಕ್ಷ್ಯ ಗ್ಯಾಲರಿ"
  },
  hi: {
    title: "ಕರ್ನಾಟಕ ರಾಜ್ಯ ಪೊಲೀಸ್",
    subtitle: "कर्नाटक राज्य पुलिस",
    restricted: "केएसपी प्रतिबंधित",
    totalCases: "कुल मामले",
    underInvestigation: "जांच जारी",
    repeatOffenders: "बार-बार अपराधी",
    trends: "रुझान",
    gisTab: "जीआईएस और हॉटस्पॉट मानचित्र",
    linkTab: "लिंक विश्लेषण ग्राफ़",
    aiTab: "एआई भविष्य कहनेवाला तर्क",
    consoleTab: "डेटास्टोर कंसोल",
    officerSegment: "कैटालिस्ट सेगमेंट: L1_OFFICER_SEGMENT",
    connected: "एपीआई गेटवे जुड़ा हुआ है",
    filters: "स्थान-समय फ़िल्टर",
    district: "पुलिस इकाई / जिला",
    allUnits: "सभी कर्नाटक इकाइयाँ",
    timeSlice: "समय का टुकड़ा",
    morning: "सुबह (06:00 - 12:00)",
    afternoon: "दोपहर (12:00 - 18:00)",
    evening: "शाम (18:00 - 24:00)",
    night: "रात (00:00 - 06:00)",
    fromDate: "प्रारंभ तिथि",
    toDate: "समाप्ति तिथि",
    hotspotsTitle: "भौगोलिक हॉटस्पॉट मानचित्र",
    grave: "गंभीर अपराध",
    nongrave: "गैर-गंभीर",
    station: "थाना",
    date: "दिनांक",
    trendsTitle: "उभरती अपराध चेतावनी",
    emptyTrends: "पिछले 60 दिनों में कोई असामान्य अपराध दर्ज नहीं हुआ।",
    temporalTitle: "लौकिक चक्र (24 घंटे)",
    caseFreq: "मामला आवृत्ति",
    linkageTitle: "अपराध लिंक और नेटवर्क विश्लेषण",
    linkageSubtitle: "आरोपी (लाल), पीड़ित (नीला), स्थान (हरा), और मामले (सोना) संबंध नेटवर्क।",
    inspectorTitle: "अपराध लिंक इंस्पेक्टर",
    emptyInspector: "नेटवर्क देखने के लिए किसी भी नोड पर क्लिक करें।",
    age: "आयु",
    gender: "लिंग आईडी",
    repeatOffenderTitle: "अपराधी प्रोफाइल",
    moLabel: "अपराध का तरीका (MO)",
    associatedOffences: "संबद्ध अपराध",
    activeSections: "सक्रिय कानूनी धाराएं",
    detailsLabel: "मामले का संक्षिप्त विवरण",
    clearFilter: "फ़िल्टर हटाएं",
    askZia: "जिया कमांड कंसोल",
    dialogueLog: "जिया से विश्लेषण करने को कहें...",
    anomaliesLabel: "जनसांख्यिकीय विसंगतियां",
    anomalyTitle: "नियमित स्कैन",
    forecastingLabel: "भविष्य कहनेवाला अपराध पूर्वानुमान",
    forecastingTitle: "आगामी सप्ताह",
    historical: "ऐतिहासिक औसत",
    predictedRisk: "अनुमानित जोखिम",
    runQuery: "क्वेरी चलाएं",
    zcqlTerminal: "ZCQL क्वेरी निष्पादित करें",
    seederButton: "डेमो डेटा डालें",
    commitButton: "डेटास्टोर में सहेजें",
    registerFIR: "नया एफआईआर पंजीकृत करें",
    crimeNo: "अपराध संख्या (CrimeNo)",
    caseNo: "एफआईआर मामला संख्या (CaseNo)",
    unit: "जांच इकाई",
    crimeCategory: "अपराध श्रेणी",
    coordinates: "निर्देशांक",
    facts: "अपराध का संक्षिप्त विवरण",
    associatedPersons: "संबद्ध व्यक्तियों को लिंक करें",
    suspectName: "आरोपी का नाम",
    victimName: "पीड़ित का नाम",
    complainantName: "शिकायतकर्ता का नाम",
    caseTableTitle: "CaseMaster रिकॉर्ड दृश्य (ZCQL इंजन)",
    rowCount: "कुल पंक्तियाँ",
    crimeNumberLabel: "अपराध संख्या",
    registrationDateLabel: "पंजीकरण तिथि",
    investigatingUnitLabel: "जांच इकाई",
    crimeClassificationLabel: "अपराध वर्गीकरण",
    statusLabel: "स्थिति",
    briefFactsLabel: "मामले का संक्षिप्त विवरण",
    predictiveAITab: "भविष्य कहनेवाला एआई",
    evidenceGalleryTab: "साक्ष्य गैलरी"
  }
};
