import rawCatalog from "@/data/fazaaStoriesCatalog.json";
import { matchScreenshotsForStory } from "@/data/liveScreenshots";
import type {
  MasterRequirement,
  MasterTopic,
  MeetingAgendaItem,
  StoryTestCase,
  WorkflowStep,
} from "@/types/meeting";
import type { PresentationWorkflowStep } from "@/types/meeting";

export interface CatalogPersona {
  id: string;
  nameEn: string;
  nameAr: string;
  portal: string;
  storyCount: number;
  modules: string[];
}

export interface CatalogRule {
  id: string;
  text: string;
  source: string;
  status: string;
  stories: string[];
}

export interface CatalogStory {
  storyId: string;
  title: string;
  titleAr?: string;
  epic: string;
  feature: string;
  featureFlow: string;
  packageKey?: string;
  packageTitleEn?: string;
  packageTitleAr?: string;
  packageSubtitleEn?: string;
  packageSubtitleAr?: string;
  moduleTag: string;
  personaId: string;
  personaNameEn: string;
  personaNameAr: string;
  portal: string;
  description: string;
  descriptionAr?: string;
  businessContext: string;
  businessContextAr?: string;
  inScope: string[];
  outScope: string[];
  businessRules: string[];
  ruleIds: string[];
  validations: string[];
  acceptanceCriteria: string[];
  dependsOn: string[];
  related: string;
  testCases: StoryTestCase[];
  origin: "excel_updated" | "live_discovery";
  liveUrl?: string;
  sourceLabel?: string;
  sourceRefs?: string[];
  presentationSteps?: PresentationWorkflowStep[];
  presentationScreenshots?: MasterRequirement["screenshots"];
}

export interface FazaaStoriesCatalog {
  generatedAt: string;
  stats: {
    excelStories: number;
    liveDiscoveries: number;
    totalStories: number;
    totalTestCases: number;
    totalRules: number;
    totalPersonas: number;
  };
  personas: CatalogPersona[];
  epics: string[];
  modules: string[];
  rules: CatalogRule[];
  stories: CatalogStory[];
}

export const FAZAA_STORIES_CATALOG = rawCatalog as FazaaStoriesCatalog;

const ACCENTS: MasterTopic["accent"][] = [
  "blue",
  "cyan",
  "gold",
  "emerald",
  "indigo",
  "amber",
];

function inferStepActorAndSystem(stepText: string, fallbackActor: string, fallbackPortal: string) {
  const lower = stepText.toLowerCase();
  if (lower.startsWith("ws") || lower.includes("website") || lower.includes("member")) {
    return { actor: "Member / WS", system: "Fazaa Website (4500)" };
  }
  if (lower.startsWith("mpp") || lower.includes("merchant")) {
    return { actor: "Merchant (MPP)", system: "Partners Portal (4300)" };
  }
  if (lower.startsWith("bpp") || lower.includes("entity")) {
    return { actor: "Entity Admin (BPP)", system: "Partners Portal (4300)" };
  }
  if (lower.includes("finance")) {
    return { actor: "Finance Team", system: "Fazaa Unified (4400)" };
  }
  if (lower.includes("legal")) {
    return { actor: "Legal Team", system: "Fazaa Unified (4400)" };
  }
  if (lower.includes("kam")) {
    return { actor: "KAM", system: "Fazaa Unified (4400)" };
  }
  if (lower.includes("cars api") || lower.includes("speed")) {
    return { actor: "Cars Staff / API", system: "Cars API (5400)" };
  }
  if (lower.startsWith("fu") || lower.includes("gate") || lower.includes("approve")) {
    return { actor: "Fazaa Staff", system: "Fazaa Unified (4400)" };
  }
  return { actor: fallbackActor, system: fallbackPortal };
}

