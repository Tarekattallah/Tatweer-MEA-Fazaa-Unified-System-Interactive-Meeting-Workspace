import {
  buildExecutiveReferenceScreens,
  DECK_SHOTS_MANIFEST,
  resolveWorkflowStepScreen,
} from "@/data/deckShotResolver";
import type { CatalogStory } from "@/lib/storyCatalog";
import type { LocalizedText, PresentationWorkflowStep, ScreenAttachment } from "@/types/meeting";

type DeckStep = [string, string, string, string, string, string, Record<string, unknown>?];
type DeckStory = {
  id: string;
  old?: string;
  area: string;
  name: string;
  tag?: string;
  description?: string;
  func?: string;
  input?: string;
  output?: string;
  inputs?: string[];
  personas?: string[];
  apps?: string[];
  section?: string;
  steps?: DeckStep[];
};
type DeckPersona = [string, string, string];
type DeckApp = { name: string; short: string };
type DeckSection = { key: string; name: string; why: string; stories: string[]; apps: string[] };
type DeckData = {
  APPS: Record<string, DeckApp>;
  PERSONAS: Record<string, DeckPersona>;
  SECTIONS: DeckSection[];
  W: DeckStory[];
};

// Customer-provided 28 Dec demo package (normalized into meeting snapshots).
// eslint-disable-next-line @typescript-eslint/no-require-imports
const deck = require("../../presentations/_build-scripts/data.js") as DeckData;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const arabicPartA = require("../../presentations/_build-scripts/i18n/part-a-ar.json") as { stories?: Record<string, ArabicStory> };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const arabicPartB = require("../../presentations/_build-scripts/i18n/part-b-ar.json") as { stories?: Record<string, ArabicStory>; mobileSteps?: [string, string, string][] };

type ArabicStory = {
  name?: string;
  tag?: string;
  description?: string;
  func?: string;
  input?: string;
  output?: string;
  inputs?: string[];
  steps?: [string, string, string][];
};
type ArabicSection = { name?: string; why?: string };

const arabicStories = { ...(arabicPartA.stories || {}), ...(arabicPartB.stories || {}) };
const arabicPersonas = (arabicPartA as { personas?: Record<string, [string, string, string]> }).personas || {};
const arabicSections = (arabicPartA as { sections?: Record<string, ArabicSection> }).sections || {};
// W18 is stored in the package's separate mobile manual.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const mobileSteps = require("../../presentations/_build-scripts/mobile-steps.js") as DeckStep[];

type InputAsset = {
  path: string;
  titleEn: string;
  titleAr: string;
  captionEn: string;
  captionAr: string;
};

const inputAssetsByStoryShot: Record<string, Record<string, InputAsset[]>> = {
  W03: {
    "fu/e-new-entity": [{
      path: "/presentation-inputs/w03-entity-logo-al-noor.png",
      titleEn: "Entity logo — Al Noor Health Group",
      titleAr: "شعار الجهة — مجموعة النور الصحية",
      captionEn: "Input asset supplied for the Beneficial Entity Onboarding story.",
      captionAr: "ملف إدخال مرفق بقصة انضمام الجهة المستفيدة.",
    }],
  },
  W07: {
    "pp/b_settings_profile": [{
      path: "/presentation-inputs/w07-company-logo-golden-dunes.png",
      titleEn: "Company logo — Golden Dunes Hospitality",
      titleAr: "شعار الشركة — Golden Dunes Hospitality",
      captionEn: "Input asset used while updating the partner profile.",
      captionAr: "ملف إدخال يستخدم أثناء تحديث ملف الشريك.",
    }],
  },
  W08: {
    "pp/j_company": [{
      path: "/presentation-inputs/w08-company-logo-oasis.png",
      titleEn: "Company logo — Oasis Fitness Club",
      titleAr: "شعار الشركة — نادي Oasis Fitness",
      captionEn: "Input asset supplied in the merchant join request.",
      captionAr: "ملف إدخال مرفق بطلب انضمام التاجر.",
    }],
  },
  W10: {
    "new:mpp-offer-media": [1, 2, 3, 4].map((n) => ({
      path: `/presentation-inputs/w10-offer-image-${n}.jpg`,
      titleEn: `Offer image ${n} — Golden Dunes Hospitality`,
      titleAr: `صورة العرض ${n} — Golden Dunes Hospitality`,
      captionEn: "Input asset for the offer media-design and approval step.",
      captionAr: "ملف إدخال لخطوة تصميم Media واعتماد العرض.",
    })),
  },
  W12: {
    "ws/mem-receipt": [{
      path: "/presentation-inputs/w12-purchase-receipt.jpg",
      titleEn: "Purchase receipt — Dunes Kitchen",
      titleAr: "إيصال الشراء — Dunes Kitchen",
      captionEn: "Sample receipt attached to the branch-use and partner API story.",
      captionAr: "إيصال عينة مرفق بقصة الاستخدام في الفرع وواجهة الشركاء.",
    }],
  },
  W13: {
    "fu/cms-media-site": [{
      path: "/presentation-inputs/w13-news-picture.jpg",
      titleEn: "News picture — Winter offers",
      titleAr: "صورة الخبر — عروض الشتاء",
      captionEn: "Input asset for the website-content publishing step.",
      captionAr: "ملف إدخال لخطوة نشر محتوى الموقع.",
    }],
  },
  W22: {
    "fu/n-event-new": [{
      path: "/presentation-inputs/w22-event-banner.jpg",
      titleEn: "Event banner — Ramadan iftar gathering",
      titleAr: "صورة الفعالية — تجمع إفطار رمضان",
      captionEn: "Input asset for the event creation and gate-admission story.",
      captionAr: "ملف إدخال لقصة إنشاء الفعالية والدخول من البوابة.",
    }],
  },
  W24: {
    "ws/mem-new-ticket": [{
      path: "/presentation-inputs/w24-ticket-attachment.jpg",
      titleEn: "Ticket attachment — order screenshot",
      titleAr: "مرفق التذكرة — لقطة الطلب",
      captionEn: "Sample attachment for the member support-ticket story.",
      captionAr: "مرفق عينة لقصة تذكرة دعم العضو.",
    }],
  },
};

