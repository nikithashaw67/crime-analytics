// Mock database dataset representing Zoho Catalyst Data Store for KSP Crime Analytics
const states = [
  { StateID: 1, StateName: "Karnataka" }
];

const districts = [
  { DistrictID: 101, DistrictName: "Bengaluru City", StateID: 1 },
  { DistrictID: 102, DistrictName: "Mysuru City", StateID: 1 },
  { DistrictID: 103, DistrictName: "Mangaluru City", StateID: 1 },
  { DistrictID: 104, DistrictName: "Hubballi-Dharwad City", StateID: 1 },
  { DistrictID: 105, DistrictName: "Belagavi City", StateID: 1 }
];

const unitTypes = [
  { UnitTypeID: 10, TypeName: "Law & Order Police Station" },
  { UnitTypeID: 11, TypeName: "Traffic Police Station" },
  { UnitTypeID: 12, TypeName: "Cyber Crime Police Station" }
];

const units = [
  { UnitID: 1001, UnitName: "Koramangala PS", DistrictID: 101, UnitTypeID: 10 },
  { UnitID: 1002, UnitName: "Indiranagar PS", DistrictID: 101, UnitTypeID: 10 },
  { UnitID: 1003, UnitName: "Whitefield PS", DistrictID: 101, UnitTypeID: 10 },
  { UnitID: 1004, UnitName: "CEN Cyber Crime PS (Bengaluru)", DistrictID: 101, UnitTypeID: 12 },
  
  { UnitID: 1005, UnitName: "Devaraja PS", DistrictID: 102, UnitTypeID: 10 },
  { UnitID: 1006, UnitName: "Lashkar PS", DistrictID: 102, UnitTypeID: 10 },
  
  { UnitID: 1007, UnitName: "Mangaluru Town PS", DistrictID: 103, UnitTypeID: 10 },
  { UnitID: 1008, UnitName: "Gokul Road PS", DistrictID: 104, UnitTypeID: 10 },
  { UnitID: 1009, UnitName: "Belagavi Khade Bazar PS", DistrictID: 105, UnitTypeID: 10 }
];

const ranks = [
  { RankID: 1, RankName: "Police Constable (PC)" },
  { RankID: 2, RankName: "Head Constable (HC)" },
  { RankID: 3, RankName: "Assistant Sub-Inspector (ASI)" },
  { RankID: 4, RankName: "Sub-Inspector (PSI)" },
  { RankID: 5, RankName: "Inspector of Police (PI)" }
];

const designations = [
  { DesignationID: 1, DesignationName: "Investigating Officer (IO)" },
  { DesignationID: 2, DesignationName: "Station House Officer (SHO)" },
  { DesignationID: 3, DesignationName: "Writer" }
];

const employees = [
  { EmployeeID: 201, EmployeeName: "Ramesh Kumar K.N.", RankID: 4, DesignationID: 1, UnitID: 1001 },
  { EmployeeID: 202, EmployeeName: "Siddalingappa M.", RankID: 5, DesignationID: 2, UnitID: 1001 },
  { EmployeeID: 203, EmployeeName: "Suhasini Rao", RankID: 4, DesignationID: 1, UnitID: 1002 },
  { EmployeeID: 204, EmployeeName: "Nagaraj Murthy", RankID: 4, DesignationID: 1, UnitID: 1004 },
  { EmployeeID: 205, EmployeeName: "Anil Kumar Gowda", RankID: 5, DesignationID: 2, UnitID: 1005 },
  { EmployeeID: 206, EmployeeName: "Prathap V.", RankID: 4, DesignationID: 1, UnitID: 1007 }
];

const casteMaster = [
  { CasteID: 1, CasteName: "General" },
  { CasteID: 2, CasteName: "OBC" },
  { CasteID: 3, CasteName: "SC" },
  { CasteID: 4, CasteName: "ST" }
];

const religionMaster = [
  { ReligionID: 1, ReligionName: "Hindu" },
  { ReligionID: 2, ReligionName: "Muslim" },
  { ReligionID: 3, ReligionName: "Christian" },
  { ReligionID: 4, ReligionName: "Sikh" },
  { ReligionID: 5, ReligionName: "Others" }
];

const occupationMaster = [
  { OccupationID: 1, OccupationName: "Business Person" },
  { OccupationID: 2, OccupationName: "IT Professional" },
  { OccupationID: 3, OccupationName: "Student" },
  { OccupationID: 4, OccupationName: "Daily Wage Labourer" },
  { OccupationID: 5, OccupationName: "Unemployed" },
  { OccupationID: 6, OccupationName: "Farmer" }
];

const caseStatusMaster = [
  { CaseStatusID: 1, StatusName: "Under Investigation" },
  { CaseStatusID: 2, StatusName: "Charge Sheeted" },
  { CaseStatusID: 3, StatusName: "Report Written (FR)" },
  { CaseStatusID: 4, StatusName: "Case Closed (Mistake of Fact)" },
  { CaseStatusID: 5, StatusName: "Convicted" },
  { CaseStatusID: 6, StatusName: "Acquitted" }
];

