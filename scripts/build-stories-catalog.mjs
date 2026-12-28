import fs from "fs";
import path from "path";
import XLSX from "xlsx";

const defaultCandidates = [
  process.env.FAZAA_STORIES_XLSX,
  path.resolve("Fazaa_Stories.xlsx"),
  path.resolve(
    "c:\\Users\\a.attallah\\OneDrive - Tatweer\\Desktop\\Demo-Fazaa 2411\\After Demo\\Fazaa_all_user_Stories_and_test_cases.xlsx"
  ),
].filter(Boolean);
const EXCEL_PATH = process.argv[2] || defaultCandidates.find((candidate) => fs.existsSync(candidate));

if (!EXCEL_PATH || !fs.existsSync(EXCEL_PATH)) {
  throw new Error(
    "Workbook not found. Pass its path as the first argument or set FAZAA_STORIES_XLSX."
  );
}
const OUT_PATH = path.resolve(
  process.cwd(),
  "src",
  "data",
  "fazaaStoriesCatalog.json"
);

function normalizePersona(description, storyId, moduleTag) {
  const m = String(description || "").match(/^As an?\s+([^,]+),/i);
  const raw = m ? m[1].trim() : "";
  const lower = raw.toLowerCase();

  if (
    lower.includes("merchant admin") ||
    lower.includes("company that wants to become a merchant") ||
    lower.includes("company that sent a join request")
  ) {
    return {
      id: "persona-merchant-admin",
      nameEn: "Merchant Admin (MPP)",
      nameAr: "مسؤول التاجر (بوابة الشركاء)",
      portal: "MPP · Partners Portal",
    };
  }
  if (lower.includes("merchant branch user") || lower.includes("cashier")) {
    return {
      id: "persona-branch-cashier",
      nameEn: "Merchant Branch User / Cashier",
      nameAr: "مستخدم فرع التاجر / الكاشير",
      portal: "MPP · Partners Portal",
    };
  }
  if (lower.includes("beneficial entity admin")) {
    return {
      id: "persona-beneficial-admin",
      nameEn: "Beneficial Entity Admin (BPP)",
      nameAr: "مسؤول الجهة المستفيدة (بوابة الشركاء)",
      portal: "BPP · Partners Portal",
    };
  }
  if (lower.includes("partner admin") || lower.includes("partner user")) {
    return {
      id: "persona-partner-shared",
      nameEn: "Partner Admin / User (BPP & MPP)",
      nameAr: "مستخدم / مسؤول الشريك (مشترك)",
      portal: "PP · Partners Portal",
    };
  }
  if (lower.includes("kam")) {
    return {
      id: "persona-kam",
      nameEn: "Key Account Manager (KAM)",
      nameAr: "مدير الحسابات الرئيسية (KAM)",
      portal: "FU · Fazaa Unified",
    };
  }
  if (lower.includes("membership & gov")) {
    return {
      id: "persona-membership-team",
      nameEn: "Membership & Gov. Relationship Team",
      nameAr: "فريق العضويات والعلاقات الحكومية",
      portal: "FU · Fazaa Unified",
    };
  }
  if (lower.includes("finance")) {
    return {
      id: "persona-finance",
      nameEn: "Finance Team",
      nameAr: "الفريق المالي",
      portal: "FU · Fazaa Unified",
    };
  }
  if (lower.includes("legal")) {
    return {
      id: "persona-legal",
      nameEn: "Legal Team",
      nameAr: "الفريق القانوني",
      portal: "FU · Fazaa Unified",
    };
  }
  if (lower.includes("media")) {
    return {
      id: "persona-media",
      nameEn: "Media & Marketing Team",
      nameAr: "فريق الإعلام والتسويق",
      portal: "FU · Fazaa Unified",
    };
  }
  if (lower.includes("support agent")) {
    return {
      id: "persona-support",
      nameEn: "Customer Support Agent",
      nameAr: "موظف خدمة العملاء والدعم",
      portal: "FU · Fazaa Unified",
    };
  }
  if (lower.includes("merchant affairs")) {
    return {
      id: "persona-sales",
      nameEn: "Merchant Affairs Team (Sales)",
      nameAr: "فريق شؤون التجار (المبيعات)",
      portal: "FU · Fazaa Unified",
    };
  }
  if (lower.includes("management")) {
    return {
      id: "persona-management",
      nameEn: "Executive Management",
      nameAr: "الإدارة التنفيذية",
      portal: "FU · Fazaa Unified",
    };
  }
  if (lower.includes("administrator") || lower.includes("superadmin")) {
    return {
      id: "persona-admin",
      nameEn: "Fazaa System Administrator",
      nameAr: "مدير النظام (Fazaa Admin)",
      portal: "FU · Fazaa Unified",
    };
  }
  if (lower.includes("fazaa staff") || lower.includes("fazaa team")) {
    return {
      id: "persona-fazaa-staff",
      nameEn: "Fazaa Staff (Multi-Role)",
      nameAr: "موظفو فزعة (متعدد الأدوار)",
      portal: "FU · Fazaa Unified",
    };
  }
  if (
    lower.includes("member") ||
    lower.includes("employee") ||
    lower.includes("person") ||
    lower.includes("family") ||
    lower.includes("senior citizen") ||
    lower.includes("event participant") ||
    lower.includes("initiative")
  ) {
    return {
      id: "persona-member",
      nameEn: "Fazaa Member / Public User",
      nameAr: "عضو فزعة / مستخدم الموقع",
      portal: "WS · Fazaa Website & App",
    };
  }
  if (storyId?.startsWith("US-BPP")) {
    return {
      id: "persona-beneficial-admin",
      nameEn: "Beneficial Entity Admin (BPP)",
      nameAr: "مسؤول الجهة المستفيدة (بوابة الشركاء)",
      portal: "BPP · Partners Portal",
    };
  }
  if (storyId?.startsWith("US-MPP")) {
    return {
      id: "persona-merchant-admin",
      nameEn: "Merchant Admin (MPP)",
      nameAr: "مسؤول التاجر (بوابة الشركاء)",
      portal: "MPP · Partners Portal",
    };
  }
  return {
    id: "persona-fazaa-staff",
    nameEn: `Fazaa Staff (${moduleTag || "General"})`,
    nameAr: "موظف فزعة",
    portal: "FU · Fazaa Unified",
  };
}