const localized = (en: string | undefined, ar: string | undefined): LocalizedText => ({
  en: en || "",
  ar: ar || en || "",
});

const appLabel = (appId: string, lang: "en" | "ar") => {
  const app = deck.APPS[appId];
  if (!app) return appId;
  const names: Record<string, string> = {
    FU: "فزعة الموحّد",
    BPP: "بوابة الشركاء المستفيدين",
    MPP: "بوابة الشركاء التجار",
    PWS: "موقع فزعة العام",
    MWS: "منطقة الأعضاء في موقع فزعة",
    APP: "تطبيق فزعة",
    CMS: "إدارة محتوى الموقع",
    API: "واجهة برمجة الشركاء",
    CARS: "فزعة للسيارات",
  };
  return `${lang === "ar" ? names[appId] || app.name : app.name} (${app.short})`;
};

function buildInputScreens(storyId: string, shot: string, stepIndex: number): ScreenAttachment[] {
  return (inputAssetsByStoryShot[storyId]?.[shot] || []).map((asset, assetIndex) => ({
    id: `input-${storyId.toLowerCase()}-${stepIndex + 1}-${assetIndex + 1}`,
    imageUrl: asset.path,
    kind: "input",
    title: localized(asset.titleEn, asset.titleAr),
    caption: localized(asset.captionEn, asset.captionAr),
    portal: `Presentation input · ${storyId}`,
    badge: localized("Presentation input", "ملف إدخال للعرض"),
  }));
}