const courts = [
  { CourtID: 501, CourtName: "1st ACMM Court, Bengaluru", DistrictID: 101 },
  { CourtID: 502, CourtName: "CBI Special Court, Bengaluru", DistrictID: 101 },
  { CourtID: 503, CourtName: "JMFC Court, Mysuru", DistrictID: 102 },
  { CourtID: 504, CourtName: "District Sessions Court, Mangaluru", DistrictID: 103 }
];

const crimeHeads = [
  { CrimeHeadID: 10, CrimeGroupName: "Offences Against Body", Active: true },
  { CrimeHeadID: 11, CrimeGroupName: "Offences Against Property", Active: true },
  { CrimeHeadID: 12, CrimeGroupName: "Cyber Crimes", Active: true },
  { CrimeHeadID: 13, CrimeGroupName: "White Collar & Financial Crimes", Active: true }
];

const crimeSubHeads = [
  { CrimeSubHeadID: 1001, CrimeHeadID: 10, CrimeHeadName: "Murder", SeqID: 1 },
  { CrimeSubHeadID: 1002, CrimeHeadID: 10, CrimeHeadName: "Grievous Hurt", SeqID: 2 },
  { CrimeSubHeadID: 1003, CrimeHeadID: 10, CrimeHeadName: "Kidnapping", SeqID: 3 },
  
  { CrimeSubHeadID: 1101, CrimeHeadID: 11, CrimeHeadName: "House Breaking & Theft (HBT) - Night", SeqID: 4 },
  { CrimeSubHeadID: 1102, CrimeHeadID: 11, CrimeHeadName: "Chain Snatching", SeqID: 5 },
  { CrimeSubHeadID: 1103, CrimeHeadID: 11, CrimeHeadName: "Vehicle Theft", SeqID: 6 },
  
  { CrimeSubHeadID: 1201, CrimeHeadID: 12, CrimeHeadName: "Phishing & Financial Fraud", SeqID: 7 },
  { CrimeSubHeadID: 1202, CrimeHeadID: 12, CrimeHeadName: "Identity Theft & Impersonation", SeqID: 8 },
  
  { CrimeSubHeadID: 1301, CrimeHeadID: 13, CrimeHeadName: "Cheating & Criminal Breach of Trust", SeqID: 9 }
];

const acts = [
  { ActCode: "IPC", ActDescription: "Indian Penal Code, 1860", ShortName: "IPC", Active: true },
  { ActCode: "BNS", ActDescription: "Bharatiya Nyaya Sanhita, 2023", ShortName: "BNS", Active: true },
  { ActCode: "IT_ACT", ActDescription: "Information Technology Act, 2000", ShortName: "IT Act", Active: true },
  { ActCode: "KP_ACT", ActDescription: "Karnataka Police Act, 1963", ShortName: "KP Act", Active: true }
];

const sections = [
  // IPC Sections
  { SectionCode: "IPC_302", ActCode: "IPC", SectionDescription: "IPC Section 302: Punishment for Murder", Active: true },
  { SectionCode: "IPC_307", ActCode: "IPC", SectionDescription: "IPC Section 307: Attempt to Murder", Active: true },
  { SectionCode: "IPC_326", ActCode: "IPC", SectionDescription: "IPC Section 326: Voluntarily causing grievous hurt by dangerous weapons", Active: true },
  { SectionCode: "IPC_379", ActCode: "IPC", SectionDescription: "IPC Section 379: Punishment for Theft", Active: true },
  { SectionCode: "IPC_380", ActCode: "IPC", SectionDescription: "IPC Section 380: Theft in dwelling house, etc.", Active: true },
  { SectionCode: "IPC_392", ActCode: "IPC", SectionDescription: "IPC Section 392: Punishment for Robbery", Active: true },
  { SectionCode: "IPC_420", ActCode: "IPC", SectionDescription: "IPC Section 420: Cheating and dishonestly inducing delivery of property", Active: true },
  
  // BNS Sections (Modernized replacements)
  { SectionCode: "BNS_103", ActCode: "BNS", SectionDescription: "BNS Section 103: Punishment for Murder (Equivalent to IPC 302)", Active: true },
  { SectionCode: "BNS_303", ActCode: "BNS", SectionDescription: "BNS Section 303: Theft (Equivalent to IPC 378/379)", Active: true },
  { SectionCode: "BNS_318", ActCode: "BNS", SectionDescription: "BNS Section 318: Cheating (Equivalent to IPC 420)", Active: true },
  
  // IT Act Sections
  { SectionCode: "IT_66D", ActCode: "IT_ACT", SectionDescription: "IT Act Section 66D: Punishment for cheating by personation by using computer resource", Active: true },
  { SectionCode: "IT_66C", ActCode: "IT_ACT", SectionDescription: "IT Act Section 66C: Punishment for identity theft", Active: true }
];