function splitBullets(val) {
  return String(val || "")
    .split(/\r?\n/)
    .map((s) => s.replace(/^[•\-–*]\s*/, "").trim())
    .filter(Boolean);
}

const wb = XLSX.readFile(EXCEL_PATH);
const storyRows = XLSX.utils.sheet_to_json(wb.Sheets["User Stories"], {
  defval: "",
});
const tcRows = XLSX.utils.sheet_to_json(wb.Sheets["Test Cases"], { defval: "" });
const ruleRows = XLSX.utils.sheet_to_json(wb.Sheets["Rules"], { defval: "" });

const tcByStory = new Map();
for (const row of tcRows) {
  const sid = String(row["Story"] || "").trim();
  if (!sid) continue;
  const list = tcByStory.get(sid) || [];
  list.push({
    id: String(row["Test case ID"] || "").trim(),
    title: String(row["Test case"] || row["Acceptance criterion"] || "").trim(),
    type: String(row["Type"] || "Positive").trim(),
    precondition: String(row["Precondition"] || "").trim(),
    steps: String(row["Steps"] || row["Action"] || "").trim(),
    expected: String(row["Expected result"] || "").trim(),
  });
  tcByStory.set(sid, list);
}

const rules = ruleRows
  .filter((r) => String(r["Rule ID"] || "").trim())
  .map((r) => ({
    id: String(r["Rule ID"] || "").trim(),
    text: String(
      r["Rule text (the only wording used in the stories)"] || ""
    ).trim(),
    source: String(r["Source"] || "").trim(),
    status: String(r["Status against the SRS"] || "").trim(),
    stories: String(r["Stories that use it"] || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  }));

let currentEpic = "";
let currentFeature = "";
let currentFeatureDesc = "";

const stories = [];
const personaMap = new Map();
const epicSet = new Set();
const moduleSet = new Set();

for (const row of storyRows) {
  const type = String(row["Work Item Type"] || "").trim();
  if (type === "Epic") {
    currentEpic = String(row["EpicTitle"] || "").trim();
    if (currentEpic) epicSet.add(currentEpic);
    continue;
  }
  if (type === "Feature") {
    currentFeature = String(row["Feature Title"] || "").trim();
    currentFeatureDesc = String(row["Description"] || "").trim();
    continue;
  }
  if (type !== "User Story") continue;

  const storyId = String(row["User Story ID"] || "").trim();
  if (!storyId) continue;
  const moduleTag = String(row["Tags"] || "M12").trim();
  moduleSet.add(moduleTag);

  const desc = String(row["Description"] || "").trim();
  const persona = normalizePersona(desc, storyId, moduleTag);

  if (!personaMap.has(persona.id)) {
    personaMap.set(persona.id, { ...persona, storyCount: 0, modules: [] });
  }
  const pEntry = personaMap.get(persona.id);
  pEntry.storyCount += 1;
  if (!pEntry.modules.includes(moduleTag)) pEntry.modules.push(moduleTag);

  const rawRuleLines = splitBullets(row["Business Rules"]);
  const ruleIds = Array.from(
    new Set(
      rawRuleLines
        .map((l) => l.match(/^([A-Z0-9-]+\s?[A-Z0-9]*):/)?.[1]?.trim())
        .filter(Boolean)
    )
  );

  stories.push({
    storyId,
    title: String(row["User Story Title"] || "").trim(),
    epic: currentEpic,
    feature: currentFeature,
    featureFlow: currentFeatureDesc,
    moduleTag,
    personaId: persona.id,
    personaNameEn: persona.nameEn,
    personaNameAr: persona.nameAr,
    portal: persona.portal,
    description: desc,
    businessContext: String(row["Business Context"] || "").trim(),
    inScope: splitBullets(row["In Scope"]),
    outScope: splitBullets(row["Out Scope"]),
    businessRules: rawRuleLines,
    ruleIds,
    validations: splitBullets(row["Validations"]),
    acceptanceCriteria: splitBullets(row["Acceptance Criteria"]),
    dependsOn: splitBullets(row["Depends on"]),
    related: String(row["Related"] || "").trim(),
    testCases: tcByStory.get(storyId) || [],
    origin: "excel_updated",
  });
}

const liveDiscoveries = [
  {
    storyId: "LIVE-WS-01",
    title: "Fazaa Amakin — Hotels, Resorts & Holiday Homes Booking",
    epic: "Live Site Discoveries (Observed on Running System)",
    feature: "L1 Live Website Modules (Port 4500 / WS API 5300)",
    featureFlow:
      "WS Public (/amakin): Search destination & dates > Select property > Member booking & payment > Manage/Cancel booking.",
    moduleTag: "LIVE-WS",
    personaId: "persona-member",
    personaNameEn: "Fazaa Member / Public User",
    personaNameAr: "عضو فزعة / مستخدم الموقع",
    portal: "WS · Fazaa Website (4500)",
    description:
      "As a Fazaa Member, I want to search hotels, resorts, and holiday homes in Fazaa Amakin, enter guest details, pay online, and manage bookings directly on the Fazaa Website.",
    businessContext:
      "Observed live on http://localhost:4500/amakin and WS API (/ws/amakin + Member Amakin bookings). Includes destination filters and property types (Hotels, Resorts, Holiday homes).",
    inScope: [
      "Search by destination, check-in/out dates, guests & rooms",
      "Filter by Hotels, Resorts, Holiday homes",
      "Member booking flow: book, guest details, pay, cancel (WsAmakin)",
    ],
    outScope: ["Third-party GDS inventory management"],
    businessRules: [
      "LIVE-AMK-01: Member benefit rates apply to active Fazaa memberships.",
    ],
    ruleIds: ["LIVE-AMK-01"],
    validations: [
      "Valid check-in/check-out date range and active membership required for member rates.",
    ],
    acceptanceCriteria: [
      "Member can browse Amakin properties on /amakin and complete booking through Member Amakin APIs.",
    ],
    dependsOn: [],
    related: "Live Inspection: http://localhost:4500/amakin & WS API 5300",
    testCases: [],
    origin: "live_discovery",
    liveUrl: "http://localhost:4500/amakin",
  },
  {
    storyId: "LIVE-WS-02",
    title: "Fazaa Stores — Grocery E-Commerce, Delivery & Branch Pickup",
    epic: "Live Site Discoveries (Observed on Running System)",
    feature: "L1 Live Website Modules (Port 4500 / WS API 5300)",
    featureFlow:
      "WS Public (/stores): Browse 2,000+ grocery products > Add to cart > Choose same-day delivery or 2-hour branch pickup > Checkout & track order.",
    moduleTag: "LIVE-WS",
    personaId: "persona-member",
    personaNameEn: "Fazaa Member / Public User",
    personaNameAr: "عضو فزعة / مستخدم الموقع",
    portal: "WS · Fazaa Website (4500)",
    description:
      "As a Fazaa Member, I want to shop 2,000+ products in Fazaa Stores with cart management, same-day Abu Dhabi delivery or 2-hour branch pickup, and online checkout.",
    businessContext:
      "Observed live on http://localhost:4500/stores with WsStores gateway endpoints and Member Stores cart/checkout/orders.",
    inScope: [
      "Category & product catalog browsing (2,000+ items)",
      "Location selector + live cart badge",
      "Same-day delivery or 2-hour branch pickup + order history",
    ],
    outScope: ["Warehouse ERP inventory sync"],
    businessRules: ["LIVE-STR-01: Fazaa member pricing applies at checkout."],
    ruleIds: ["LIVE-STR-01"],
    validations: ["Delivery address or pickup branch required before checkout."],
    acceptanceCriteria: [
      "Member can add items to Fazaa Stores cart and complete checkout.",
    ],
    dependsOn: [],
    related: "Live Inspection: http://localhost:4500/stores & WS API 5300",
    testCases: [],
    origin: "live_discovery",
    liveUrl: "http://localhost:4500/stores",
  },
  {
    storyId: "LIVE-CARS-01",
    title:
      "Fazaa Cars End-to-End — Long-Term Lease, Daily Rent, Used Cars & Maintenance",
    epic: "Live Site Discoveries (Observed on Running System)",
    feature:
      "L2 Live Cars Portal & Speed Stand-In API (Port 4500/cars & Cars API 5400)",
    featureFlow:
      "WS (/cars): Browse Lease/Daily/Used vehicles > Submit request & upload docs > FU Cars Staff (FuCars + Cars API 5400): Approve, create contract, track instalments, violations & maintenance.",
    moduleTag: "M06",
    personaId: "persona-member",
    personaNameEn: "Fazaa Member / Public User",
    personaNameAr: "عضو فزعة / مستخدم الموقع",
    portal: "WS (4500/cars) + Cars API (5400) + FU",
    description:
      "As a Fazaa Member and Cars Staff, I want end-to-end car lease, daily rental, used car purchase, and maintenance workflows synchronized with the Cars API (Speed stand-in).",
    businessContext:
      "Observed live on http://localhost:4500/cars (8 live vehicles across Audi, Geely, Mercedes-Benz, MG, Nissan, Toyota) backed by Cars API on port 5400 (Vehicles, Customers, Requests, Contracts, Events) and FuCars endpoints on FU API 5200.",
    inScope: [
      "Public & Member browsing: Long-term lease, Used cars, Daily rent, Car maintenance",
      "Request lifecycle: submit, ask-documents, approve, reject, contract, activate, cancel",
      "Contract tracking: instalments (:paid), traffic violations, maintenance records, event sync feed",
    ],
    outScope: ["External RTA traffic fine payment gateway"],
    businessRules: [
      "M01-BR-14: Membership linked to a car contract keeps its membership number.",
    ],
    ruleIds: ["M01-BR-14"],
    validations: [
      "Required documents must be verified before activating a car contract.",
    ],
    acceptanceCriteria: [
      "Vehicle status updates in Cars API 5400 sync to FU and Website catalog; instalments and violations show under My Car Requests.",
    ],
    dependsOn: ["US-M01-41 Keep the number of a membership linked to a service"],
    related:
      "Live Inspection: http://localhost:4500/cars & Cars API http://localhost:5400/swagger",
    testCases: [],
    origin: "live_discovery",
    liveUrl: "http://localhost:4500/cars",
  },
  {
    storyId: "LIVE-FU-01",
    title: "Event Gate Admission Scanner & Waiting List Management",
    epic: "Live Site Discoveries (Observed on Running System)",
    feature: "L3 Live FU Operational Modules (FU API 5200)",
    featureFlow:
      "WS (/events): Member registers or joins waiting list > Receives QR ticket > FU Gate Staff (FuGate): Scan QR (/fu/gate/{eventId}/scan) and admit attendee (:admit).",
    moduleTag: "M15",
    personaId: "persona-fazaa-staff",
    personaNameEn: "Fazaa Staff (Multi-Role)",
    personaNameAr: "موظفو فزعة (متعدد الأدوار)",
    portal: "FU · Fazaa Unified (4400 / 5200) + WS (4500/events)",
    description:
      "As a Gate Staff member, I want to scan event QR tickets, look up attendees, and admit guests at the gate while members join waiting lists for sold-out events.",
    businessContext:
      "Observed live on http://localhost:4500/events (Sold out waiting list, paid & free events) and FU API 5200 FuGate & FuEvents controllers.",
    inScope: [
      "Event waiting list on sold-out events & complimentary tickets",
      "Gate QR scan (/fu/gate/{eventId}/scan), ticket lookup & admission (:admit)",
      "Event QR registration links for member acquisition",
    ],
    outScope: ["Physical turnstile hardware drivers"],
    businessRules: [
      "M01-BR-01: An event ticket never creates a membership by itself.",
    ],
    ruleIds: ["M01-BR-01"],
    validations: [
      "Already-admitted or invalid ticket QR codes are refused at the gate.",
    ],
    acceptanceCriteria: [
      "Gate staff can scan and admit valid tickets; duplicate scans are rejected.",
    ],
    dependsOn: ["US-M01-15 Register from an event"],
    related: "Live Inspection: http://localhost:4500/events & FU API 5200 (FuGate)",
    testCases: [],
    origin: "live_discovery",
    liveUrl: "http://localhost:4500/events",
  },
  {
    storyId: "LIVE-PP-01",
    title: "Membership Deals & Co-Branded Addenda with UAE PASS E-Sign",
    epic: "Live Site Discoveries (Observed on Running System)",
    feature: "L4 Live Partner Deals, E-Sign & POS Integration (PP 5100 / FU 5200)",
    featureFlow:
      "MPP: Propose co-branded Membership Deal & preview card > FU (MembershipDeals): Review & approve > Both parties sign addendum via UAE PASS Sign Simulator (INT-SIGN-01).",
    moduleTag: "M03",
    personaId: "persona-merchant-admin",
    personaNameEn: "Merchant Admin (MPP)",
    personaNameAr: "مسؤول التاجر (بوابة الشركاء)",
    portal: "PP (4300 / 5100) + FU (4400 / 5200)",
    description:
      "As a Merchant Admin and Fazaa KAM, I want to negotiate co-branded Membership Deals, preview co-branded membership cards, and sign agreements/addenda via the UAE PASS signing flow.",
    businessContext:
      "Observed live in FU API 5200 (MembershipDeals, FuSigning, UaePassSignSim INT-SIGN-01) and Partners Portal join/signing flow.",
    inScope: [
      "Co-branded / entity-specific Membership Deal proposals & card previews",
      "UAE PASS document signing simulator (INT-SIGN-01) callbacks for agreements, contracts & addenda",
      "External Partner POS API (INT-PAPI-01) with X-Api-Key rotation & revocation",
    ],
    outScope: ["Production UAE PASS PKI certificates (supplied by Fazaa)"],
    businessRules: [
      "INT-SIGN-01: Digital signing callbacks update contract/agreement signature state automatically.",
    ],
    ruleIds: ["INT-SIGN-01"],
    validations: ["Revoked API keys are immediately refused on POS endpoints."],
    acceptanceCriteria: [
      "Partner can initiate UAE PASS signing simulation and see signed status reflected in FU and PP.",
    ],
    dependsOn: [
      "US-MPP-06 Sign the contract",
      "US-MPP-19 Request integration access",
    ],
    related:
      "Live Inspection: Partners Portal 4300 & FU API 5200 (UaePassSignSim / MembershipDeals)",
    testCases: [],
    origin: "live_discovery",
    liveUrl: "http://localhost:4300/join",
  },
  {
    storyId: "LIVE-QA-01",
    title:
      "Live Website QA Finding — Unlocalized i18n Keys on Membership Page (Veterans Tier)",
    epic: "Live Site Discoveries (Observed on Running System)",
    feature: "L5 Live QA Observations & UX Polish",
    featureFlow:
      "WS (/membership): Inspect tier cards > Notice raw i18n keys rendered on the 4th tier card ('tier.veterans', 'plans.text.veterans', 'Choose {tier}').",
    moduleTag: "LIVE-QA",
    personaId: "persona-admin",
    personaNameEn: "Fazaa System Administrator",
    personaNameAr: "مدير النظام (Fazaa Admin)",
    portal: "WS · Fazaa Website (4500/membership)",
    description:
      "As a Product Owner / QA Reviewer, I want missing translation keys on the live Membership page ('tier.veterans', 'plans.text.veterans', 'Choose {tier}') localized cleanly in English and Arabic and confirmed against the Dynamic Membership Tiers requirement.",
    businessContext:
      "Directly observed while walking http://localhost:4500/membership: Silver (AED 159), Gold (AED 499), and Platinum (AED 849) render properly, while the 4th card displays raw translation keys ('tier.veterans', 'plans.text.veterans', 'Choose {tier}').",
    inScope: [
      "Add EN/AR translations for Veterans / Custom tier labels & CTA button interpolation",
      "Align with Dynamic Membership Tiers requirement (REQ-01) so new tiers load labels dynamically from database/CMS",
    ],
    outScope: ["Pricing approval for Veterans tier"],
    businessRules: [
      "QA-UI-01: No raw i18n key or template placeholder ({tier}) may appear in production UI.",
    ],
    ruleIds: ["QA-UI-01"],
    validations: [
      "Verify /membership renders clean localized text in both EN and AR.",
    ],
    acceptanceCriteria: [
      "All membership tier cards on /membership display localized titles, descriptions, and button labels with zero raw keys.",
    ],
    dependsOn: [],
    related: "Live Inspection: http://localhost:4500/membership (27 Dec 2026)",
    testCases: [],
    origin: "live_discovery",
    liveUrl: "http://localhost:4500/membership",
  },
];

for (const ld of liveDiscoveries) {
  stories.push(ld);
  epicSet.add(ld.epic);
  moduleSet.add(ld.moduleTag);
  if (personaMap.has(ld.personaId)) {
    const p = personaMap.get(ld.personaId);
    p.storyCount += 1;
    if (!p.modules.includes(ld.moduleTag)) p.modules.push(ld.moduleTag);
  }
}

const catalog = {
  generatedAt: new Date().toISOString(),
  stats: {
    excelStories: stories.filter((s) => s.origin === "excel_updated").length,
    liveDiscoveries: liveDiscoveries.length,
    totalStories: stories.length,
    totalTestCases: tcRows.length,
    totalRules: rules.length,
    totalPersonas: personaMap.size,
  },
  personas: Array.from(personaMap.values()).sort(
    (a, b) => b.storyCount - a.storyCount
  ),
  epics: Array.from(epicSet),
  modules: Array.from(moduleSet).sort(),
  rules,
  stories,
};

fs.writeFileSync(OUT_PATH, JSON.stringify(catalog, null, 2), "utf-8");
console.log("Generated catalog:", catalog.stats);
console.log(
  "Personas:",
  catalog.personas.map((p) => `${p.nameEn} (${p.storyCount})`).join(" | ")
);