function buildDeckStory(story: DeckStory): CatalogStory {
  const ar = arabicStories[story.id] || {};
  const sourceSteps = story.steps?.length ? story.steps : story.id === "W18" ? mobileSteps : [];
  const stepsAr = story.id === "W18" ? ((arabicPartB as { mobileSteps?: [string, string, string][] }).mobileSteps || []) : (ar.steps || []);

  const screenshots: ScreenAttachment[] = [];
  const screenByUrl = new Map<string, ScreenAttachment>();

  const registerScreen = (screen: ScreenAttachment): ScreenAttachment => {
    const existing = screenByUrl.get(screen.imageUrl);
    if (existing) return existing;
    screenByUrl.set(screen.imageUrl, screen);
    screenshots.push(screen);
    return screen;
  };

  const presentationSteps: PresentationWorkflowStep[] = sourceSteps.map((raw, index) => {
    const [shot, personaId, appId, title, action, result] = raw;
    const translated = stepsAr[index];
    const titleAr = translated?.[0] || title;
    const actionAr = translated?.[1] || action;
    const resultAr = translated?.[2] || result;
    const persona = deck.PERSONAS[personaId];
    const actorEn = persona?.[0] || personaId;

    const resolvedScreen = resolveWorkflowStepScreen(
      shot,
      `deck-shot-${story.id.toLowerCase()}-${index + 1}`,
      localized(title, titleAr)
    );
    const registeredScreen = resolvedScreen ? registerScreen(resolvedScreen) : undefined;

    const inputScreens = buildInputScreens(story.id, shot, index).map(registerScreen);
    // Prefer the real portal screen as primary step evidence (never replace a portal screen with a small input logo!)
    const evidence = registeredScreen || inputScreens[0];

    return {
      id: `deck-${story.id.toLowerCase()}-${index + 1}`,
      actor: actorEn,
      system: appLabel(appId, "en"),
      title: localized(title, titleAr),
      description: localized(`${action}${result ? ` Result: ${result}` : ""}`, `${actionAr}${resultAr ? ` النتيجة: ${resultAr}` : ""}`),
      badge: localized(`Step ${index + 1} · ${appId}`, `الخطوة ${index + 1} · ${appId}`),
      sourceShot: shot,
      sourceResult: localized(result, resultAr),
      linkedScreenId: evidence?.id,
      screenNote: evidence
        ? evidence.kind === "input"
          ? localized(`Presentation input for ${shot}`, `ملف إدخال للعرض في خطوة ${shot}`)
          : localized(`Portal screen: ${evidence.title.en}`, `شاشة البوابة: ${evidence.title.ar}`)
        : undefined,
    };
  });

  const personaId = story.personas?.[0] || "fazaa-staff";
  const persona = deck.PERSONAS[personaId];
  const arabicPersona = arabicPersonas[personaId];
  const apps = story.apps || [];
  const section = deck.SECTIONS.find((candidate) => candidate.stories.includes(story.id));
  const arabicSection = section ? arabicSections[section.key] : undefined;
  const storyInput = localized(story.input, ar.input);
  const storyOutput = localized(story.output, ar.output);

  return {
    storyId: story.id,
    title: story.name,
    titleAr: ar.name || story.name,
    epic: story.area,
    feature: story.name,
    featureFlow: presentationSteps.map((step) => `${step.title.en}: ${step.description.en}`).join(" > "),
    packageKey: `deck-${section?.key || "other"}`,
    packageTitleEn: section?.name || story.area,
    packageTitleAr: arabicSection?.name || section?.name || story.area,
    packageSubtitleEn: section?.why || story.area,
    packageSubtitleAr: arabicSection?.why || section?.why || story.area,
    moduleTag: apps.join(" · ") || "FU",
    personaId: `deck-persona-${personaId}`,
    personaNameEn: persona?.[0] || personaId,
    personaNameAr: arabicPersona?.[0] || persona?.[0] || personaId,
    portal: apps.join(" · "),
    description: story.description || story.tag || story.name,
    descriptionAr: ar.description || ar.tag || ar.name || story.name,
    businessContext: `${story.area}. ${story.func || "Fazaa delivery team"}. ${story.tag || ""}`.trim(),
    businessContextAr: `${ar.name || story.area}. ${ar.func || story.func || "فريق فزعة"}. ${ar.tag || story.tag || ""}`.trim(),
    inScope: [storyInput.en, storyOutput.en, ...(story.inputs || [])].filter(Boolean),
    outScope: ["Real payment", "Real invitation or external notification", "Irreversible deletion"],
    businessRules: ["Each role sees only the permissions granted to that role.", "FU is the source of truth for partner requests and approval results.", "Only approved/published states are visible to members."],
    ruleIds: [],
    validations: ["Confirm the current role and visible menu before acting.", "Use only the sample data named in the presentation package.", "Confirm the handoff and final state after the step."],
    acceptanceCriteria: [storyOutput.en || story.name, `${presentationSteps.length} ordered presentation steps are available.`, "The flow can be repeated without using production data."],
    dependsOn: [],
    related: apps.join(" → "),
    testCases: [{
      id: `TC-${story.id}`,
      title: story.name,
      type: "presentation_walkthrough",
      precondition: `Use the named demo persona${persona ? ` ${persona[0]}` : ""} and test data only.`,
      steps: presentationSteps.map((step, index) => `${index + 1}. ${step.title.en}: ${step.description.en}`).join("; "),
      expected: story.output || story.name,
    }],
    origin: "live_discovery",
    sourceLabel: "Fazaa 28 Dec Presentation Package (FU + PP + WS Manuals v1.3)",
    sourceRefs: ["Fazaa-Unified-FU-Demo-and-Manual.pptx", "Fazaa-Partners-Portal-Demo-and-Manual.pptx", "Fazaa-Website-Demo-and-Manual.pptx", `Walkthrough ${story.id}`],
    presentationSteps,
    presentationScreenshots: screenshots,
  };
}