// Initial Case Master records (Seed Data)
let caseMaster = [
  {
    CaseMasterID: 10001,
    CrimeNo: "101011001202400001", // Category + Dist (0101) + PS (1001) + Year (2024) + Serial (00001)
    CaseNo: "CR/1001/2024",
    CrimeRegisteredDate: "2024-03-12",
    PolicePersonID: 201, // Ramesh
    PoliceStationID: 1001, // Koramangala
    CaseCategoryID: 1, // Body
    GravityOffenceID: 1, // Grave
    CrimeMajorHeadID: 10, // Against Body
    CrimeMinorHeadID: 1001, // Murder
    CaseStatusID: 2, // Charge Sheeted
    CourtID: 501,
    IncidentFromDate: "2024-03-11T23:30:00",
    IncidentToDate: "2024-03-12T01:30:00",
    InfoReceivedPSDate: "2024-03-12T06:00:00",
    latitude: 12.9352, // Koramangala area
    longitude: 77.6244,
    BriefFacts: "On the night of March 11, the complainant heard loud arguments outside their residence in Koramangala 4th block. The suspect, identified as A1 (Karthik Raja), assaulted the deceased with a heavy iron rod over a financial dispute, causing severe head trauma leading to death. The suspect fled the spot in a white hatchback."
  },
  {
    CaseMasterID: 10002,
    CrimeNo: "101011001202400002",
    CaseNo: "CR/1002/2024",
    CrimeRegisteredDate: "2024-04-18",
    PolicePersonID: 201,
    PoliceStationID: 1001,
    CaseCategoryID: 2, // Property
    GravityOffenceID: 2, // Non-Grave
    CrimeMajorHeadID: 11,
    CrimeMinorHeadID: 1101, // HBT Night
    CaseStatusID: 1, // Under Investigation
    CourtID: 501,
    IncidentFromDate: "2024-04-17T22:00:00",
    IncidentToDate: "2024-04-18T05:00:00",
    InfoReceivedPSDate: "2024-04-18T09:30:00",
    latitude: 12.9279,
    longitude: 77.6271,
    BriefFacts: "House breaking and theft took place at flat 302, Green Glen residency. The owner had gone out of station. The lock of the main wooden door was broken using a crowbar, and gold ornaments weighing 150 grams and 50,000 cash were stolen. Fingerprints have been lifted by forensics. Suspicion is on local gang led by Karthik Raja."
  },
  {
    CaseMasterID: 10003,
    CrimeNo: "101011002202400015",
    CaseNo: "CR/1015/2024",
    CrimeRegisteredDate: "2024-05-02",
    PolicePersonID: 203, // Suhasini
    PoliceStationID: 1002, // Indiranagar
    CaseCategoryID: 2,
    GravityOffenceID: 2,
    CrimeMajorHeadID: 11,
    CrimeMinorHeadID: 1102, // Chain Snatching
    CaseStatusID: 1,
    CourtID: 501,
    IncidentFromDate: "2024-05-02T18:45:00",
    IncidentToDate: "2024-05-02T19:00:00",
    InfoReceivedPSDate: "2024-05-02T19:45:00",
    latitude: 12.9719,
    longitude: 77.6412,
    BriefFacts: "While returning from work near Indiranagar 80ft road, two pillion riders on a black pulsar bike snatched the complainant's gold neck chain weighing 45 grams. The rider wore a helmet, and the pillion passenger (Karthik Raja) was wearing a red jacket. The vehicle did not have a rear registration plate."
  },
  {
    CaseMasterID: 10004,
    CrimeNo: "101011004202400088",
    CaseNo: "CR/0088/2024",
    CrimeRegisteredDate: "2024-05-20",
    PolicePersonID: 204, // Nagaraj
    PoliceStationID: 1004, // CEN Cyber Crime
    CaseCategoryID: 3, // Cyber
    GravityOffenceID: 2,
    CrimeMajorHeadID: 12,
    CrimeMinorHeadID: 1201, // Phishing
    CaseStatusID: 1,
    CourtID: 502,
    IncidentFromDate: "2024-05-19T10:00:00",
    IncidentToDate: "2024-05-19T12:00:00",
    InfoReceivedPSDate: "2024-05-20T11:00:00",
    latitude: 12.9562,
    longitude: 77.7011,
    BriefFacts: "The complainant received a call from an unknown person claiming to be a customer care executive of an electricity board. They threatened that power would be disconnected if they did not update their bill via an APK link. The complainant downloaded the app, which allowed remote access, resulting in an unauthorized transfer of INR 4,50,000 from their bank account to a beneficiary account held by a dummy firm named Raja Enterprises, linked to Karthik Raja."
  },
  {
    CaseMasterID: 10005,
    CrimeNo: "101021005202400044",
    CaseNo: "CR/0044/2024",
    CrimeRegisteredDate: "2024-06-01",
    PolicePersonID: 205, // Anil
    PoliceStationID: 1005, // Devaraja Mysuru
    CaseCategoryID: 1,
    GravityOffenceID: 1,
    CrimeMajorHeadID: 10,
    CrimeMinorHeadID: 1002, // Grievous Hurt
    CaseStatusID: 2, // Charge Sheeted
    CourtID: 503,
    IncidentFromDate: "2024-05-31T21:00:00",
    IncidentToDate: "2024-05-31T21:45:00",
    InfoReceivedPSDate: "2024-06-01T08:00:00",
    latitude: 12.3082, // Mysuru
    longitude: 76.6548,
    BriefFacts: "In Mysuru, near Devaraja Market, a confrontation occurred between shop owners. Suspect A1 (Mohan Das) and A2 (Suresh Hegde) assaulted the complainant with iron rods and knives, inflicting deep lacerations and fracturing the victim's left hand. Investigation shows this was motivated by a business rivalry."
  },
  {
    CaseMasterID: 10006,
    CrimeNo: "101031007202400066",
    CaseNo: "CR/0066/2024",
    CrimeRegisteredDate: "2024-06-15",
    PolicePersonID: 206, // Prathap
    PoliceStationID: 1007, // Mangaluru Town
    CaseCategoryID: 2,
    GravityOffenceID: 2,
    CrimeMajorHeadID: 11,
    CrimeMinorHeadID: 1103, // Vehicle Theft
    CaseStatusID: 1,
    CourtID: 504,
    IncidentFromDate: "2024-06-14T23:00:00",
    IncidentToDate: "2024-06-15T06:00:00",
    InfoReceivedPSDate: "2024-06-15T10:15:00",
    latitude: 12.8701, // Mangaluru
    longitude: 74.8422,
    BriefFacts: "A Royal Enfield motorcycle, parked in front of the owner's gate in Mangaluru Town, was stolen during the early morning. The handle lock was broken. CCTV footage shows a tall person wearing a hoodie starting the bike using a duplicate key and driving towards Udupi highway. Suspicion points to Suresh Hegde, a habitual vehicle lifter."
  },
  {
    CaseMasterID: 10007,
    CrimeNo: "101011004202400007",
    CaseNo: "CR/0007/2024",
    CrimeRegisteredDate: "2024-06-20",
    PolicePersonID: 204,
    PoliceStationID: 1004,
    CaseCategoryID: 3,
    GravityOffenceID: 2,
    CrimeMajorHeadID: 12,
    CrimeMinorHeadID: 1201,
    CaseStatusID: 1,
    CourtID: 502,
    IncidentFromDate: "2024-06-19T02:00:00",
    IncidentToDate: "2024-06-19T02:30:00",
    InfoReceivedPSDate: "2024-06-20T10:00:00",
    latitude: 12.9740,
    longitude: 77.6100,
    BriefFacts: "The complainant clicked a phishing link claiming to be a refund from the income tax department. They entered their credit card details and OTP, resulting in a fraudulent withdrawal of INR 85,000."
  },
  {
    CaseMasterID: 10008,
    CrimeNo: "101011004202400008",
    CaseNo: "CR/0008/2024",
    CrimeRegisteredDate: "2024-06-22",
    PolicePersonID: 204,
    PoliceStationID: 1004,
    CaseCategoryID: 3,
    GravityOffenceID: 2,
    CrimeMajorHeadID: 12,
    CrimeMinorHeadID: 1201,
    CaseStatusID: 1,
    CourtID: 502,
    IncidentFromDate: "2024-06-22T04:30:00",
    IncidentToDate: "2024-06-22T05:00:00",
    InfoReceivedPSDate: "2024-06-22T10:00:00",
    latitude: 12.8500,
    longitude: 77.6600,
    BriefFacts: "A phishing scam targeting bank credentials via a fake banking login portal. The victim was induced to transfer INR 1,20,000 to an unknown wallet."
  },
  {
    CaseMasterID: 10009,
    CrimeNo: "101011004202400009",
    CaseNo: "CR/0009/2024",
    CrimeRegisteredDate: "2024-06-25",
    PolicePersonID: 204,
    PoliceStationID: 1004,
    CaseCategoryID: 3,
    GravityOffenceID: 2,
    CrimeMajorHeadID: 12,
    CrimeMinorHeadID: 1202,
    CaseStatusID: 1,
    CourtID: 502,
    IncidentFromDate: "2024-06-25T06:15:00",
    IncidentToDate: "2024-06-25T07:00:00",
    InfoReceivedPSDate: "2024-06-25T09:30:00",
    latitude: 12.9698,
    longitude: 77.7500,
    BriefFacts: "Identity theft and cheating where the suspect cloned the victim's social media profile and requested emergency money transfers from contacts."
  },
  {
    CaseMasterID: 10010,
    CrimeNo: "101011001202400010",
    CaseNo: "CR/1010/2024",
    CrimeRegisteredDate: "2024-06-28",
    PolicePersonID: 201,
    PoliceStationID: 1001,
    CaseCategoryID: 2,
    GravityOffenceID: 2,
    CrimeMajorHeadID: 11,
    CrimeMinorHeadID: 1101,
    CaseStatusID: 1,
    CourtID: 501,
    IncidentFromDate: "2024-06-27T08:00:00",
    IncidentToDate: "2024-06-27T10:00:00",
    InfoReceivedPSDate: "2024-06-28T09:00:00",
    latitude: 12.9100,
    longitude: 77.6400,
    BriefFacts: "During morning hours when the residents were away, the locks of the rear door were broken and gold ornaments worth 2 lakhs were stolen."
  },
  {
    CaseMasterID: 10011,
    CrimeNo: "101011002202400011",
    CaseNo: "CR/1011/2024",
    CrimeRegisteredDate: "2024-07-01",
    PolicePersonID: 203,
    PoliceStationID: 1002,
    CaseCategoryID: 2,
    GravityOffenceID: 2,
    CrimeMajorHeadID: 11,
    CrimeMinorHeadID: 1102,
    CaseStatusID: 1,
    CourtID: 501,
    IncidentFromDate: "2024-07-01T11:30:00",
    IncidentToDate: "2024-07-01T11:45:00",
    InfoReceivedPSDate: "2024-07-01T14:00:00",
    latitude: 12.9300,
    longitude: 77.5800,
    BriefFacts: "The complainant was walking towards a temple in Jayanagar when a motorcycle rider snatched her gold chain and sped away."
  },
  {
    CaseMasterID: 10012,
    CrimeNo: "101011003202400012",
    CaseNo: "CR/1012/2024",
    CrimeRegisteredDate: "2024-07-03",
    PolicePersonID: 201,
    PoliceStationID: 1003,
    CaseCategoryID: 2,
    GravityOffenceID: 2,
    CrimeMajorHeadID: 11,
    CrimeMinorHeadID: 1103,
    CaseStatusID: 1,
    CourtID: 501,
    IncidentFromDate: "2024-07-03T13:00:00",
    IncidentToDate: "2024-07-03T13:30:00",
    InfoReceivedPSDate: "2024-07-03T15:00:00",
    latitude: 12.9900,
    longitude: 77.5700,
    BriefFacts: "A silver scooter parked outside a shopping complex in Malleshwaram was stolen in broad daylight. CCTV showed a suspect breaking the handle lock."
  },
  {
    CaseMasterID: 10013,
    CrimeNo: "101011003202400013",
    CaseNo: "CR/1013/2024",
    CrimeRegisteredDate: "2024-07-05",
    PolicePersonID: 201,
    PoliceStationID: 1003,
    CaseCategoryID: 2,
    GravityOffenceID: 2,
    CrimeMajorHeadID: 11,
    CrimeMinorHeadID: 1103,
    CaseStatusID: 1,
    CourtID: 501,
    IncidentFromDate: "2024-07-05T15:45:00",
    IncidentToDate: "2024-07-05T16:00:00",
    InfoReceivedPSDate: "2024-07-05T17:30:00",
    latitude: 12.9800,
    longitude: 77.5500,
    BriefFacts: "A motorcycle parked near Rajajinagar metro station was stolen. The suspect used a master key to start the vehicle."
  },
  {
    CaseMasterID: 10014,
    CrimeNo: "101011001202400014",
    CaseNo: "CR/1014/2024",
    CrimeRegisteredDate: "2024-07-06",
    PolicePersonID: 201,
    PoliceStationID: 1001,
    CaseCategoryID: 1,
    GravityOffenceID: 1,
    CrimeMajorHeadID: 10,
    CrimeMinorHeadID: 1001,
    CaseStatusID: 1,
    CourtID: 501,
    IncidentFromDate: "2024-07-06T17:20:00",
    IncidentToDate: "2024-07-06T18:00:00",
    InfoReceivedPSDate: "2024-07-06T19:00:00",
    latitude: 13.0350,
    longitude: 77.5900,
    BriefFacts: "A heinous murder occurred in Hebbal over real estate rivalry. The victim was attacked with sharp weapons (machetes) by a group of assailants, causing instant death."
  },
  {
    CaseMasterID: 10015,
    CrimeNo: "101011001202400015",
    CaseNo: "CR/1015/2024",
    CrimeRegisteredDate: "2024-07-08",
    PolicePersonID: 201,
    PoliceStationID: 1001,
    CaseCategoryID: 1,
    GravityOffenceID: 1,
    CrimeMajorHeadID: 10,
    CrimeMinorHeadID: 1001,
    CaseStatusID: 1,
    CourtID: 501,
    IncidentFromDate: "2024-07-07T19:10:00",
    IncidentToDate: "2024-07-07T19:30:00",
    InfoReceivedPSDate: "2024-07-08T09:00:00",
    latitude: 13.1000,
    longitude: 77.5950,
    BriefFacts: "A grave murder incident in Yelahanka where a shopkeeper was murdered inside his shop. The suspect, Mohan Das, stabbed the victim multiple times following an argument over an unpaid debt."
  },
  {
    CaseMasterID: 10016,
    CrimeNo: "101011001202400016",
    CaseNo: "CR/1016/2024",
    CrimeRegisteredDate: "2024-07-08",
    PolicePersonID: 201,
    PoliceStationID: 1001,
    CaseCategoryID: 1,
    GravityOffenceID: 1,
    CrimeMajorHeadID: 10,
    CrimeMinorHeadID: 1002,
    CaseStatusID: 1,
    CourtID: 501,
    IncidentFromDate: "2024-07-08T20:45:00",
    IncidentToDate: "2024-07-08T21:00:00",
    InfoReceivedPSDate: "2024-07-08T22:30:00",
    latitude: 12.9250,
    longitude: 77.5460,
    BriefFacts: "Grave physical assault and grievous hurt at Banashankari. The victim was intercepted and beaten brutally with iron rods, sustaining multiple bone fractures."
  }
];