/** Auto-parse featureFlow ("Step A > Step B > Step C") or acceptance criteria into an interactive AnimatedWorkflow */
export function buildWorkflowFromStory(story: CatalogStory): WorkflowStep[] {
  if (story.presentationSteps?.length) return story.presentationSteps;

  const flowSource = (story.featureFlow || "").trim();
  const segments = flowSource
    .split(/\s*(?:>|→|->)\s*/)
    .map((s) => s.trim())
    .filter((s) => s.length > 2);

  if (segments.length >= 2) {
    return segments.slice(0, 7).map((seg, i) => {
      const colonIdx = seg.indexOf(":");
      const shortTitle =
        colonIdx > 0 && colonIdx < 38 ? seg.slice(0, colonIdx).trim() : `Step ${i + 1}`;
      const detail =
        colonIdx > 0 && colonIdx < 38 ? seg.slice(colonIdx + 1).trim() : seg;
      const { actor, system } = inferStepActorAndSystem(
        seg,
        story.personaNameEn,
        story.portal
      );
      return {
        id: `wf-${story.storyId}-${i + 1}`,
        actor,
        system,
        title: { en: shortTitle, ar: shortTitle },
        description: { en: detail || seg, ar: detail || seg },
        badge: { en: `Step ${i + 1}`, ar: `الخطوة ${i + 1}` },
      };
    });
  }

  // Fallback: build a clean 3-step operational flow from the story's own scope & acceptance criteria
  return [
    {
      id: `wf-${story.storyId}-1`,
      actor: story.personaNameEn,
      system: story.portal,
      title: { en: "Initiate Action", ar: "بدء الإجراء" },
      description: {
        en: story.description || story.title,
        ar: story.description || story.title,
      },
      badge: { en: "1 · Trigger", ar: "1 · البدء" },
    },
    {
      id: `wf-${story.storyId}-2`,
      actor: "Validation & Rules Engine",
      system: "Backend API",
      title: { en: "Apply Business Rules & Validations", ar: "تطبيق قواعد العمل والتحقق" },
      description: {
        en:
          story.validations[0] ||
          story.businessRules[0] ||
          "Server validates role permissions, required fields, and business rules.",
        ar:
          story.validations[0] ||
          story.businessRules[0] ||
          "يتحقق النظام من الصلاحيات والحقول المطلوبة وقواعد العمل المعتمدة.",
      },
      badge: { en: "2 · Validate", ar: "2 · التحقق" },
    },
    {
      id: `wf-${story.storyId}-3`,
      actor: story.personaNameEn,
      system: story.portal,
      title: { en: "Confirmed Outcome", ar: "النتيجة المعتمدة" },
      description: {
        en:
          story.acceptanceCriteria[0] ||
          "Action is persisted, synchronized across portals, and reflected in audit logs.",
        ar:
          story.acceptanceCriteria[0] ||
          "يتم حفظ الإجراء ومزامنته عبر البوابات وتسجيله في سجل العمليات.",
      },
      badge: { en: "3 · Complete", ar: "3 · الاكتمال" },
    },
  ];
}

function linkWorkflowToScreens(workflow: WorkflowStep[], screenshots: MasterRequirement["screenshots"]): WorkflowStep[] {
  if (!screenshots?.length) return workflow;
  const allCallouts = screenshots.flatMap((screen) =>
    (screen.callouts || []).map((callout) => ({ screen, callout }))
  );
  return workflow.map((step) => {
    if (step.linkedScreenId) return step;
    const haystack = `${step.title.en} ${step.description.en} ${step.actor} ${step.system}`.toLowerCase();
    const match = allCallouts
      .map((candidate) => {
        const text = `${candidate.callout.title.en} ${candidate.callout.detail.en}`.toLowerCase();
        const score = text.split(/\s+/).filter((word) => word.length > 3 && haystack.includes(word)).length;
        return { ...candidate, score };
      })
      .sort((a, b) => b.score - a.score)[0];
    // Never attach an unrelated screenshot just to fill the slot. The
    // presenter must see an explicit capture gap instead of false evidence.
    const screen = match?.score ? match.screen : undefined;
    const callout = match?.score ? match.callout : undefined;
    return {
      ...step,
      linkedScreenId: screen?.id,
      linkedCalloutId: callout?.id,
      screenNote: callout
        ? {
            en: `Spotlight: ${callout.title.en}`,
            ar: `التركيز: ${callout.title.ar}`,
          }
        : undefined,
    };
  });
}