function buildDeckReferenceStory(): CatalogStory {
  const curated = buildExecutiveReferenceScreens();
  const screenshots: ScreenAttachment[] = curated.map((item) => item.screen);
  const presentationSteps: PresentationWorkflowStep[] = curated.map((item, index) => ({
    id: `deck-reference-${index + 1}`,
    actor: item.actor,
    system: item.system,
    title: item.stepTitle,
    description: item.stepDesc,
    badge: localized(`App ${index + 1}`, `تطبيق ${index + 1}`),
    sourceShot: item.shotKey,
    linkedScreenId: item.screen.id,
    screenNote: item.stepDesc,
  }));

  return {
    storyId: "DECK-REFERENCE",
    title: "Presentation Overview & Reference",
    titleAr: "ملخص ودليل العرض التقديمي",
    epic: "Fazaa Unified Ecosystem Manuals",
    feature: "Presentation Overview & Reference",
    featureFlow: presentationSteps.map((step) => step.title.en).join(" > "),
    packageKey: "deck-reference",
    packageTitleEn: "Presentation Overview & Reference",
    packageTitleAr: "ملخص ودليل العرض التقديمي",
    packageSubtitleEn: "Visual system tour across FU, Partners Portal (BPP/MPP), Website & Mobile App",
    packageSubtitleAr: "جولة مرئية موحّدة عبر فزعة الموحّد وبوابة الشركاء والموقع وتطبيق الهاتف",
    moduleTag: "PRESENTATION",
    personaId: "deck-reference",
    personaNameEn: "Presenter",
    personaNameAr: "مقدم العرض",
    portal: "FU · BPP · MPP · Website · Mobile",
    description: "Real high-resolution portal overview captures extracted from the supplied FU, Partners Portal, and Website manuals.",
    descriptionAr: "لقطات شاشة حقيقية عالية الدقة للأنظمة الأربعة مستخرجة مباشرة من أدلة فزعة الموحّد وبوابة الشركاء والموقع.",
    businessContext: "Start the presentation with a quick visual overview of every Fazaa portal (FU Staff, Beneficial & Merchant Portals, Public & Member Website, Mobile App, Arabic RTL & Dark Mode) before walking through each role-based workflow.",
    businessContextAr: "ابدأ العرض بجولة مرئية سريعة على جميع بوابات فزعة (لوحة الموظفين، بوابة الجهات والتجار، الموقع العام ومنطقة الأعضاء، التطبيق، والوضع العربي والداكن) قبل استعراض مسارات كل دور.",
    inScope: [
      "Fazaa Unified (FU) Staff Home Inbox",
      "Beneficial Partner Portal (BPP) & Merchant Partner Portal (MPP)",
      "Fazaa Public Website, Member Area & Mobile App",
      "Arabic RTL & Dark Mode visual reference",
    ],
    outScope: ["Live production mutations", "Real payments or external notifications"],
    businessRules: [
      "Every reference screen is an authentic portal capture from the supplied manuals (template logos excluded).",
      "Each workflow step across W01–W25 links directly to its corresponding portal screen.",
    ],
    ruleIds: [],
    validations: [
      "Confirm all 4 portals (FU, BPP/MPP, Website, Mobile) render cleanly in the gallery.",
      "Use the workflow step buttons to spotlight each portal screen in order.",
    ],
    acceptanceCriteria: [
      `${screenshots.length} real multi-portal overview screens are available with zero placeholder logos.`,
      `${presentationSteps.length} ordered walkthrough steps link directly to their matching portal captures.`,
    ],
    dependsOn: [],
    related: "FU + Partners Portal + Website Manuals v1.3 (28 Dec 2026)",
    testCases: [{
      id: "TC-DECK-REFERENCE",
      title: "Review multi-portal presentation overview",
      type: "presentation_reference",
      precondition: "Open the Full FU, Beneficial & Merchant Audit Presentation meeting.",
      steps: presentationSteps.map((step, index) => `${index + 1}. ${step.title.en}`).join("; "),
      expected: "Every portal overview capture is displayed cleanly and synced to its workflow step.",
    }],
    origin: "live_discovery",
    sourceLabel: "Fazaa Unified + Partners Portal + Website Manuals v1.3 · 28 December 2026",
    sourceRefs: [
      "Fazaa-Unified-FU-Demo-and-Manual.pptx",
      "Fazaa-Partners-Portal-Demo-and-Manual.pptx",
      "Fazaa-Website-Demo-and-Manual.pptx",
    ],
    presentationSteps,
    presentationScreenshots: screenshots,
  };
}

export const TODAY_DEMO_REFERENCE_STORY = buildDeckReferenceStory();
export const TODAY_DEMO_STORIES: CatalogStory[] = deck.W.map(buildDeckStory);

export const TODAY_DEMO_PACKAGE_STATS = {
  stories: TODAY_DEMO_STORIES.length,
  slides: 240,
  embeddedImages: DECK_SHOTS_MANIFEST.length,
  officialWalkthroughs: 3,
  beneficialPermissions: 13,
  merchantPermissions: 13,
  version: "1.3",
};