// Complainant Details
let complainantDetails = [
  { ComplainantID: 30001, CaseMasterID: 10001, ComplainantName: "Ananthakrishnan Murthy", AgeYear: 58, OccupationID: 1, ReligionID: 1, CasteID: 1, GenderID: 1 },
  { ComplainantID: 30002, CaseMasterID: 10002, ComplainantName: "Sneha Reddy", AgeYear: 32, OccupationID: 2, ReligionID: 1, CasteID: 1, GenderID: 2 },
  { ComplainantID: 30003, CaseMasterID: 10003, ComplainantName: "Venkataramanamma K.", AgeYear: 62, OccupationID: 5, ReligionID: 1, CasteID: 2, GenderID: 2 },
  { ComplainantID: 30004, CaseMasterID: 10004, ComplainantName: "Praveen Kumar S.", AgeYear: 27, OccupationID: 2, ReligionID: 1, CasteID: 2, GenderID: 1 },
  { ComplainantID: 30005, CaseMasterID: 10005, ComplainantName: "Abdul Karim", AgeYear: 45, OccupationID: 1, ReligionID: 2, CasteID: 1, GenderID: 1 },
  { ComplainantID: 30006, CaseMasterID: 10006, ComplainantName: "Michael D'Souza", AgeYear: 39, OccupationID: 1, ReligionID: 3, CasteID: 1, GenderID: 1 },
  { ComplainantID: 30007, CaseMasterID: 10007, ComplainantName: "Rajesh Gowda", AgeYear: 35, OccupationID: 2, ReligionID: 1, CasteID: 1, GenderID: 1 },
  { ComplainantID: 30008, CaseMasterID: 10008, ComplainantName: "Deepa Nair", AgeYear: 29, OccupationID: 2, ReligionID: 1, CasteID: 1, GenderID: 2 },
  { ComplainantID: 30009, CaseMasterID: 10009, ComplainantName: "Rohan Sharma", AgeYear: 31, OccupationID: 2, ReligionID: 1, CasteID: 1, GenderID: 1 },
  { ComplainantID: 30010, CaseMasterID: 10010, ComplainantName: "Sunitha Rao", AgeYear: 45, OccupationID: 1, ReligionID: 1, CasteID: 1, GenderID: 2 },
  { ComplainantID: 30011, CaseMasterID: 10011, ComplainantName: "Lakshmi Devi", AgeYear: 65, OccupationID: 5, ReligionID: 1, CasteID: 2, GenderID: 2 },
  { ComplainantID: 30012, CaseMasterID: 10012, ComplainantName: "Vikram Sen", AgeYear: 28, OccupationID: 3, ReligionID: 1, CasteID: 1, GenderID: 1 },
  { ComplainantID: 30013, CaseMasterID: 10013, ComplainantName: "Mahesh Gowda", AgeYear: 40, OccupationID: 1, ReligionID: 1, CasteID: 1, GenderID: 1 },
  { ComplainantID: 30014, CaseMasterID: 10014, ComplainantName: "Vijay Kumar", AgeYear: 42, OccupationID: 1, ReligionID: 1, CasteID: 1, GenderID: 1 },
  { ComplainantID: 30015, CaseMasterID: 10015, ComplainantName: "Kiran Patel", AgeYear: 33, OccupationID: 1, ReligionID: 1, CasteID: 1, GenderID: 1 },
  { ComplainantID: 30016, CaseMasterID: 10016, ComplainantName: "Ajith Kumar", AgeYear: 25, OccupationID: 3, ReligionID: 1, CasteID: 1, GenderID: 1 }
];