export function convertCatalogStoryToRequirement(
  story: CatalogStory,
  meetingId: string,
  topicId: string,
  options: { includeScreenshots: boolean; includeTestCases: boolean }
): MasterRequirement {
  const now = new Date().toISOString();
  const isLive = story.origin === "live_discovery";
  const screenshots = options.includeScreenshots
    ? story.presentationScreenshots || matchScreenshotsForStory(story)
    : [];
  const workflow = linkWorkflowToScreens(buildWorkflowFromStory(story), screenshots);

  const scopeSummaryEn =
    story.inScope.length > 0
      ? `In Scope:\n${story.inScope.map((s) => `• ${s}`).join("\n")}`
      : "";
  const outScopeSummaryEn =
    story.outScope.length > 0
      ? `\n\nOut of Scope:\n${story.outScope.map((s) => `• ${s}`).join("\n")}`
      : "";
  const rulesAndValidationsEn = [
    story.businessRules.length > 0
      ? `Business Rules (${story.businessRules.length}):\n${story.businessRules.map((r) => `• ${r}`).join("\n")}`
      : "",
    story.validations.length > 0
      ? `Validations (${story.validations.length}):\n${story.validations.map((v) => `• ${v}`).join("\n")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  return {
    id: `gen-req-${meetingId}-${story.storyId}`,
    code: story.storyId,
    moduleId: `mod-${story.moduleTag.toLowerCase()}`,
    topicId,
    version: 1,
    title: {
      en: story.title,
      ar: story.titleAr || story.title,
    },
    requestedBy: {
      en: "Not Specified",
      ar: "غير محدد",
    },
    source: story.sourceLabel || (isLive
      ? "Live Portal Inspection (27 Dec 2026)"
      : "Updated Fazaa User Stories Workbook"),
    sources: story.sourceRefs || (isLive
      ? ["Live Portal Inspection (PP/FU/WS/Cars)", story.related || story.portal]
      : ["Fazaa_all_user_Stories_and_test_cases.xlsx", story.epic].filter(Boolean)),
    sourceRef: `${story.storyId} · ${story.feature || story.moduleTag}`,
    relatedUserStoryIds: [story.storyId],
    relatedBusinessRules:
      story.ruleIds.length > 0
        ? story.ruleIds
        : story.businessRules.slice(0, 4),
    affectedModules: [story.moduleTag, story.portal].filter(Boolean),
    requirementType: isLive
      ? story.moduleTag === "LIVE-QA"
        ? "Live QA Finding"
        : "Live Discovery"
      : "User Story Flow",
    currentState: {
      en:
        story.businessContext ||
        `Persona: ${story.personaNameEn} (${story.portal}). Part of ${story.epic}.`,
      ar:
        story.businessContextAr || story.businessContext ||
        `الدور: ${story.personaNameAr} (${story.portal}) — ضمن ${story.epic}.`,
    },
    requestedState: {
      en: `${story.description}${scopeSummaryEn ? `\n\n${scopeSummaryEn}` : ""}${outScopeSummaryEn}`,
      ar: `${story.descriptionAr || story.description}${scopeSummaryEn ? `\n\n${scopeSummaryEn}` : ""}${outScopeSummaryEn}`,
    },
    proposedImplementation: {
      en:
        story.featureFlow ||
        (story.acceptanceCriteria.length > 0
          ? story.acceptanceCriteria.map((ac, i) => `${i + 1}. ${ac}`).join("\n")
          : story.description),
      ar:
        story.featureFlow ||
        (story.acceptanceCriteria.length > 0
          ? story.acceptanceCriteria.map((ac, i) => `${i + 1}. ${ac}`).join("\n")
          : story.description),
    },
    impactAnalysis: {
      en:
        rulesAndValidationsEn ||
        `Affects ${story.moduleTag} (${story.portal}) for persona ${story.personaNameEn}. Test cases mapped: ${story.testCases.length}.`,
      ar:
        rulesAndValidationsEn ||
        `يؤثر على وحدة ${story.moduleTag} (${story.portal}) لدور ${story.personaNameAr}. حالات الاختبار المرتبطة: ${story.testCases.length}.`,
    },
    dependencies: story.dependsOn.map((d) => ({ en: d, ar: d })),
    acceptanceCriteria: story.acceptanceCriteria.map((ac) => ({ en: ac, ar: ac })),
    decisionQuestions: [
      {
        en: `Confirm ${story.storyId} flow & validations for ${story.personaNameEn} — any scope adjustments needed?`,
        ar: `هل مسار وقواعد القصة ${story.storyId} لدور (${story.personaNameAr}) معتمدة أم تتطلب تعديلاً؟`,
      },
    ],
    showBeforeAfter: false,
    beforeAfter: [],
    showWorkflow: workflow.length > 0,
    workflowTitle: {
      en: `${story.storyId} · ${story.personaNameEn} Flow`,
      ar: `${story.storyId} · مسار ${story.personaNameAr}`,
    },
    workflow,
    personaId: story.personaId,
    personaName: { en: story.personaNameEn, ar: story.personaNameAr },
    portal: story.portal,
    epicTitle: story.epic,
    featureTitle: story.feature,
    inScope: story.inScope,
    outScope: story.outScope,
    validations: story.validations,
    testCases: options.includeTestCases ? story.testCases : [],
    screenshots,
    liveUrl: story.liveUrl,
    storyOrigin: story.origin,
    updatedAt: now,
  };
}

export function buildGeneratedAgendaItems(params: {
  meetingId: string;
  stories: CatalogStory[];
  groupBy: "persona" | "feature" | "module" | "package";
  includeScreenshots: boolean;
  includeTestCases: boolean;
}): MeetingAgendaItem[] {
  const { meetingId, stories, groupBy, includeScreenshots, includeTestCases } = params;
  const now = new Date().toISOString();

  const groups = new Map<
    string,
    {
      key: string;
      titleEn: string;
      titleAr: string;
      subtitleEn: string;
      subtitleAr: string;
      moduleTag: string;
      stories: CatalogStory[];
    }
  >();

  for (const st of stories) {
    let key = "";
    let titleEn = "";
    let titleAr = "";
    let subtitleEn = "";
    let subtitleAr = "";
    let moduleTag = st.moduleTag;

    if (groupBy === "persona") {
      key = st.personaId;
      titleEn = st.personaNameEn;
      titleAr = st.personaNameAr;
      subtitleEn = `${st.portal} · End-to-End Persona Flows`;
      subtitleAr = `${st.portal} · مسارات وقصص المستخدم الكاملة`;
      moduleTag = st.portal.split("·")[0]?.trim() || st.moduleTag;
    } else if (groupBy === "package") {
      key = st.packageKey || st.moduleTag;
      titleEn = st.packageTitleEn || st.epic || `${st.moduleTag} Package`;
      titleAr = st.packageTitleAr || st.packageTitleEn || st.epic || `حزمة ${st.moduleTag}`;
      subtitleEn = st.packageSubtitleEn || `${st.portal} · Presentation package`;
      subtitleAr = st.packageSubtitleAr || `${st.portal} · حزمة العرض`;
      moduleTag = st.moduleTag;
    } else if (groupBy === "module") {
      key = st.moduleTag;
      titleEn = `${st.moduleTag} — ${st.epic || "Module Scope"}`;
      titleAr = `${st.moduleTag} — ${st.epic || "نطاق الوحدة"}`;
      subtitleEn = `User Stories, Rules & Live Screens for ${st.moduleTag}`;
      subtitleAr = `قصص المستخدم وقواعد العمل والشاشات الحية للوحدة ${st.moduleTag}`;
      moduleTag = st.moduleTag;
    } else {
      key = st.feature || st.moduleTag;
      titleEn = st.feature || `${st.moduleTag} Flows`;
      titleAr = st.feature || `مسارات ${st.moduleTag}`;
      subtitleEn = `${st.epic} · ${st.portal}`;
      subtitleAr = `${st.epic} · ${st.portal}`;
      moduleTag = st.moduleTag;
    }

    if (!groups.has(key)) {
      groups.set(key, {
        key,
        titleEn,
        titleAr,
        subtitleEn,
        subtitleAr,
        moduleTag,
        stories: [],
      });
    }
    groups.get(key)!.stories.push(st);
  }

  const items: MeetingAgendaItem[] = [];
  let idx = 0;

  for (const grp of groups.values()) {
    idx += 1;
    const topicId = `gen-topic-${meetingId}-${idx}`;
    const accent = ACCENTS[(idx - 1) % ACCENTS.length];
    const reqs = grp.stories.map((st) =>
      convertCatalogStoryToRequirement(st, meetingId, topicId, {
        includeScreenshots,
        includeTestCases,
      })
    );

    const topicSnap: MasterTopic = {
      id: topicId,
      moduleId: `mod-${grp.moduleTag.toLowerCase()}`,
      title: { en: grp.titleEn, ar: grp.titleAr },
      subtitle: {
        en: `${grp.subtitleEn} (${reqs.length} stories)`,
        ar: `${grp.subtitleAr} (${reqs.length} قصة)`,
      },
      moduleTag: grp.moduleTag,
      icon: groupBy === "persona" ? "Users" : "Layers",
      accent,
      order: idx,
      version: 1,
      updatedAt: now,
    };

    items.push({
      id: `ag-${meetingId}-${idx}`,
      meetingId,
      order: idx,
      itemType: "library_topic",
      isMeetingScoped: true,
      moduleId: topicSnap.moduleId,
      topicId,
      selectedRequirementIds: reqs.map((r) => r.id),
      estimatedMinutes: Math.max(10, Math.min(60, reqs.length * 5)),
      discussionStatus: "not_started",
      completed: false,
      topicSnapshot: topicSnap,
      requirementSnapshots: reqs,
      updatedAt: now,
    });
  }

  return items;
}