// Victim Details
let victimDetails = [
  { VictimMasterID: 40001, CaseMasterID: 10001, VictimName: "Nitin Murthy", AgeYear: 28, GenderID: 1, VictimPolice: false },
  { VictimMasterID: 40002, CaseMasterID: 10002, VictimName: "Sneha Reddy", AgeYear: 32, GenderID: 2, VictimPolice: false },
  { VictimMasterID: 40003, CaseMasterID: 10003, VictimName: "Venkataramanamma K.", AgeYear: 62, GenderID: 2, VictimPolice: false },
  { VictimMasterID: 40004, CaseMasterID: 10004, VictimName: "Praveen Kumar S.", AgeYear: 27, GenderID: 1, VictimPolice: false },
  { VictimMasterID: 40005, CaseMasterID: 10005, VictimName: "Abdul Karim", AgeYear: 45, GenderID: 1, VictimPolice: false },
  { VictimMasterID: 40006, CaseMasterID: 10006, VictimName: "Michael D'Souza", AgeYear: 39, GenderID: 1, VictimPolice: false },
  { VictimMasterID: 40007, CaseMasterID: 10007, VictimName: "Rajesh Gowda", AgeYear: 35, GenderID: 1, VictimPolice: false },
  { VictimMasterID: 40008, CaseMasterID: 10008, VictimName: "Deepa Nair", AgeYear: 29, GenderID: 2, VictimPolice: false },
  { VictimMasterID: 40009, CaseMasterID: 10009, VictimName: "Rohan Sharma", AgeYear: 31, GenderID: 1, VictimPolice: false },
  { VictimMasterID: 40010, CaseMasterID: 10010, VictimName: "Sunitha Rao", AgeYear: 45, GenderID: 2, VictimPolice: false },
  { VictimMasterID: 40011, CaseMasterID: 10011, VictimName: "Lakshmi Devi", AgeYear: 65, GenderID: 2, VictimPolice: false },
  { VictimMasterID: 40012, CaseMasterID: 10012, VictimName: "Vikram Sen", AgeYear: 28, GenderID: 1, VictimPolice: false },
  { VictimMasterID: 40013, CaseMasterID: 10013, VictimName: "Mahesh Gowda", AgeYear: 40, GenderID: 1, VictimPolice: false },
  { VictimMasterID: 40014, CaseMasterID: 10014, VictimName: "Sandeep Kumar", AgeYear: 38, GenderID: 1, VictimPolice: false },
  { VictimMasterID: 40015, CaseMasterID: 10015, VictimName: "Manjunath K.", AgeYear: 45, GenderID: 1, VictimPolice: false },
  { VictimMasterID: 40016, CaseMasterID: 10016, VictimName: "Ajith Kumar", AgeYear: 25, GenderID: 1, VictimPolice: false }
];

// Accused Details
let accusedDetails = [
  { AccusedMasterID: 50001, CaseMasterID: 10001, AccusedName: "Karthik Raja", AgeYear: 30, GenderID: 1, PersonID: "A1" },
  { AccusedMasterID: 50002, CaseMasterID: 10002, AccusedName: "Karthik Raja", AgeYear: 30, GenderID: 1, PersonID: "A1" },
  { AccusedMasterID: 50003, CaseMasterID: 10003, AccusedName: "Karthik Raja", AgeYear: 30, GenderID: 1, PersonID: "A1" },
  { AccusedMasterID: 50004, CaseMasterID: 10003, AccusedName: "Rakesh Shetty", AgeYear: 25, GenderID: 1, PersonID: "A2" },
  { AccusedMasterID: 50005, CaseMasterID: 10004, AccusedName: "Karthik Raja", AgeYear: 30, GenderID: 1, PersonID: "A1" },
  { AccusedMasterID: 50006, CaseMasterID: 10005, AccusedName: "Mohan Das", AgeYear: 42, GenderID: 1, PersonID: "A1" },
  { AccusedMasterID: 50007, CaseMasterID: 10005, AccusedName: "Suresh Hegde", AgeYear: 33, GenderID: 1, PersonID: "A2" },
  { AccusedMasterID: 50008, CaseMasterID: 10006, AccusedName: "Suresh Hegde", AgeYear: 33, GenderID: 1, PersonID: "A1" },
  { AccusedMasterID: 50009, CaseMasterID: 10007, AccusedName: "Suresh Hegde", AgeYear: 33, GenderID: 1, PersonID: "A1" },
  { AccusedMasterID: 50010, CaseMasterID: 10008, AccusedName: "Karthik Raja", AgeYear: 30, GenderID: 1, PersonID: "A1" },
  { AccusedMasterID: 50011, CaseMasterID: 10009, AccusedName: "Karthik Raja", AgeYear: 30, GenderID: 1, PersonID: "A1" },
  { AccusedMasterID: 50012, CaseMasterID: 10010, AccusedName: "Karthik Raja", AgeYear: 30, GenderID: 1, PersonID: "A1" },
  { AccusedMasterID: 50013, CaseMasterID: 10011, AccusedName: "Rakesh Shetty", AgeYear: 25, GenderID: 1, PersonID: "A1" },
  { AccusedMasterID: 50014, CaseMasterID: 10012, AccusedName: "Suresh Hegde", AgeYear: 33, GenderID: 1, PersonID: "A1" },
  { AccusedMasterID: 50015, CaseMasterID: 10013, AccusedName: "Suresh Hegde", AgeYear: 33, GenderID: 1, PersonID: "A1" },
  { AccusedMasterID: 50016, CaseMasterID: 10014, AccusedName: "Mohan Das", AgeYear: 42, GenderID: 1, PersonID: "A1" },
  { AccusedMasterID: 50017, CaseMasterID: 10015, AccusedName: "Mohan Das", AgeYear: 42, GenderID: 1, PersonID: "A1" },
  { AccusedMasterID: 50018, CaseMasterID: 10016, AccusedName: "Suresh Hegde", AgeYear: 33, GenderID: 1, PersonID: "A1" }
];

// Act Section Associations
let actSectionAssociations = [
  { CaseMasterID: 10001, ActID: "IPC", SectionID: "IPC_302", ActOrderID: 1, SectionOrderID: 1 },
  { CaseMasterID: 10002, ActID: "IPC", SectionID: "IPC_380", ActOrderID: 1, SectionOrderID: 1 },
  { CaseMasterID: 10003, ActID: "IPC", SectionID: "IPC_392", ActOrderID: 1, SectionOrderID: 1 },
  { CaseMasterID: 10004, ActID: "IT_ACT", SectionID: "IT_66D", ActOrderID: 1, SectionOrderID: 1 },
  { CaseMasterID: 10004, ActID: "IPC", SectionID: "IPC_420", ActOrderID: 2, SectionOrderID: 1 },
  { CaseMasterID: 10005, ActID: "IPC", SectionID: "IPC_326", ActOrderID: 1, SectionOrderID: 1 },
  { CaseMasterID: 10006, ActID: "IPC", SectionID: "IPC_379", ActOrderID: 1, SectionOrderID: 1 },
  { CaseMasterID: 10007, ActID: "IT_ACT", SectionID: "IT_66D", ActOrderID: 1, SectionOrderID: 1 },
  { CaseMasterID: 10008, ActID: "IT_ACT", SectionID: "IT_66D", ActOrderID: 1, SectionOrderID: 1 },
  { CaseMasterID: 10008, ActID: "IPC", SectionID: "IPC_420", ActOrderID: 2, SectionOrderID: 1 },
  { CaseMasterID: 10009, ActID: "IT_ACT", SectionID: "IT_66C", ActOrderID: 1, SectionOrderID: 1 },
  { CaseMasterID: 10010, ActID: "IPC", SectionID: "IPC_380", ActOrderID: 1, SectionOrderID: 1 },
  { CaseMasterID: 10011, ActID: "IPC", SectionID: "IPC_392", ActOrderID: 1, SectionOrderID: 1 },
  { CaseMasterID: 10012, ActID: "IPC", SectionID: "IPC_379", ActOrderID: 1, SectionOrderID: 1 },
  { CaseMasterID: 10013, ActID: "IPC", SectionID: "IPC_379", ActOrderID: 1, SectionOrderID: 1 },
  { CaseMasterID: 10014, ActID: "IPC", SectionID: "IPC_302", ActOrderID: 1, SectionOrderID: 1 },
  { CaseMasterID: 10015, ActID: "BNS", SectionID: "BNS_103", ActOrderID: 1, SectionOrderID: 1 },
  { CaseMasterID: 10016, ActID: "IPC", SectionID: "IPC_326", ActOrderID: 1, SectionOrderID: 1 }
];

// Arrest Surrender
let arrestSurrenders = [
  {
    ArrestSurrenderID: 60001,
    CaseMasterID: 10001,
    ArrestSurrenderTypeID: 1, // Arrested
    ArrestSurrenderDate: "2024-03-14",
    ArrestSurrenderStateId: 1,
    ArrestSurrenderDistrictId: 101,
    PoliceStationID: 1001,
    IOID: 201,
    CourtID: 501,
    AccusedMasterID: 50001, // Karthik Raja
    IsAccused: true,
    IsComplainantAccused: false
  },
  {
    ArrestSurrenderID: 60002,
    CaseMasterID: 10005,
    ArrestSurrenderTypeID: 2, // Surrender in Court
    ArrestSurrenderDate: "2024-06-03",
    ArrestSurrenderStateId: 1,
    ArrestSurrenderDistrictId: 102,
    PoliceStationID: 1005,
    IOID: 205,
    CourtID: 503,
    AccusedMasterID: 50006, // Mohan Das
    IsAccused: true,
    IsComplainantAccused: false
  }
];

const chatHistory = [
  {
    id: 1,
    query: "Show criminal network for Karthik Raja",
    response: "Switching to the Link Analysis Graph and isolating the network for suspect \"Karthik Raja\".",
    timestamp: "2026-07-09T10:00:00.000Z"
  },
  {
    id: 2,
    query: "Explain the charges for the case 10001",
    response: "Zia parsed legal sections. Plotted legal breakdown details below.",
    timestamp: "2026-07-09T10:15:00.000Z"
  }
];

module.exports = {
  states,
  districts,
  unitTypes,
  units,
  ranks,
  designations,
  employees,
  casteMaster,
  religionMaster,
  occupationMaster,
  caseStatusMaster,
  courts,
  crimeHeads,
  crimeSubHeads,
  acts,
  sections,
  caseMaster,
  complainantDetails,
  victimDetails,
  accusedDetails,
  actSectionAssociations,
  arrestSurrenders,
  chatHistory
};
