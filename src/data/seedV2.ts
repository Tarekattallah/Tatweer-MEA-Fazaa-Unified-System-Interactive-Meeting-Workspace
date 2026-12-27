import crypto from "crypto";
import { computeInitials, getConfiguredAdminCredentials, hashPassword } from "@/lib/auth";
import { DEFAULT_CONFIG_LISTS } from "@/data/seedMeeting";
import type {
  ActivityHistoryEntry,
  ContextualNote,
  MasterModule,
  MasterRequirement,
  MasterTopic,
  MeetingAgendaItem,
  MeetingDecision,
  MeetingParticipant,
  MeetingRecord,
  NextAction,
  PresentationSession,
  User,
} from "@/types/meeting";

export interface V2StoreData {
  schemaVersion: number;
  users: User[];
  masterModules: MasterModule[];
  masterTopics: MasterTopic[];
  masterRequirements: MasterRequirement[];
  meetings: MeetingRecord[];
  meetingParticipants: MeetingParticipant[];
  meetingAgendaItems: MeetingAgendaItem[];
  presentationSessions: PresentationSession[];
  notes: ContextualNote[];
  decisions: MeetingDecision[];
  actionItems: NextAction[];
  activityHistory: ActivityHistoryEntry[];
}

export function createSeedUsers(): User[] {
  const now = new Date().toISOString();
  const adminCfg = getConfiguredAdminCredentials();
  return [
    {
      id: "usr-admin-owner",
      fullName: adminCfg.fullName,
      email: adminCfg.email,
      role: "admin",
      initials: computeInitials(adminCfg.fullName),
      avatarColor: "#061838",
      passwordHash: hashPassword(adminCfg.password),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "usr-part-1",
      fullName: "Ahmed Al Suwaidi",
      email: "usr-part-1@participant.local",
      role: "participant",
      initials: "AS",
      avatarColor: "#0D9488",
      visitCount: 1,
      visitSessions: [{ sessionId: "vis-seed-1", visitVersion: 1, joinedAt: now }],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "usr-part-2",
      fullName: "Sara Al Kaabi",
      email: "usr-part-2@participant.local",
      role: "participant",
      initials: "SK",
      avatarColor: "#C99A2E",
      visitCount: 1,
      visitSessions: [{ sessionId: "vis-seed-2", visitVersion: 1, joinedAt: now }],
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function createSeedMasterLibrary(): {
  masterModules: MasterModule[];
  masterTopics: MasterTopic[];
  masterRequirements: MasterRequirement[];
} {
  const now = new Date().toISOString();

  const masterModules: MasterModule[] = [
    {
      id: "mod-m01",
      code: "M01",
      title: { en: "Member & Membership Management", ar: "إدارة الأعضاء والعضويات" },
      description: {
        en: "Membership tiers, unified profiles, B2B/B2C classification, device limits & member lists.",
        ar: "فئات العضوية، الملف الموحد للعضو، تصنيف B2B/B2C، حد الأجهزة، وقوائم الأعضاء.",
      },
      icon: "Layers",
      order: 1,
      version: 1,
      updatedAt: now,
    },
    {
      id: "mod-m02",
      code: "M02 / M09",
      title: { en: "Beneficial Entities & Channels", ar: "الجهات المستفيدة وقنوات النشر" },
      description: {
        en: "B2B/B2C targeting, campaigns, initiatives, events & onboarding invoice status.",
        ar: "استهداف B2B/B2C، الحملات والمبادرات والفعاليات، وفواتير مرحلة التأسيس.",
      },
      icon: "Megaphone",
      order: 2,
      version: 1,
      updatedAt: now,
    },
    {
      id: "mod-m08",
      code: "M05 / M08",
      title: { en: "Payment Module, Finance & Vouchers", ar: "نموذج الدفع، المالية والقسائم" },
      description: {
        en: "Hybrid Advance + Installment payments, tax invoices, credit notes & consignment vouchers.",
        ar: "الدفع المختلط (مقدم + أقساط)، الفواتير الضريبية، الإشعارات الدائنة، وقسائم الأمانة.",
      },
      icon: "CreditCard",
      order: 3,
      version: 1,
      updatedAt: now,
    },
    {
      id: "mod-m12",
      code: "M12",
      title: { en: "Approvals & Platform Integrations", ar: "الاعتمادات وتكاملات المنصة" },
      description: {
        en: "Elsa 4-to-5 level dynamic approval workflows, UAE PASS e-sign, Firebase & POS/Token tracking.",
        ar: "مسارات اعتماد Elsa (5 مستويات)، التوقيع عبر UAE PASS، إشعارات Firebase، وتتبع الاستخدام.",
      },
      icon: "GitBranch",
      order: 4,
      version: 1,
      updatedAt: now,
    },
    {
      id: "mod-m10",
      code: "M10",
      title: { en: "Customer & Partner Support", ar: "دعم العملاء والشركاء" },
      description: {
        en: "Direct Beneficial/Merchant contact tickets with KAM, omnichannel & merchant complaints.",
        ar: "تذاكر دعم الشركاء المباشرة مع الـ KAM، القنوات المتعددة، وشكاوى التجار.",
      },
      icon: "Headphones",
      order: 5,
      version: 1,
      updatedAt: now,
    },
    {
      id: "mod-m11",
      code: "M11",
      title: { en: "Reporting & Critical Story Gaps", ar: "التقارير والفجوات الحرجة" },
      description: {
        en: "Management dashboards, KPI dictionary, report builder, member list diff & monthly cost report.",
        ar: "لوحات القيادة الإدارية، قاموس المؤشرات، مقارنة القوائم، وتقرير التكلفة الشهري.",
      },
      icon: "BarChart3",
      order: 6,
      version: 1,
      updatedAt: now,
    },
  ];

  const masterTopics: MasterTopic[] = [
    {
      id: "topic-tiers",
      moduleId: "mod-m01",
      title: { en: "Dynamic Membership Tiers & Discounts", ar: "فئات العضوية الديناميكية والخصومات" },
      subtitle: {
        en: "Expand beyond 4 fixed tiers, website visibility controls & initiative discount display",
        ar: "التوسع لأكثر من 4 فئات، التحكم بالظهور في الموقع، وتوحيد خصومات المبادرات",
      },
      moduleTag: "M01 · M04 · Tiers",
      icon: "Layers",
      accent: "blue",
      order: 1,
      version: 1,
      updatedAt: now,
    },
    {
      id: "topic-post-demo-channels",
      moduleId: "mod-m02",
      title: { en: "B2B / B2C Channels & Onboarding Invoices", ar: "قنوات B2B/B2C وفواتير الـ Onboarding" },
      subtitle: {
        en: "Account segmentation, campaign/event targeting, B2C publishing & onboarding billing status",
        ar: "تصنيف حسابات الأعضاء، استهداف الحملات والفعاليات، قنوات B2C، وحالة فواتير الانضمام",
      },
      moduleTag: "M01 · M02 · M09",
      icon: "Megaphone",
      accent: "cyan",
      order: 2,
      version: 1,
      updatedAt: now,
    },
    {
      id: "topic-payment-module",
      moduleId: "mod-m08",
      title: { en: "Payment Module & Financial Controls", ar: "نموذج الدفع المخصص والضوابط المالية" },
      subtitle: {
        en: "Hybrid In-Advance + Installment billing, automated tax invoices/credit notes & consignment",
        ar: "الدفع المختلط (مقدم + أقساط)، الفواتير الضريبية والـ Credit Notes، وأمانة القسائم",
      },
      moduleTag: "M02 · M05 · M08",
      icon: "CreditCard",
      accent: "emerald",
      order: 3,
      version: 1,
      updatedAt: now,
    },
    {
      id: "topic-approval-workflow",
      moduleId: "mod-m12",
      title: { en: "Dynamic Approval Workflow (Elsa)", ar: "مسار الاعتمادات الديناميكي (Elsa)" },
      subtitle: {
        en: "Configurable 4-to-5 level approvals with dynamic tabs + Legal & Finance dual-approval rules",
        ar: "توسيع الاعتمادات من 4 إلى 5 مستويات بتبويبات ديناميكية + اعتماد القانونية والمالية للإلغاءات",
      },
      moduleTag: "M12 · Approvals",
      icon: "GitBranch",
      accent: "indigo",
      order: 4,
      version: 1,
      updatedAt: now,
    },
    {
      id: "topic-integrations-auth",
      moduleId: "mod-m12",
      title: { en: "Integrations: UAE PASS E-Sign, Firebase & Device Limit", ar: "التكاملات: توقيع UAE PASS، Firebase وحد الأجهزة" },
      subtitle: {
        en: "UAE PASS digital signatures, Firebase notification engine, hybrid POS/Token & mobile device limits",
        ar: "التوقيع الإلكتروني عبر UAE PASS، إشعارات Firebase، تتبع الاستخدام الهجين، وحد الأجهزة",
      },
      moduleTag: "M12 · M01 · M04",
      icon: "ShieldCheck",
      accent: "gold",
      order: 5,
      version: 1,
      updatedAt: now,
    },
    {
      id: "topic-support-tickets",
      moduleId: "mod-m10",
      title: { en: "Partner Support Tickets & KAM Escalation", ar: "تذاكر الدعم للشركاء والتواصل مع الـ KAM" },
      subtitle: {
        en: "Direct BPP/MPP contact person ticketing with assigned KAM + omnichannel support roadmap",
        ar: "فتح تذاكر دعم مباشرة من الشريك مع الـ KAM + خارطة القنوات المتعددة وشكاوى التجار",
      },
      moduleTag: "M10 · Support",
      icon: "Headphones",
      accent: "amber",
      order: 6,
      version: 1,
      updatedAt: now,
    },
    {
      id: "topic-critical-gaps",
      moduleId: "mod-m11",
      title: { en: "Critical Story Gaps: Diff Upload, Cost Report & M11 BI", ar: "الفجوات الحرجة: مقارنة القوائم، تقرير التكلفة، وتقارير M11" },
      subtitle: {
        en: "High-priority gaps from the 174-story comparison against the running mockup",
        ar: "الفجوات عالية الأولوية من مقارنة الـ 174 قصة مع الـ Mockup الحالي",
      },
      moduleTag: "M01 · M02 · M11",
      icon: "BarChart3",
      accent: "blue",
      order: 7,
      version: 1,
      updatedAt: now,
    },
  ];

  const masterRequirements: MasterRequirement[] = [
    {
      id: "req-dynamic-tiers",
      code: "REQ-01",
      moduleId: "mod-m01",
      topicId: "topic-tiers",
      version: 1,
      title: {
        en: "Dynamic Membership & Card Tiers Beyond Current 4",
        ar: "إضافة فئات بطاقات وعضويات ديناميكية أكثر من الـ 4 الحالية",
      },
      requestedBy: { en: "Not Specified", ar: "غير محدد" },
      source: "Demo Feedback",
      sources: ["Demo Feedback"],
      sourceRef: "After Demo/Demo Feedback.docx — Bullet #1",
      relatedUserStoryIds: ["US-M01-01", "US-BPP-05", "US-MPP-07"],
      relatedBusinessRules: ["BPP-01 J9", "MPP-01 R10"],
      affectedModules: [
        "M01 · Memberships",
        "M02 · Beneficial Portal (BPP)",
        "M03 · Merchant Portal (MPP)",
        "M04 · Offers & Marketplace",
        "Website (PWS / MWS)",
      ],
      requirementType: "Change",
      currentState: {
        en: "The system currently supports four fixed membership tiers across FU, Partners Portal, and Website: Discount, Silver, Gold, and Platinum. Offer tier matrices, upload templates, pricing tables, and tier-inheritance rules are wired to these 4 tiers.",
        ar: "يدعم النظام حالياً أربع فئات عضوية ثابتة فقط في جميع البوابات والموقع: Discount و Silver و Gold و Platinum. قوالب الرفع وجداول الأسعار وخصومات العروض مرتبطة بهذه الفئات الأربع.",
      },
      requestedState: {
        en: "Allow Fazaa administrators to create and customize additional card tiers beyond the current 4, configure tier attributes/pricing, and toggle whether each custom tier appears publicly on the website.",
        ar: "تمكين إدارة فزعة من إنشاء وتخصيص فئات بطاقات جديدة أكثر من الفئات الأربع الحالية، وتخصيص إعداداتها، مع خيار التحكم في ظهور الفئة على الموقع العام من عدمه.",
      },
      proposedImplementation: {
        en: "PROPOSAL: Introduce a 'Membership Tiers Catalog' in FU Settings (Admin-managed) with rank order, card styling/badge, bilingual name, pricing rules, 'Visible on Website' toggle, and 'Mandatory on Offers' flag. Offer editors and BPP agreement templates dynamically render active tiers instead of hardcoded columns.",
        ar: "مقترح: إنشاء «كتالوج فئات العضوية» في إعدادات FU (بإدارة السوبر أدمن) يشمل الترتيب، تصميم البطاقة، الاسم بالعربية والإنجليزية، قواعد التسعير، خيار «إظهار في الموقع»، وخيار «إلزامي في العروض». وتقرأ شاشات العروض والاتفاقيات الفئات ديناميكياً بدلاً من الأعمدة الثابتة.",
      },
      impactAnalysis: {
        en: "High cross-module impact: affects DB schema for tier pricing & offer values, Excel upload template generator, tier-inheritance checkboxes in MPP, website tier-switcher & upgrade funnel, and reporting aggregations.",
        ar: "تأثير مرتفع عبر عدة وحدات: يمس قاعدة بيانات الأسعار ونسب العروض، مولّد قوالب Excel، قواعد وراثة الفئات في بوابة التجار، محوّل الفئات والترقية في الموقع، وتقارير المبيعات.",
      },
      dependencies: [
        { en: "Alignment with Offer Discount Configuration (REQ-02)", ar: "التوافق مع توحيد نسب الخصم والمبادرات (REQ-02)" },
        { en: "Card visual templates from Fazaa Marketing", ar: "قوالب تصميم البطاقات من فريق التسويق" },
      ],
      acceptanceCriteria: [
        { en: "Admin can add a 5th+ tier in FU Settings without code deployment.", ar: "يستطيع الأدمن إضافة فئة خامسة أو أكثر من إعدادات FU بدون تعديل كود." },
        { en: "Website visibility toggle hides private/VIP tiers from public tier-switcher.", ar: "خيار الظهور في الموقع يخفي الفئات الخاصة عن الزوار العامين." },
      ],
      decisionQuestions: [
        {
          en: "Should newly added custom tiers follow the same hierarchy inheritance rule (higher tier inherits lower tier offers), or can some tiers be standalone/initiative-only?",
          ar: "هل تخضع الفئات الجديدة لنفس قاعدة الوراثة الهرمية (الفئة الأعلى ترث عروض الأدنى)، أم يمكن أن تكون بعض الفئات مستقلة أو خاصة بالمبادرات فقط؟",
        },
        {
          en: "When a new tier is added, should existing live offers require merchants to update discounts, or default to a fallback rule?",
          ar: "عند إضافة فئة جديدة، هل يُلزم التجار بتحديث العروض المنشورة حالياً أم يُطبق عليها خصم افتراضي؟",
        },
      ],
      showBeforeAfter: true,
      beforeAfter: [
        {
          id: "ba-1",
          before: {
            en: "4 hardcoded tiers (Discount, Silver, Gold, Platinum) across all portals",
            ar: "4 فئات ثابتة في الكود (Discount، Silver، Gold، Platinum) في كل البوابات",
          },
          after: {
            en: "Configurable Tiers Registry in FU Settings supporting N custom tiers with versioning",
            ar: "سجل فئات قابل للتخصيص في إعدادات FU يدعم إضافة أي عدد من الفئات مع الترتيب",
          },
        },
        {
          id: "ba-2",
          before: {
            en: "All 4 tiers always displayed on public website tier-switcher",
            ar: "جميع الفئات الأربع تظهر دائماً في الموقع العام",
          },
          after: {
            en: "Per-tier 'Show on Website' & 'Self-Purchase Eligible' toggles for private/VIP/initiative cards",
            ar: "خيار مستقل لكل فئة للتحكم بالظهور في الموقع وإتاحة الشراء الذاتي (للفئات الخاصة والمبادرات)",
          },
        },
      ],
      showWorkflow: true,
      workflowTitle: {
        en: "Proposed Flow: Creating & Publishing a Custom Tier",
        ar: "المسار المقترح: إنشاء ونشر فئة عضوية مخصصة",
      },
      workflow: [
        {
          id: "wf-t1",
          actor: "Fazaa Unified",
          system: "FU Settings",
          title: { en: "Define Tier & Rank", ar: "تعريف الفئة والترتيب" },
          description: {
            en: "Admin creates tier (EN/AR), card visual, pricing & website visibility flag.",
            ar: "ينشئ الأدمن الفئة باللغتين، تصميم البطاقة، التسعير، وخيار الظهور بالموقع.",
          },
          badge: { en: "Configurable", ar: "ديناميكي" },
        },
        {
          id: "wf-t2",
          actor: "Beneficial Partner",
          system: "BPP & Agreements",
          title: { en: "Available in Agreements", ar: "إتاحة في الاتفاقيات" },
          description: {
            en: "KAM includes tier in BPP quotations & dynamic Excel upload templates.",
            ar: "يدرج الـ KAM الفئة في الاتفاقيات وقوالب رفع الموظفين تلقائياً.",
          },
          parallelGroup: "propagation",
        },
        {
          id: "wf-t3",
          actor: "Merchant Partner",
          system: "MPP Offers",
          title: { en: "Offer Matrix Updates", ar: "تحديث مصفوفة العروض" },
          description: {
            en: "Offers editor renders the tier as mandatory or optional per tier policy.",
            ar: "تظهر الفئة في محرر العروض كإلزامية أو اختيارية حسب سياسة الفئة.",
          },
          parallelGroup: "propagation",
        },
        {
          id: "wf-t4",
          actor: "Website / App",
          system: "PWS & MWS",
          title: { en: "Conditional Public Display", ar: "العرض المشروط بالموقع" },
          description: {
            en: "If 'Show on Website' is ON, tier appears in switcher; otherwise visible only to holders.",
            ar: "إذا كان خيار الظهور مفعلاً تظهر بالموقع، وإلا فتظهر لحاملي البطاقة فقط.",
          },
          badge: { en: "Decision Branch", ar: "فرع قرار" },
          branchLabel: {
            en: "Show on Website = ON → Public Switcher | OFF → Card Holders Only",
            ar: "إظهار بالموقع = نعم ← للجميع | لا ← لحاملي البطاقة فقط",
          },
        },
      ],
      updatedAt: now,
    },
    {
      id: "req-initiative-discounts",
      code: "REQ-02",
      moduleId: "mod-m01",
      topicId: "topic-tiers",
      version: 1,
      title: {
        en: "Mandatory Standard Tier Discounts + Optional Initiative Discounts",
        ar: "توحيد خصومات الفئات الإلزامية وإضافة خصومات المبادرات الاختيارية",
      },
      requestedBy: { en: "Not Specified", ar: "غير محدد" },
      source: "Moataz — Pain Points",
      sources: ["Moataz — Pain Points"],
      sourceRef: "specifications 23-10-2026 (From Moataz- Pain Points).pdf — Item #4",
      relatedUserStoryIds: ["US-MPP-07", "US-MPP-08"],
      relatedBusinessRules: ["MPP-01 R10", "MPP-01 R12"],
      affectedModules: [
        "M03 · Merchant Portal (MPP)",
        "M04 · Offers & Marketplace",
        "Website (PWS / MWS)",
        "Mobile App",
      ],
      requirementType: "Enhancement",
      currentState: {
        en: "MPP enforces minimum 15% per standard tier with a reason if lower, and initiatives exist in FU, but initiative-specific discount rows with automatic card image & conditional hiding on offer details are not yet standardized.",
        ar: "تفرض البوابة حداً أدنى 15% للفئات القياسية، وتوجد المبادرات في FU، لكن صفوف خصومات المبادرات مع صورة البطاقة والإخفاء التلقائي غير موحدة بعد في تفاصيل العرض.",
      },
      requestedState: {
        en: "Block saving/publishing an offer if any mandatory standard tier discount is missing. Allow optional discounts for initiatives (Medeem, Usra, Frontline, Hemam); automatically display initiative name, card image, and discount when set, and hide initiative rows when unconfigured.",
        ar: "منع حفظ أو نشر العرض عند نقص أي فئة إلزامية، مع إتاحة خصومات اختيارية للمبادرات (Medeem و Usra و Frontline و Hemam) تُعرض تلقائياً باسمها وصورة بطاقتها ونسبة الخصم، وتُخفى تلقائياً إذا لم يُحدد لها خصم.",
      },
      proposedImplementation: {
        en: "PROPOSAL: Extend Offer Item pricing block with an 'Initiative Discounts (Optional)' repeater bound to active FU Initiatives (including each initiative's card artwork). Frontend offer cards hide empty initiative rows automatically.",
        ar: "مقترح: إضافة قسم «خصومات المبادرات (اختياري)» داخل عنصر العرض مرتبطاً بالمبادرات النشطة وصور بطاقاتها، مع إخفاء الصفوف غير المعبأة تلقائياً في شاشات العرض.",
      },
      impactAnalysis: {
        en: "Medium impact: integrates directly with Dynamic Tiers (REQ-01) so both standard tiers and initiatives share one clean discount configuration pattern.",
        ar: "تأثير متوسط: يتكامل مباشرة مع متطلب الفئات الديناميكية (REQ-01) لتوحيد طريقة إدخال وعرض جميع الخصومات.",
      },
      dependencies: [{ en: "Initiative card artwork uploaded in FU Initiatives", ar: "رفع صور بطاقات المبادرات في FU" }],
      acceptanceCriteria: [
        { en: "Offer cannot be saved/submitted if any mandatory tier is blank.", ar: "يُمنع حفظ أو إرسال العرض إذا كانت أي فئة إلزامية فارغة." },
        { en: "Configured initiative row renders name, card image & discount; unconfigured rows remain hidden.", ar: "المبادرة المعبأة تعرض اسمها وصورة البطاقة والخصم وتُخفى غير المعبأة." },
      ],
      decisionQuestions: [
        {
          en: "Should initiative discounts also be subject to the 15% minimum check or allowed to have custom rules per initiative?",
          ar: "هل تخضع خصومات المبادرات لقاعدة الحد الأدنى 15% أم لكل مبادرة قواعدها الخاصة؟",
        },
      ],
      showBeforeAfter: true,
      beforeAfter: [
        {
          id: "ba-init-1",
          before: {
            en: "Offers display only the 4 standard tiers; initiative benefits handled separately",
            ar: "العروض تعرض الفئات الأربع القياسية فقط دون عرض خصومات المبادرات بوضوح",
          },
          after: {
            en: "Mandatory 4 tiers enforced + optional initiative rows with card image auto-shown only when configured",
            ar: "إلزام الفئات الأربع + صفوف مبادرات اختيارية بصورة البطاقة تظهر فقط عند تفعيلها",
          },
        },
      ],
      showWorkflow: false,
      workflow: [],
      updatedAt: now,
    },
    {
      id: "req-b2b-b2c-classification",
      code: "REQ-03",
      moduleId: "mod-m02",
      topicId: "topic-post-demo-channels",
      version: 1,
      title: {
        en: "B2B / B2C Account Classification & Initiative Export",
        ar: "تصنيف حساب العضو (B2B و B2C) وتصدير المبادرات",
      },
      requestedBy: { en: "Not Specified", ar: "غير محدد" },
      source: "Demo Feedback",
      sources: ["Demo Feedback"],
      sourceRef: "After Demo/Demo Feedback.docx — Bullet #3",
      relatedUserStoryIds: ["US-M01-01", "US-M01-13", "US-M01-14"],
      relatedBusinessRules: ["M01-BR-04", "M01-BR-06"],
      affectedModules: ["M01 · Memberships", "M09 · Campaigns & Channels", "M11 · Dashboards & Reporting"],
      requirementType: "New",
      currentState: {
        en: "Members are distinguished by entity vs. self-paid ('on-behalf' vs 'self-paid') and source (upload/domain/individual), without an explicit B2B / B2C account classification tag or dedicated initiative export action.",
        ar: "يُميَّز الأعضاء حالياً حسب الدافع (الجهة أو العضو) والمصدر دون تصنيف صريح لحساب العضو كـ B2B أو B2C، وبدون زر تصدير مخصص لبيانات المبادرة.",
      },
      requestedState: {
        en: "Add an explicit account classification for members (B2B vs. B2C) and enable exporting initiative data (members, applications, and metrics).",
        ar: "إضافة تصنيف واضح لحساب العضو (B2B و B2C)، وتوفير ميزة تصدير بيانات المبادرة (الأعضاء والطلبات والإحصائيات).",
      },
      proposedImplementation: {
        en: "PROPOSAL: Auto-classify memberships as B2B (linked to a Beneficial Entity) or B2C (individual self-paid / public initiatives), with an optional secondary classification attribute in FU Member Profile. Add Excel/CSV export button on FU Initiatives detail & applications screens.",
        ar: "مقترح: تصنيف تلقائي للعضوية كـ B2B (تحت جهة مستفيدة) أو B2C (أفراد ومبادرات عامة) مع حقل تصنيف إضافي مرن في ملف العضو، وإضافة زر تصدير Excel/CSV لصفحة المبادرات وطلباتها.",
      },
      impactAnalysis: {
        en: "Low-to-Medium impact: cleanly enables B2B/B2C filtering across Members, Campaigns, Events, and future M11 reports.",
        ar: "تأثير منخفض إلى متوسط: يمهّد للتصفية والاستهداف حسب B2B و B2C في الأعضاء والحملات والفعاليات وتقارير M11.",
      },
      dependencies: [],
      acceptanceCriteria: [
        { en: "Every membership shows explicit B2B or B2C classification in FU & filters.", ar: "تظهر كل عضوية بتصنيف صريح B2B أو B2C في FU والفلاتر." },
        { en: "Initiative details screen exports applications & enrolled members to Excel.", ar: "شاشة المبادرة تتيح تصدير الطلبات والأعضاء المسجلين إلى Excel." },
      ],
      decisionQuestions: [
        {
          en: "If a single person holds both a corporate membership (B2B) and a personal Platinum card (B2C), should the classification sit on each membership or on the person profile?",
          ar: "إذا كان العضو يملك عضوية شركة (B2B) وبطاقة بلاتينية شخصية (B2C)، هل التصنيف يكون على مستوى كل عضوية أم على مستوى ملف الشخص؟",
        },
      ],
      showBeforeAfter: false,
      beforeAfter: [],
      showWorkflow: false,
      workflow: [],
      updatedAt: now,
    },
    {
      id: "req-b2c-targeting-channels",
      code: "REQ-04",
      moduleId: "mod-m02",
      topicId: "topic-post-demo-channels",
      version: 1,
      title: {
        en: "Campaign / Initiative / Event B2B-B2C Targeting & B2C Announcement Channels",
        ar: "استهداف B2B/B2C في الحملات والمبادرات والفعاليات وقنوات نشر B2C",
      },
      requestedBy: { en: "Not Specified", ar: "غير محدد" },
      source: "Demo Feedback",
      sources: ["Demo Feedback"],
      sourceRef: "After Demo/Demo Feedback.docx — Bullets #4 & #5",
      relatedUserStoryIds: ["US-M01-14", "US-M01-15"],
      relatedBusinessRules: ["M01-BR-06", "M01-BR-41"],
      affectedModules: ["M09 · Campaigns & Channels", "Website (PWS / MWS)", "Mobile App", "M12 · Platform & Approvals"],
      requirementType: "New",
      currentState: {
        en: "Campaigns, initiatives, and events are created and published directly to the website without a B2B vs. B2C audience selector or per-channel publishing switch (Website / Mobile App / Do Not Publish).",
        ar: "تُنشأ الحملات والمبادرات والفعاليات وتُنشر مباشرة على الموقع دون اختيار الجمهور المستهدف (B2B أو B2C) أو تحديد قناة الإعلان (الموقع / التطبيق / عدم النشر).",
      },
      requestedState: {
        en: "When creating a Campaign, Initiative, or Event, allow targeting B2B, B2C, or Both — and for B2C announcements let staff choose the publishing channel: Website, Mobile App, Both, or Not Published (link-only / internal).",
        ar: "عند إنشاء حملة أو مبادرة أو فعالية، إتاحة استهداف B2C أو B2B (أو كليهما)، وتحديد قناة إعلان B2C: الموقع فقط، التطبيق فقط، كليهما، أو عدم النشر (رابط مباشر فقط).",
      },
      proposedImplementation: {
        en: "PROPOSAL: Add an 'Audience & Distribution' card to Campaign, Initiative, and Event editors in FU: Target Segment (B2B / B2C / All) + Channel Switches (Publish on Website, Publish on Mobile App, Unlisted / Not Published). Website & Mobile APIs filter listings strictly by these flags.",
        ar: "مقترح: إضافة بطاقة «الجمهور وقنوات النشر» في شاشات إنشاء الحملات والمبادرات والفعاليات في FU تشمل شريحة الجمهور (B2B / B2C / الكل) وقنوات النشر (الموقع، التطبيق، غير منشور/رابط خاص فقط).",
      },
      impactAnalysis: {
        en: "Medium impact: touches FU Event/Initiative/Campaign creation forms, Umbraco/WS API filtering, and Mobile API feed.",
        ar: "تأثير متوسط: يشمل نماذج الإنشاء في FU وتصفية واجهات الموقع والتطبيق.",
      },
      dependencies: [{ en: "B2B/B2C classification (REQ-03)", ar: "تصنيف B2B/B2C (REQ-03)" }],
      acceptanceCriteria: [
        { en: "Channel flags control visibility independently across Website and Mobile APIs.", ar: "تتحكم خيارات القنوات في الظهور بشكل مستقل بين الموقع والتطبيق." },
      ],
      decisionQuestions: [
        {
          en: "For 'Not Published' B2C initiatives/events, should access still work via direct registration link / QR code?",
          ar: "في حالة اختيار «عدم النشر»، هل يظل التسجيل متاحاً عبر الرابط المباشر أو رمز QR؟",
        },
      ],
      showBeforeAfter: true,
      beforeAfter: [
        {
          id: "ba-ch-1",
          before: {
            en: "Published events/initiatives appear globally on the website for all visitors",
            ar: "الفعاليات والمبادرات المنشورة تظهر بشكل عام على الموقع للجميع",
          },
          after: {
            en: "Targeted by B2B/B2C segment with explicit Website / Mobile / Do-Not-Publish channel control",
            ar: "استهداف محدد لـ B2B/B2C مع تحكم مستقل في النشر على الموقع أو التطبيق أو الإخفاء التام",
          },
        },
      ],
      showWorkflow: false,
      workflow: [],
      updatedAt: now,
    },
    {
      id: "req-onboarding-invoices",
      code: "REQ-05",
      moduleId: "mod-m02",
      topicId: "topic-post-demo-channels",
      version: 1,
      title: {
        en: "Invoice Status Visibility During Onboarding",
        ar: "عرض وتتبع حالة الفواتير أثناء مرحلة الـ Onboarding",
      },
      requestedBy: { en: "Not Specified", ar: "غير محدد" },
      source: "Demo Feedback",
      sources: ["Demo Feedback"],
      sourceRef: "After Demo/Demo Feedback.docx — Bullet #8",
      relatedUserStoryIds: ["US-FU-07", "US-FU-11", "US-BPP-04"],
      relatedBusinessRules: ["BPP-01 J13"],
      affectedModules: ["M02 · Beneficial Portal (BPP)", "M08 · Finance & Billing"],
      requirementType: "Change",
      currentState: {
        en: "Invoices are drafted by Finance only after agreement final activation; entities in Onboarding / Agreement stages do not see a dedicated onboarding invoice status tracker.",
        ar: "تُنشأ مسودات الفواتير بعد التفعيل النهائي للاتفاقية، ولا تظهر حالة واضحة لفواتير الـ Onboarding خلال مراحل التأسيس الأولى.",
      },
      requestedState: {
        en: "Track and display invoice statuses clearly as part of the onboarding lifecycle (e.g., Quotation Pending, Proforma / Draft Issued, Proof Submitted, Paid / Cleared for Activation).",
        ar: "إظهار وتتبع حالة الفواتير بوضوح ضمن مرحلة الـ Onboarding (عرض سعر، مسودة فاتورة، فاتورة صادرة، إثبات تحويل مرسل، مدفوعة ومؤهلة للتفعيل).",
      },
      proposedImplementation: {
        en: "PROPOSAL: Add an 'Onboarding Billing Status' badge & milestone on the FU Entities pipeline and BPP Onboarding stepper so KAMs, Finance, and Partner Admins see payment readiness before activation.",
        ar: "مقترح: إضافة مؤشر وخطوة «حالة فوترة الـ Onboarding» في جدول الجهات في FU وفي شريط مراحل التأسيس في BPP لتوضيح جاهزية الدفع قبل التفعيل.",
      },
      impactAnalysis: {
        en: "Low-to-Medium impact: enhances FU Entities list columns, BPP Onboarding summary, and Finance review queue.",
        ar: "تأثير منخفض إلى متوسط: يضيف أعمدة ومؤشرات في قائمة الجهات في FU وشاشة التأسيس في BPP وطابور المالية.",
      },
      dependencies: [],
      acceptanceCriteria: [
        { en: "FU Entities table & BPP onboarding view display live billing status milestone.", ar: "يعرض جدول الجهات في FU وشاشة التأسيس في BPP حالة الفاتورة الحية." },
      ],
      decisionQuestions: [
        {
          en: "Should a Proforma / Onboarding invoice be issued before final Management signature or immediately upon partner acceptance?",
          ar: "هل تُصدر فاتورة مبدئية (Proforma) قبل التوقيع النهائي للإدارة أم فور قبول الشريك للاتفاقية؟",
        },
      ],
      showBeforeAfter: false,
      beforeAfter: [],
      showWorkflow: false,
      workflow: [],
      updatedAt: now,
    },
    {
      id: "req-hybrid-payment",
      code: "REQ-06",
      moduleId: "mod-m08",
      topicId: "topic-payment-module",
      version: 1,
      title: {
        en: "Custom Payment Module: Mix of In-Advance + Installments",
        ar: "نموذج دفع مخصص (خليط: دفعة مقدمة + أقساط)",
      },
      requestedBy: { en: "Not Specified", ar: "غير محدد" },
      source: "Demo Feedback",
      sources: ["Demo Feedback"],
      sourceRef: "After Demo/Demo Feedback.docx — Bullet #2",
      relatedUserStoryIds: ["US-FU-08", "US-FU-11", "US-BPP-04"],
      relatedBusinessRules: ["BPP-01 J10", "BPP-01 J13"],
      affectedModules: ["M02 · Beneficial Portal (BPP)", "M08 · Finance & Billing", "M01 · Memberships"],
      requirementType: "New",
      currentState: {
        en: "Beneficial agreements currently support mutually exclusive payment models: 100% In-Advance (single invoice), Installments (equal split across N invoices), Self-Payment, or Credit Limit.",
        ar: "تدعم اتفاقيات الجهات المستفيدة حالياً نماذج دفع منفصلة فقط: دفع مقدم 100% (فاتورة واحدة)، أو أقساط متساوية، أو دفع ذاتي، أو حد ائتماني.",
      },
      requestedState: {
        en: "Add a customizable hybrid payment model combining an upfront In-Advance payment (fixed amount or %) plus scheduled Installments for the remaining balance.",
        ar: "إضافة نموذج دفع مخصص يجمع بين دفعة مقدمة (مبلغ ثابت أو نسبة مئوية) مع جدولة المبلغ المتبقي على أقساط محددة التواريخ والقيم.",
      },
      proposedImplementation: {
        en: "PROPOSAL: Add 'Custom Mix (Advance + Installments)' to the Agreement Payment Model selector. KAM defines Advance % or Amount (due at activation) + number/dates/amounts of remaining installments (auto-validated to equal 100% of net quotation). Finance receives the exact draft invoice schedule upon activation.",
        ar: "مقترح: إضافة خيار «مخصص (دفعة مقدمة + أقساط)» في شاشة الاتفاقية، حيث يحدد الـ KAM نسبة/مبلغ الدفعة المقدمة + عدد وتواريخ وقيم الأقساط المتبقية (مع تحقق تلقائي أن المجموع = 100%). وتُنشأ مسودات الفواتير تلقائياً للمالية عند التفعيل.",
      },
      impactAnalysis: {
        en: "Medium-to-High impact: affects Agreement builder (FU), Quotation/Billing view (BPP), Draft Invoice generator, and Tier Paid-Balance activation rules.",
        ar: "تأثير متوسط إلى مرتفع: يمس شاشة بناء الاتفاقيات (FU)، الفوترة (BPP)، مولد مسودات الفواتير، وقواعد احتساب الرصيد المدفوع لتفعيل الأعضاء.",
      },
      dependencies: [{ en: "Finance confirmation on seat activation unlock threshold", ar: "تأكيد المالية لقاعدة فتح رصيد الأعضاء عند سداد المقدم" }],
      acceptanceCriteria: [
        { en: "Sum of Advance + Installments must strictly equal 100% of net agreement value.", ar: "مجموع الدفعة المقدمة والأقساط يجب أن يساوي 100% من صافي قيمة الاتفاقية." },
        { en: "Activation generates separate draft invoices for Advance and each Installment.", ar: "عند التفعيل تتولد مسودات فواتير منفصلة للدفعة المقدمة ولكل قسط." },
      ],
      decisionQuestions: [
        {
          en: "When the upfront Advance portion is paid (e.g., 30%), should the entity unlock 100% of contracted member seats immediately or only seats proportional to the paid amount?",
          ar: "عند سداد الدفعة المقدمة فقط (مثلاً 30%)، هل يُفتح للجهة تفعيل 100% من الأعضاء المتعاقد عليهم أم بما يعادل النسبة المدفوعة فقط؟",
        },
        {
          en: "Should installment amounts allow uneven custom splits (e.g., 40% advance, 30% month 3, 30% month 6) or equal remaining splits only?",
          ar: "هل يُسمح بأقساط غير متساوية (مثل 40% مقدم + 30% + 30%) أم تقسيم المتبقي بالتساوي فقط؟",
        },
      ],
      showBeforeAfter: true,
      beforeAfter: [
        {
          id: "ba-pay-1",
          before: {
            en: "Single-mode selection: either 100% In-Advance OR equal Installments",
            ar: "اختيار أحادي: إما دفع مقدم كامل أو أقساط متساوية فقط",
          },
          after: {
            en: "Hybrid schedule builder: Advance %/AED + custom Installment milestones totaling 100%",
            ar: "منشئ جدول دفع هجين: دفعة مقدمة (نسبة أو مبلغ) + أقساط مرنة مجموعها 100%",
          },
        },
      ],
      showWorkflow: true,
      workflowTitle: {
        en: "Proposed Flow: Hybrid Advance + Installment Billing",
        ar: "المسار المقترح: الفوترة الهجينة (مقدم + أقساط)",
      },
      workflow: [
        {
          id: "wf-p1",
          actor: "KAM",
          system: "FU Agreements",
          title: { en: "Configure Mix Schedule", ar: "إعداد جدول الدفع المختلط" },
          description: {
            en: "Sets Advance (e.g. 40% due Day 0) + 3 Installments (20% each) matching quotation total.",
            ar: "يحدد الدفعة المقدمة (مثلاً 40%) + 3 أقساط (20% لكل قسط) مطابقة لإجمالي العرض.",
          },
          badge: { en: "Validated 100%", ar: "تحقق 100%" },
        },
        {
          id: "wf-p2",
          actor: "Finance",
          system: "FU Billing",
          title: { en: "Approve & Issue Schedule", ar: "اعتماد وإصدار الفواتير" },
          description: {
            en: "Reviews Advance & Installment draft invoices; issues Advance immediately & schedules installments.",
            ar: "تراجع المالية المسودات وتصدر فاتورة الدفعة المقدمة فوراً وتجدول الأقساط.",
          },
        },
        {
          id: "wf-p3",
          actor: "Beneficial Partner",
          system: "BPP Billing",
          title: { en: "Pay Advance / Upload Proof", ar: "سداد المقدم / رفع الإثبات" },
          description: {
            en: "Pays online or uploads bank transfer proof against the Advance invoice.",
            ar: "يسدد الشريك أونلاين أو يرفع إيصال التحويل البنكي لفاتورة الدفعة المقدمة.",
          },
        },
        {
          id: "wf-p4",
          actor: "Fazaa Unified",
          system: "Balance Engine",
          title: { en: "Unlock Member Balance", ar: "تفعيل رصيد الأعضاء" },
          description: {
            en: "Upon Finance confirmation, seat balance unlocks per agreed rule and upcoming installments are tracked.",
            ar: "فور تأكيد المالية يُفعَّل رصيد الأعضاء حسب القاعدة المعتمدة وتُتابع الأقساط القادمة.",
          },
        },
      ],
      updatedAt: now,
    },
    {
      id: "req-gov-hr-tax-credit",
      code: "REQ-07",
      moduleId: "mod-m08",
      topicId: "topic-payment-module",
      version: 1,
      title: {
        en: "Automated Electronic Tax Invoices, SOA & Auto Credit Notes on Downgrade",
        ar: "الفواتير الضريبية الإلكترونية التلقائية، كشف الحساب (SOA) و Credit Note عند التخفيض",
      },
      requestedBy: { en: "Not Specified", ar: "غير محدد" },
      source: "Moataz — Pain Points",
      sources: ["Moataz — Pain Points"],
      sourceRef: "specifications 23-10-2026 (From Moataz- Pain Points).pdf — Item #3",
      relatedUserStoryIds: ["US-FU-11", "US-BPP-04", "US-M01-38"],
      relatedBusinessRules: ["BPP-01 J13", "M01-BR-36"],
      affectedModules: ["M02 · Beneficial Portal (BPP)", "M08 · Finance & Billing"],
      requirementType: "Existing Gap",
      currentState: {
        en: "Invoices currently state 'VAT included / not included' without tax calculation, no Statement of Account (SOA) ledger, and no automatic Credit Note generation when a member tier is downgraded.",
        ar: "توضح الفواتير الحالية فقط «شامل/غير شامل الضريبة» دون احتساب ضريبي فعلي، ولا يوجد كشف حساب (SOA) أو إصدار تلقائي لإشعار دائن (Credit Note) عند تخفيض فئة العضوية.",
      },
      requestedState: {
        en: "Provide government/semi-government HR admins with automated electronic tax invoices, Statement of Account (SOA), full transaction history, and automatic Credit Notes whenever a downgrade creates a financial adjustment.",
        ar: "توفير فواتير ضريبية إلكترونية تلقائية لموظفي الموارد البشرية بالجهات الحكومية، وكشف حساب (SOA) وسجل معاملات كامل، مع إصدار Credit Note تلقائي عند أي تسوية مالية ناتجة عن تخفيض الفئة.",
      },
      proposedImplementation: {
        en: "PROPOSAL: Add VAT calculation engine (UAE 5% configurable) + Tax Invoice PDF template with TRN, add a live 'Statement of Account (SOA)' ledger tab in BPP & FU Billing, and auto-generate a Draft Credit Note for Finance approval on approved downgrades.",
        ar: "مقترح: إضافة حاسبة ضريبة القيمة المضافة (5% قابلة للتعديل) وقالب فاتورة ضريبية برقم ضريبي، وتبويب كشف حساب (SOA) حي في BPP و FU، مع إنشاء مسودة Credit Note تلقائياً عند اعتماد تخفيض الفئة.",
      },
      impactAnalysis: {
        en: "Medium-to-High impact: requires Finance sign-off on UAE tax formatting and alignment with Oracle ERP posting policies.",
        ar: "تأثير متوسط إلى مرتفع: يتطلب اعتماد المالية لصيغة الفاتورة الضريبية الإماراتية والتوافق مع ترحيل Oracle.",
      },
      dependencies: [{ en: "Oracle ERP / Finance TRN template alignment", ar: "مواءمة قالب الفاتورة الضريبية مع Oracle والمالية" }],
      acceptanceCriteria: [
        { en: "BPP HR Admin can view/download SOA with all invoices, payments & credit notes.", ar: "يستطيع مسؤول HR عرض وتنزيل كشف الحساب SOA شاملاً الفواتير والدفعات والإشعارات الدائنة." },
      ],
      decisionQuestions: [
        {
          en: "Will electronic tax invoices and credit notes be generated directly by Fazaa Unified or fetched from Oracle ERP?",
          ar: "هل ستُصدر الفواتير الضريبية وإشعارات الـ Credit Note مباشرة من نظام فزعة الموحد أم من نظام Oracle؟",
        },
      ],
      showBeforeAfter: false,
      beforeAfter: [],
      showWorkflow: false,
      workflow: [],
      updatedAt: now,
    },
    {
      id: "req-consignment-entity-voucher",
      code: "REQ-08",
      moduleId: "mod-m08",
      topicId: "topic-payment-module",
      version: 1,
      title: {
        en: "Voucher Consignment Settlement & Beneficial Entity-Specific Voucher Pricing",
        ar: "تسوية قسائم الأمانة (Consignment) وتسعير القسائم الخاص بكل جهة مستفيدة",
      },
      requestedBy: { en: "Not Specified", ar: "غير محدد" },
      source: "John Doc Comparison",
      sources: ["John Doc Comparison"],
      sourceRef: "Fazaa_Stories_vs_Mockup — M05 (US-FU-36, US-FU-40, US-MPP-12)",
      relatedUserStoryIds: ["US-FU-36", "US-FU-40", "US-MPP-12", "US-MPP-13", "US-MPP-15"],
      relatedBusinessRules: ["NR-04", "NR-05", "NR-10"],
      affectedModules: ["M05 · Vouchers & Inventory", "M08 · Finance & Billing"],
      requirementType: "Existing Gap",
      currentState: {
        en: "Mockup currently supports Bulk and Installments voucher contracts only. Consignment settlements (pay only for sold vouchers + 'To be returned to issuer' mark on unsold units) and entity-specific voucher selling prices are not yet built.",
        ar: "يدعم الـ Mockup حالياً عقود القسائم بنظام الدفعة الواحدة (Bulk) والأقساط فقط؛ بينما تسويات الأمانة (Consignment) ووسم القسائم غير المباعة والتسعير الخاص بكل جهة مستفيدة غير مبنية بعد.",
      },
      requestedState: {
        en: "Support Consignment voucher contracts with configurable settlement periods (sold qty × purchase price), automatic marking of unsold codes as 'To be returned to issuer' at contract end, and per-entity voucher selling prices.",
        ar: "دعم عقود قسائم الأمانة بفترات تسوية قابلة للتخصيص (الكمية المباعة × سعر الشراء)، ووسم القسائم غير المباعة بـ «للإرجاع للمُصدِر» عند انتهاء العقد، وإتاحة سعر بيع مخصص لكل جهة مستفيدة.",
      },
      proposedImplementation: {
        en: "PROPOSAL: Implement Consignment Settlement job + Finance confirmation queue in FU Payments to Merchants, and add an 'Entity Price Overrides' sub-table on each Voucher Inventory item (with Legal & Finance approval for post-publish edits).",
        ar: "مقترح: إضافة حساب تسويات الأمانة وطابور اعتمادها في المالية، وجدول «استثناءات أسعار الجهات» داخل مخزون كل قسيمة (مع اعتماد القانونية والمالية لأي تعديل بعد النشر).",
      },
      impactAnalysis: {
        en: "Medium impact: concentrated inside M05 Voucher Inventory, Merchant Payments, and Website voucher price resolution.",
        ar: "تأثير متوسط: يتركز في مخزون القسائم M05 ومدفوعات التجار وعرض السعر في الموقع.",
      },
      dependencies: [],
      acceptanceCriteria: [
        { en: "Unsold consignment vouchers auto-marked 'To be returned to issuer' at contract end.", ar: "تُوسم القسائم غير المباعة تلقائياً بـ «للإرجاع للمصدر» عند نهاية العقد." },
      ],
      decisionQuestions: [
        {
          en: "Are Consignment vouchers and Entity-Specific voucher pricing required for Phase 1 Go-Live or Phase 2?",
          ar: "هل قسائم الأمانة وتسعير القسائم الخاص بالجهات مطلوبان للإطلاق الأول (Phase 1) أم للمرحلة الثانية؟",
        },
      ],
      showBeforeAfter: false,
      beforeAfter: [],
      showWorkflow: false,
      workflow: [],
      updatedAt: now,
    },
    {
      id: "req-elsa-5-levels",
      code: "REQ-09",
      moduleId: "mod-m12",
      topicId: "topic-approval-workflow",
      version: 1,
      title: {
        en: "Customize Approval Workflow (Elsa) from 4 Levels to 5 Levels (Dynamic Tabs)",
        ar: "تخصيص مسار الاعتمادات (Elsa) من 4 مستويات إلى 5 مستويات بتبويبات ديناميكية",
      },
      requestedBy: { en: "Not Specified", ar: "غير محدد" },
      source: "Demo Feedback",
      sources: ["Demo Feedback"],
      sourceRef: "After Demo/Demo Feedback.docx — Bullet #6",
      relatedUserStoryIds: ["US-FU-05", "US-FU-10", "US-FU-23", "US-FU-24"],
      relatedBusinessRules: ["RR-09", "RR-10", "RR-11", "MPP-01 R6"],
      affectedModules: [
        "M12 · Platform & Approvals",
        "M02 · Beneficial Portal (BPP)",
        "M03 · Merchant Portal (MPP)",
        "M04 · Offers & Marketplace",
        "M05 · Vouchers & Inventory",
      ],
      requirementType: "Change",
      currentState: {
        en: "Approval routing is currently a fixed 4-level pattern: KAM, Finance, and Legal in parallel, followed by Management final approval (then Marketing for design/publishing), with static role approval screens.",
        ar: "مسار الاعتمادات حالياً ثابت على 4 مستويات: KAM والمالية والقانونية بالتوازي، ثم الاعتماد النهائي للإدارة (يليها التسويق للنشر)، مع شاشات ثابتة لكل دور.",
      },
      requestedState: {
        en: "Use Elsa Workflows to support configurable approval chains up to 5 levels (e.g., adding a 5th executive/committee level or conditional thresholds), with Dynamic Approval Tabs generated automatically in FU based on the active workflow definition.",
        ar: "استخدام محرك Elsa Workflows لدعم مسارات اعتماد مرنة حتى 5 مستويات (مثل إضافة مستوى إداري/لجنة خامس أو شروط حسب قيمة العقد/الخصم)، مع توليد تبويبات الاعتمادات في FU ديناميكياً حسب تعريف المسار.",
      },
      proposedImplementation: {
        en: "PROPOSAL: Embed Elsa Workflow engine definitions per entity type (BPP Agreements, Merchant Contracts, Offer Items, Voucher Items, Cancellations). Each stage defines Role(s), Parallel vs. Sequential execution, Condition (e.g., Discount > 10% or Contract > AED X triggers Level 5), and Return Target. FU dynamically renders approval inbox tabs from Elsa's active stages for the signed-in staff role.",
        ar: "مقترح: ربط محرك Elsa لتعريف مسارات منفصلة لكل نوع معاملة (اتفاقيات الجهات، عقود التجار، العروض، القسائم، الإلغاءات)، مع تحديد الأدوار والتوازي/التتابع والشروط (مثل تفعيل المستوى الخامس عند خصم > 10% أو قيمة محددة)، وتوليد تبويبات شاشة الاعتمادات في FU ديناميكياً حسب مراحل Elsa النشطة.",
      },
      impactAnalysis: {
        en: "High architectural impact: replaces hardcoded approval columns/screens with a metadata-driven Elsa execution engine and dynamic inbox UI.",
        ar: "تأثير معماري مرتفع: يستبدل شاشات الاعتماد الثابتة بمحرك Elsa ديناميكي وواجهة تبويبات تتشكل تلقائياً من تعريف المسار.",
      },
      dependencies: [{ en: "Approval authority matrix & L5 threshold rules from Fazaa", ar: "مصفوفة صلاحيات الاعتماد وشروط المستوى الخامس من فزعة" }],
      acceptanceCriteria: [
        { en: "Admin can add/reorder up to 5 approval stages in Elsa without redeploying FU.", ar: "يستطيع الأدمن تعديل حتى 5 مستويات اعتماد في Elsa دون إعادة نشر النظام." },
        { en: "FU Approvals page dynamically renders tabs matching the user's Elsa-assigned stages.", ar: "تظهر تبويبات الاعتماد في FU ديناميكياً حسب المراحل المسندة لدور المستخدم." },
      ],
      decisionQuestions: [
        {
          en: "Who is the exact role/title for Level 5, and is Level 5 mandatory for all items or conditional (e.g., discount exceptions / high contract value)?",
          ar: "ما هو الدور المحدد للمستوى الخامس (Level 5)، وهل هو إلزامي لكل المعاملات أم مشروط (مثلاً باستثناءات الخصم أو قيمة العقد)؟",
        },
        {
          en: "If Level 4 or Level 5 returns an item, should it restart from Level 1 or return only to the specific previous stage?",
          ar: "عند إرجاع المعاملة من المستوى الرابع أو الخامس، هل يعود المسار للبداية أم لمرحلة محددة فقط؟",
        },
      ],
      showBeforeAfter: true,
      beforeAfter: [
        {
          id: "ba-wf-1",
          before: {
            en: "Fixed 4 approval roles (KAM, Finance, Legal → Management) with static UI tabs",
            ar: "4 مستويات اعتماد ثابتة (KAM، المالية، القانونية ← الإدارة) بتبويبات شاشة ثابتة",
          },
          after: {
            en: "Elsa-powered 4-to-5 level configurable workflows with conditional routing & dynamic tabs",
            ar: "مسارات اعتماد مرنة عبر Elsa حتى 5 مستويات مع شروط ذكية وتبويبات تتولد ديناميكياً",
          },
        },
        {
          id: "ba-wf-2",
          before: {
            en: "Adding a new approval level requires code changes and redeployment",
            ar: "إضافة مستوى اعتماد جديد يتطلب تعديل الكود وإعادة النشر",
          },
          after: {
            en: "Admin edits workflow stages in Elsa configuration without development",
            ar: "تعديل مراحل ومسؤوليات الاعتماد من إعدادات Elsa بدون تطوير برمجي",
          },
        },
      ],
      showWorkflow: true,
      workflowTitle: {
        en: "Proposed Flow: Elsa Dynamic 5-Level Parallel & Branching Approval Pipeline",
        ar: "المسار المقترح: مسار الاعتماد الديناميكي ذو الـ 5 مستويات (متوازي ومتفرّع) عبر Elsa",
      },
      workflow: [
        {
          id: "wf-e1",
          actor: "Merchant Partner",
          system: "Partners Portal",
          title: { en: "Submit Contract / Offer", ar: "إرسال العقد أو العرض" },
          description: {
            en: "Partner submits item; Elsa selects the matching workflow definition.",
            ar: "يرسل الشريك المعاملة فيختار محرك Elsa المسار المطابق تلقائياً.",
          },
        },
        {
          id: "wf-e2",
          actor: "KAM",
          system: "Elsa · Parallel L1",
          title: { en: "L1 · Business / KAM Review", ar: "المستوى 1 · مراجعة الـ KAM" },
          description: {
            en: "Validates commercial terms, tier minimums & partner compliance.",
            ar: "مراجعة الشروط التجارية ونسب الخصم وتوافق الشريك.",
          },
          badge: { en: "Parallel Lane", ar: "مسار متوازي" },
          parallelGroup: "review-triad",
        },
        {
          id: "wf-e3",
          actor: "Finance",
          system: "Elsa · Parallel L2",
          title: { en: "L2 · Finance Review", ar: "المستوى 2 · مراجعة المالية" },
          description: {
            en: "Validates pricing, VAT, payment schedule & margin impact.",
            ar: "مراجعة الأسعار والضريبة وجدول الدفع والأثر المالي.",
          },
          badge: { en: "Parallel Lane", ar: "مسار متوازي" },
          parallelGroup: "review-triad",
        },
        {
          id: "wf-e4",
          actor: "Legal",
          system: "Elsa · Parallel L3",
          title: { en: "L3 · Legal Review", ar: "المستوى 3 · المراجعة القانونية" },
          description: {
            en: "Reviews clauses, exceptions & partner contract redlines.",
            ar: "مراجعة البنود والاستثناءات والتعديلات القانونية.",
          },
          badge: { en: "Parallel Lane", ar: "مسار متوازي" },
          parallelGroup: "review-triad",
        },
        {
          id: "wf-e5",
          actor: "Management (L4)",
          system: "Elsa · Gate L4",
          title: { en: "L4 · Department Management", ar: "المستوى 4 · اعتماد الإدارة" },
          description: {
            en: "Unlocks once all 3 parallel lanes approve; decides or routes to L5.",
            ar: "يُفتح بعد اعتماد المسارات الثلاثة المتوازية؛ يعتمد أو يرفع للمستوى 5.",
          },
          badge: { en: "Decision Branch", ar: "تفرّع قرار" },
          branchLabel: {
            en: "Standard → Activate | Exception / High Value → Escalate to L5 | Returned → Partner Revision",
            ar: "قياسي ← تفعيل | استثناء أو قيمة عالية ← تصعيد للمستوى 5 | إرجاع ← تعديل الشريك",
          },
        },
        {
          id: "wf-e6",
          actor: "Executive / L5 Approver",
          system: "Elsa · Level 5 (New)",
          title: { en: "L5 · Executive Final Sign-off", ar: "المستوى 5 · الاعتماد التنفيذي النهائي" },
          description: {
            en: "Configurable 5th level for high-value contracts or exceptions; triggers activation/publishing.",
            ar: "المستوى الخامس القابل للتخصيص للعقود عالية القيمة والاستثناءات قبل التفعيل.",
          },
          badge: { en: "New L5", ar: "جديد L5" },
        },
      ],
      updatedAt: now,
    },
    {
      id: "req-legal-finance-cancellations",
      code: "REQ-10",
      moduleId: "mod-m12",
      topicId: "topic-approval-workflow",
      version: 1,
      title: {
        en: "Legal & Finance Dual-Approval for Cancellations & Post-Publish Price Changes",
        ar: "اعتماد القانونية والمالية للإلغاءات وتعديل الأسعار بعد النشر",
      },
      requestedBy: { en: "Not Specified", ar: "غير محدد" },
      source: "John Doc Comparison",
      sources: ["John Doc Comparison"],
      sourceRef: "Fazaa_Stories_vs_Mockup — M03/M04/M05/M12 (US-FU-39, US-FU-28, US-FU-32)",
      relatedUserStoryIds: ["US-FU-39", "US-FU-28", "US-FU-36", "US-FU-32", "US-FU-25"],
      relatedBusinessRules: ["NR-01", "NR-04", "NR-07", "NR-11"],
      affectedModules: [
        "M12 · Platform & Approvals",
        "M03 · Merchant Portal (MPP)",
        "M04 · Offers & Marketplace",
        "M05 · Vouchers & Inventory",
      ],
      requirementType: "Existing Gap",
      currentState: {
        en: "In the current mockup, cancellations are decided in the single-person inbox, Media/KAM can end live items directly, merchant contracts auto-renew, and post-publish voucher price edits apply immediately.",
        ar: "في الـ Mockup الحالي، تُبت الإلغاءات عبر شخص واحد، ويمكن للتسويق/KAM إنهاء العرض مباشرة، وتجدد العقود تلقائياً، وتطبق تعديلات أسعار القسائم فوراً دون اعتماد مزدوج.",
      },
      requestedState: {
        en: "Route every contract/offer/voucher cancellation (including Media/KAM end requests) and post-publish voucher price change to Legal + Finance (in any order). Disable contract auto-renewal and auto-pause live items when a contract expires without signed renewal.",
        ar: "توجيه كل طلب إلغاء لعقد/عرض/قسيمة وكل تعديل سعر قسيمة بعد النشر إلى القانونية + المالية (بأي ترتيب)، وإيقاف التجديد التلقائي لعقود التجار مع الإيقاف المؤقت التلقائي للعروض عند انتهاء العقد.",
      },
      proposedImplementation: {
        en: "PROPOSAL: Implement both as dedicated Elsa Workflow templates (2-step parallel Legal + Finance) so they automatically appear on the Legal & Finance dynamic tabs without separate custom approval screens.",
        ar: "مقترح: تنفيذها كقوالب Elsa مخصصة (خطوتين متوازيتين: القانونية + المالية) لتظهر تلقائياً في تبويبات الاعتماد الديناميكية دون شاشات مكررة.",
      },
      impactAnalysis: {
        en: "Medium impact: aligns cleanly with Elsa workflow adoption (REQ-09) and closes 5 documented BRD/SRS rule gaps (NR-01, NR-04, NR-07, NR-11).",
        ar: "تأثير متوسط: يتكامل مباشرة مع محرك Elsa (REQ-09) ويغلق 5 فجوات موثقة في قواعد العمل (NR-01, NR-04, NR-07, NR-11).",
      },
      dependencies: [{ en: "Elsa Workflow engine (REQ-09)", ar: "محرك Elsa للاعتمادات (REQ-09)" }],
      acceptanceCriteria: [
        { en: "Item remains Active/Published until BOTH Legal and Finance approve cancellation.", ar: "يبقى العقد/العرض نشطاً حتى موافقة القانونية والمالية معاً على الإلغاء." },
      ],
      decisionQuestions: [
        {
          en: "Confirm strict enforcement of NR-07 (no auto-renewal of merchant contracts + auto-pause of live offers at expiry)?",
          ar: "هل نعتمد تطبيق قاعدة NR-07 بالكامل (منع التجديد التلقائي لعقود التجار + إيقاف العروض الحية تلقائياً عند الانتهاء)؟",
        },
      ],
      showBeforeAfter: false,
      beforeAfter: [],
      showWorkflow: false,
      workflow: [],
      updatedAt: now,
    },
    {
      id: "req-uaepass-esign",
      code: "REQ-11",
      moduleId: "mod-m12",
      topicId: "topic-integrations-auth",
      version: 1,
      title: {
        en: "Electronic Signature via UAE PASS for Agreements & Contracts",
        ar: "التوقيع الإلكتروني عبر الهوية الرقمية (UAE PASS) للاتفاقيات والعقود",
      },
      requestedBy: { en: "Not Specified", ar: "غير محدد" },
      source: "Demo Feedback",
      sources: ["Demo Feedback", "Moataz — Pain Points"],
      sourceRef: "Demo Feedback.docx (#9) & Moataz Pain Points (#2)",
      relatedUserStoryIds: ["US-BPP-03", "US-MPP-06", "US-FU-23"],
      relatedBusinessRules: ["BPP-01 J4", "MPP-01 R5"],
      affectedModules: ["M02 · Beneficial Portal (BPP)", "M03 · Merchant Portal (MPP)", "M12 · Platform & Approvals"],
      requirementType: "Change",
      currentState: {
        en: "Partner acceptance/signing in BPP and MPP currently uses a simulated typed e-signature modal (name, title, typed signature + confirmation checkbox).",
        ar: "يعتمد التوقيع حالياً في BPP و MPP على محاكاة توقيع كتابي داخل نافذة (الاسم، المسمى الوظيفي، التوقيع النصي والتأكيد).",
      },
      requestedState: {
        en: "Replace the simulated typed signature with official UAE PASS Digital Signature (e-sign) for Beneficial agreements and Merchant contracts, storing the cryptographically signed PDF.",
        ar: "استبدال التوقيع النصي المحاكى بالتوقيع الإلكتروني الرسمي عبر UAE PASS لاتفاقيات الجهات المستفيدة وعقود التجار، مع حفظ نسخة الـ PDF الموقعة رقمياً.",
      },
      proposedImplementation: {
        en: "PROPOSAL: Generate final locked PDF of the agreed version → send document hash/PDF to UAE PASS Signing API → redirect signatory (Partner Authorized Signatory & Fazaa Management Signatory) to approve on UAE PASS app → receive webhook callback → store signed PDF with certificate metadata and activate contract.",
        ar: "مقترح: توليد ملف PDF نهائي مقفل للنسخة المتفق عليها ← إرساله لواجهة توقيع UAE PASS ← يعتمد المفوض (من الشريك ومن إدارة فزعة) عبر تطبيق UAE PASS ← استقبال رد التأكيد وحفظ الـ PDF الموقع رقمياً وتفعيل العقد.",
      },
      impactAnalysis: {
        en: "High external dependency: requires UAE PASS Production/Staging Signing credentials, authorized signatory Emirates ID mapping, and fallback upload path for offline wet-ink sign-off.",
        ar: "اعتماد خارجي مرتفع: يتطلب بيانات اعتماد UAE PASS Signing (Staging/Prod)، وربط رقم الهوية الإماراتية للمفوض بالتوقيع، مع إبقاء خيار رفع نسخة موقعة يدوياً كبديل طوارئ.",
      },
      dependencies: [{ en: "UAE PASS Signing API sandbox & production certificates from Fazaa", ar: "شهادات وبيانات UAE PASS Signing API من فزعة" }],
      acceptanceCriteria: [
        { en: "Signed PDF returned by UAE PASS is archived and downloadable from both FU and Portal.", ar: "حفظ نسخة الـ PDF الموقعة من UAE PASS وإتاحة تنزيلها من FU وبوابة الشركاء." },
      ],
      decisionQuestions: [
        {
          en: "Will BOTH parties (Partner Authorized Signatory and Fazaa Management) sign via UAE PASS, or Partner via UAE PASS and Fazaa internally?",
          ar: "هل سيوقع الطرفان (مفوض الشريك + إدارة فزعة) عبر UAE PASS أم الشريك فقط؟",
        },
        {
          en: "Are UAE PASS Digital Signing API sandbox credentials currently available from Fazaa?",
          ar: "هل بيانات بيئة التجربة (Sandbox) لخدمة التوقيع الرقمي في UAE PASS متوفرة حالياً لدى فزعة؟",
        },
      ],
      showBeforeAfter: true,
      beforeAfter: [
        {
          id: "ba-sign-1",
          before: {
            en: "Typed signature string saved in database (simulated)",
            ar: "توقيع نصي مكتوب يُحفظ في قاعدة البيانات (محاكاة)",
          },
          after: {
            en: "Legally binding UAE PASS cryptographically signed PDF stored with audit certificate",
            ar: "ملف PDF موقع رقمياً ومعتمد قانونياً عبر UAE PASS مع شهادة تدقيق كاملة",
          },
        },
      ],
      showWorkflow: true,
      workflowTitle: {
        en: "Proposed Flow: Dual-Party UAE PASS E-Signature",
        ar: "المسار المقترح: التوقيع الإلكتروني للطرفين عبر UAE PASS",
      },
      workflow: [
        {
          id: "wf-s1",
          actor: "Fazaa Unified",
          system: "PDF Generator",
          title: { en: "Lock Agreed PDF", ar: "تجميد نسخة PDF النهائية" },
          description: {
            en: "Generates bilingual final contract PDF after all approvals complete.",
            ar: "توليد نسخة PDF ثنائية اللغة النهائية فور اكتمال مسار الاعتمادات.",
          },
        },
        {
          id: "wf-s2",
          actor: "UAE PASS",
          system: "Signing API",
          title: { en: "Initiate Signing Request", ar: "إرسال طلب التوقيع" },
          description: {
            en: "Submits document to UAE PASS and notifies the authorized signatory.",
            ar: "إرسال المستند إلى UAE PASS وإشعار المفوض بالتوقيع على تطبيقه.",
          },
          badge: { en: "External API", ar: "تكامل خارجي" },
        },
        {
          id: "wf-s3",
          actor: "Merchant Partner",
          system: "UAE PASS App",
          title: { en: "Biometric Sign-off", ar: "التوقيع بالبصمة الرقمية" },
          description: {
            en: "Partner & Fazaa signatories approve via UAE PASS mobile app.",
            ar: "يعتمد مفوض الشريك ومفوض فزعة التوقيع عبر تطبيق UAE PASS.",
          },
        },
        {
          id: "wf-s4",
          actor: "Fazaa Unified",
          system: "Contract Vault",
          title: { en: "Archive & Activate", ar: "الأرشفة والتفعيل" },
          description: {
            en: "Webhook stores signed PDF, marks contract Active & unlocks publishing.",
            ar: "يُحفظ الـ PDF الموقع رقمياً ويُفعَّل العقد وتُفتح صلاحية النشر.",
          },
          badge: { en: "Auto-Activate", ar: "تفعيل تلقائي" },
        },
      ],
      updatedAt: now,
    },
    {
      id: "req-firebase-notifications",
      code: "REQ-12",
      moduleId: "mod-m12",
      topicId: "topic-integrations-auth",
      version: 1,
      title: {
        en: "Centralized Notification Engine (Firebase Cloud Messaging)",
        ar: "محرك الإشعارات المركزي (Firebase)",
      },
      requestedBy: { en: "Not Specified", ar: "غير محدد" },
      source: "Demo Feedback",
      sources: ["Demo Feedback"],
      sourceRef: "After Demo/Demo Feedback.docx — Bullet #10",
      relatedUserStoryIds: ["US-INT-02"],
      relatedBusinessRules: ["RR-08", "M10-BR-13", "M10-BR-14"],
      affectedModules: ["M12 · Platform & Approvals", "Mobile App", "Website (PWS / MWS)", "M10 · Support & Tickets"],
      requirementType: "New",
      currentState: {
        en: "Notifications currently operate via in-app database feeds and SMTP/Mailpit emails; no Firebase Cloud Messaging (FCM) push delivery or multi-channel dispatch engine.",
        ar: "تعمل الإشعارات حالياً داخل التطبيق وعبر البريد الإلكتروني (Mailpit في الديمو) دون محرك إشعارات فوري عبر Firebase (FCM).",
      },
      requestedState: {
        en: "Integrate Firebase (FCM) as the push notification engine alongside in-app/email/SMS channels for real-time mobile & web push alerts (approvals, tickets, renewals, offers, vouchers).",
        ar: "دمج Firebase كمحرك إشعارات فورية (Push Notifications) للموبايل والويب إلى جانب الإشعارات الداخلية والبريد والرسائل النصية لجميع أحداث النظام.",
      },
      proposedImplementation: {
        en: "PROPOSAL: Build a unified Notification Dispatcher service in FU with template registry (AR/EN/UR/ML), user preference checks, and pluggable channels: Firebase FCM (mobile/web push), Email, SMS, and In-App Bell — with delivery logging and retry queue.",
        ar: "مقترح: بناء خدمة إرسال إشعارات موحدة في FU بقوالب متعددة اللغات وتفضيلات المستخدم وقنوات قابلة للتشغيل: Firebase FCM (موبايل وويب)، البريد، SMS، والإشعار الداخلي مع سجل تسليم وإعادة محاولة.",
      },
      impactAnalysis: {
        en: "Medium impact: centralizes all notification triggers across M01–M12 and unifies mobile app push readiness.",
        ar: "تأثير متوسط: يوحد جميع محفزات الإشعارات عبر المنظومة ويجهّز إشعارات تطبيق الموبايل.",
      },
      dependencies: [{ en: "Firebase project & service account credentials", ar: "حساب وبيانات مشروع Firebase" }],
      acceptanceCriteria: [
        { en: "Push notifications deliver via FCM with delivery audit logs & fallback to email.", ar: "وصول إشعارات Firebase مع سجل تسليم وإرسال بديل بالبريد عند الحاجة." },
      ],
      decisionQuestions: [
        {
          en: "Should Firebase web push also be enabled for Partners Portal & FU Staff browsers, or Mobile App members only?",
          ar: "هل نفعّل إشعارات متصفح Firebase لموظفي فزعة والشركاء أيضاً أم لتطبيق الأعضاء فقط؟",
        },
      ],
      showBeforeAfter: false,
      beforeAfter: [],
      showWorkflow: false,
      workflow: [],
      updatedAt: now,
    },
    {
      id: "req-hybrid-tracking-ratings",
      code: "REQ-13",
      moduleId: "mod-m12",
      topicId: "topic-integrations-auth",
      version: 1,
      title: {
        en: "Hybrid Utilization Tracking (API/POS + SME Token/PIN) & Partner Ratings",
        ar: "النموذج الهجين لتتبع الاستخدام (API/POS + Token/PIN) وتقييم الشركاء",
      },
      requestedBy: { en: "Not Specified", ar: "غير محدد" },
      source: "Moataz — Pain Points",
      sources: ["Moataz — Pain Points"],
      sourceRef: "specifications 23-10-2026 (From Moataz- Pain Points).pdf — Items #5 & #6",
      relatedUserStoryIds: ["US-MPP-16", "US-MPP-17", "US-MPP-19", "US-M10-21"],
      relatedBusinessRules: ["MPP-01 R21", "M10-BR-15"],
      affectedModules: ["M03 · Merchant Portal (MPP)", "M04 · Offers & Marketplace", "Mobile App", "Website (PWS / MWS)"],
      requirementType: "Enhancement",
      currentState: {
        en: "MPP has a counter Verify & Redeem screen (member number / voucher code) and simulated API key request; website supports post-use ratings with low-rating tickets to KAM, but Partner Dashboard rating visibility and SME Token/PIN validation flow need alignment.",
        ar: "يوجد في MPP شاشة التحقق والاستبدال عند الكاشير وطلب مفتاح API محاكى، وتوجد التقييمات في الموقع، لكن عرض التقييمات والتعليقات في لوحة التاجر وتوحيد نموذج Token/PIN للشركات الصغيرة يحتاج مواءمة.",
      },
      requestedState: {
        en: "Adopt a hybrid utilization model: Large partners connect via real POS/API to validate tier & apply discount automatically; SMEs use lightweight Token/PIN validation (similar to Esaad). Surface star ratings & short comments in both Fazaa Admin Dashboard and Partner Dashboard.",
        ar: "اعتماد نموذج هجين: تكامل API/POS للشركاء الكبار للتحقق وتطبيق الخصم تلقائياً، ونظام Token/PIN اختياري للشركاء الصغار (على غرار إسعاد)، مع إظهار تقييمات وملاحظات الأعضاء في لوحة إدارة فزعة ولوحة تحكم الشريك.",
      },
      proposedImplementation: {
        en: "PROPOSAL: Expose standardized Member Verification & Redemption REST API for enterprise POS partners, retain/enhance dynamic timed Token/PIN in MPP counter screen for SMEs, and add a 'Member Ratings & Feedback' card to the MPP Merchant Dashboard (anonymized member identity per M10-BR-05).",
        ar: "مقترح: توفير واجهة REST API قياسية لأنظمة نقاط البيع للشركاء الكبار، وتعزيز كود التحقق المؤقت Token/PIN في شاشة الكاشير للشركاء الصغار، وإضافة بطاقة «تقييمات الأعضاء» في لوحة تحكم التاجر (مع إخفاء البيانات الشخصية للعضو).",
      },
      impactAnalysis: {
        en: "Medium impact: directly increases merchant utilization visibility across the ~100 existing partner APIs and thousands of SME branches.",
        ar: "تأثير متوسط: يرفع تتبع الاستخدام الفعلي لدى نحو 100 شريك API وآلاف فروع الشركات الصغيرة والمتوسطة.",
      },
      dependencies: [],
      acceptanceCriteria: [
        { en: "POS API validates active tier & records utilization; SME Token/PIN records usage without POS integration.", ar: "يتحقق API نقاط البيع من الفئة ويسجل الاستخدام، بينما يستخدم الصغار Token/PIN." },
      ],
      decisionQuestions: [
        {
          en: "Should merchant dashboards show member comments immediately or only after Fazaa moderation?",
          ar: "هل تظهر تعليقات الأعضاء في لوحة التاجر فوراً أم بعد مراجعة فريق فزعة؟",
        },
      ],
      showBeforeAfter: false,
      beforeAfter: [],
      showWorkflow: false,
      workflow: [],
      updatedAt: now,
    },
    {
      id: "req-device-limit",
      code: "REQ-14",
      moduleId: "mod-m12",
      topicId: "topic-integrations-auth",
      version: 1,
      title: {
        en: "Mobile App Device-Based Login Limit per Tier (Admin Reset & Exceptions)",
        ar: "تقييد تسجيل الدخول بعدد الأجهزة المحمولة شهرياً حسب الفئة",
      },
      requestedBy: { en: "Not Specified", ar: "غير محدد" },
      source: "Moataz — Pain Points",
      sources: ["Moataz — Pain Points", "John Doc Comparison"],
      sourceRef: "Moataz Pain Points (#7) & Stories US-M01-23 / US-M01-24",
      relatedUserStoryIds: ["US-M01-23", "US-M01-24"],
      relatedBusinessRules: ["M01-BR-13", "M12-BR-04"],
      affectedModules: ["M01 · Memberships", "Mobile App", "M12 · Platform & Approvals"],
      requirementType: "Existing Gap",
      currentState: {
        en: "Not built in the web mockup (per L-04, device limit applies to Mobile App only; US-M01-23 and US-M01-24 are currently listed as Not Covered in the mockup comparison).",
        ar: "غير مبنية في الـ Mockup الحالي للويب (وفق القاعدة L-04 التقييد لتطبيق الموبايل فقط، والقصتان US-M01-23 و US-M01-24 غير مغطاتين حالياً).",
      },
      requestedState: {
        en: "Limit monthly mobile devices per account by tier (Discount: 1, Silver: 2, Gold: 2, Platinum: 3; highest tier applies if multi-membership). Allow FU Admins to reset device count anytime, customize limits per tier/entity/initiative, and grant individual exceptions.",
        ar: "تحديد عدد الأجهزة المحمولة شهرياً حسب الفئة (الخصومات: 1، الفضية: 2، الذهبية: 2، البلاتينية: 3؛ وتُطبق أعلى فئة عند تعدد العضويات) مع تمكين الإدارة في FU من إعادة الضبط وتعديل الحدود والاستثناءات.",
      },
      proposedImplementation: {
        en: "PROPOSAL: Store device fingerprint/ID registry in FU Member Profile with monthly counter reset job on day 1 of each month, precedence logic (Individual Exception → Entity/Initiative → Tier Default), and a 'Devices & Reset' panel in FU Member 360 & Settings.",
        ar: "مقترح: حفظ سجل معرفات الأجهزة في ملف العضو مع تصفير شهري تلقائي أول كل شهر، وأولوية قواعد (استثناء فردي ← حد الجهة/المبادرة ← حد الفئة)، وإضافة لوحة «الأجهزة وإعادة الضبط» في FU Member 360 والإعدادات.",
      },
      impactAnalysis: {
        en: "Medium impact: requires Mobile App login handshake + FU Admin management controls; website access remains unrestricted.",
        ar: "تأثير متوسط: يتطلب ربط تسجيل دخول تطبيق الموبايل مع لوحة إدارة في FU بينما يظل دخول الموقع مفتوحاً.",
      },
      dependencies: [{ en: "Mobile App device identifier payload", ar: "إرسال معرف الجهاز من تطبيق الموبايل" }],
      acceptanceCriteria: [
        { en: "Precedence strictly follows Individual Exception > Entity/Initiative > Tier limit.", ar: "الأولوية: استثناء فردي > حد الجهة/المبادرة > حد الفئة." },
        { en: "Website sign-in remains unaffected when mobile device limit is reached.", ar: "يبقى الدخول عبر الموقع متاحاً حتى عند بلوغ حد أجهزة التطبيق." },
      ],
      decisionQuestions: [
        {
          en: "Confirm whether the monthly reset date is fixed on the 1st of every calendar month (as in the spec) or rolling 30 days?",
          ar: "هل نؤكد أن إعادة ضبط عدد الأجهزة تكون يوم 1 من كل شهر ميلادي أم كل 30 يوماً؟",
        },
      ],
      showBeforeAfter: false,
      beforeAfter: [],
      showWorkflow: false,
      workflow: [],
      updatedAt: now,
    },
    {
      id: "req-partner-kam-tickets",
      code: "REQ-15",
      moduleId: "mod-m10",
      topicId: "topic-support-tickets",
      version: 1,
      title: {
        en: "Beneficial & Merchant Contact Person Support Tickets Directly with KAM",
        ar: "فتح تذكرة دعم من مسؤول الجهة المستفيدة أو التاجر مباشرة مع الـ KAM عبر النظام",
      },
      requestedBy: { en: "Not Specified", ar: "غير محدد" },
      source: "Demo Feedback",
      sources: ["Demo Feedback", "John Doc Comparison"],
      sourceRef: "Demo Feedback.docx (#7 & #11) & US-M10-03",
      relatedUserStoryIds: ["US-M10-03", "US-M10-11", "US-M10-16"],
      relatedBusinessRules: ["M10-BR-10", "M10-BR-13", "RR-01", "RR-02"],
      affectedModules: ["M10 · Support & Tickets", "M02 · Beneficial Portal (BPP)", "M03 · Merchant Portal (MPP)"],
      requirementType: "New",
      currentState: {
        en: "Support tickets currently exist for Website Members (MWS → FU Support). In Partners Portal, the 'Contact your account manager' strip shows KAM email/phone without a tracked in-portal support ticket thread.",
        ar: "تتوفر تذاكر الدعم حالياً لأعضاء الموقع فقط. أما في بوابة الشركاء فزر «التواصل مع مدير الحساب» يعرض الإيميل والهاتف فقط دون نظام تذاكر متتبع داخل البوابة.",
      },
      requestedState: {
        en: "Allow Beneficial Entity and Merchant contact persons to open, reply to, attach files, and track Support Tickets directly with their assigned KAM inside the Partners Portal — routed straight into FU with SLA tracking.",
        ar: "تمكين مسؤول التواصل في الجهة المستفيدة أو التاجر من فتح تذكرة دعم ومتابعتها والرد وإرفاق الملفات مباشرة مع الـ KAM المسؤول داخل بوابة الشركاء، وتوجيهها تلقائياً في FU مع متابعة الـ SLA.",
      },
      proposedImplementation: {
        en: "PROPOSAL: Add a 'Support Tickets' menu item in Partners Portal (shared across BPP & MPP, scoped to the partner's own tickets). Tickets auto-assign to the partner's area KAM in FU (with option for KAM to involve Support/Finance/Legal and add internal-only notes hidden from the partner).",
        ar: "مقترح: إضافة قسم «تذاكر الدعم» في بوابة الشركاء (مشترك بين BPP و MPP ومحصور ببيانات الشريك)، مع إسناد التذكرة تلقائياً للـ KAM المسؤول في FU وإمكانية إشراك المالية أو القانونية أو الدعم وإضافة ملاحظات داخلية مخفية عن الشريك.",
      },
      impactAnalysis: {
        en: "Medium impact: reuses existing M10 Support Tickets engine in FU, adds Partners Portal UI + gateway endpoints, and closes part of US-M10-03.",
        ar: "تأثير متوسط: يعيد استخدام محرك تذاكر M10 في FU مع إضافة واجهة بوابة الشركاء ويغلق جزءاً من الفجوة في US-M10-03.",
      },
      dependencies: [{ en: "Notification dispatch via Firebase/Email (REQ-12)", ar: "إشعارات التحديث عبر Firebase والبريد (REQ-12)" }],
      acceptanceCriteria: [
        { en: "Partner contact sees only own organization's tickets; internal FU notes never leak.", ar: "يرى الشريك تذاكر جهته فقط ولا تظهر الملاحظات الداخلية لفزعة مطلقاً." },
      ],
      decisionQuestions: [
        {
          en: "Should partner-opened tickets route directly to the assigned KAM first, or to the central Support queue which then escalates to the KAM?",
          ar: "هل تُوجَّه تذكرة الشريك مباشرة للـ KAM المسؤول أم لطابور الدعم المركزي أولاً ثم التصعيد للـ KAM؟",
        },
      ],
      showBeforeAfter: true,
      beforeAfter: [
        {
          id: "ba-tkt-1",
          before: {
            en: "Partners email or call their KAM outside the system — untracked, no SLA",
            ar: "يتواصل الشريك مع الـ KAM عبر الإيميل أو الهاتف خارج النظام بدون تتبع أو SLA",
          },
          after: {
            en: "Tracked Support Ticket in BPP/MPP auto-routed to KAM in FU with full audit & SLA",
            ar: "تذكرة دعم متتبعة داخل BPP/MPP تُسند تلقائياً للـ KAM في FU مع سجل كامل ومؤقت SLA",
          },
        },
      ],
      showWorkflow: true,
      workflowTitle: {
        en: "Proposed Flow: Partner-to-KAM Support Ticket Lifecycle",
        ar: "المسار المقترح: دورة حياة تذكرة الدعم بين الشريك والـ KAM",
      },
      workflow: [
        {
          id: "wf-k1",
          actor: "Beneficial Partner",
          system: "BPP / MPP Portal",
          title: { en: "Open Support Ticket", ar: "فتح تذكرة دعم" },
          description: {
            en: "Partner contact picks topic, links agreement/offer/invoice & attaches files.",
            ar: "يختار الشريك الموضوع ويربط الاتفاقية أو العرض أو الفاتورة ويرفق المستندات.",
          },
        },
        {
          id: "wf-k2",
          actor: "KAM",
          system: "FU Support Inbox",
          title: { en: "Auto-Assigned with SLA", ar: "إسناد تلقائي مع SLA" },
          description: {
            en: "Ticket appears in KAM's FU inbox with category SLA timer & Firebase/Email alert.",
            ar: "تصل التذكرة لصندوق الـ KAM في FU مع مؤقت SLA وإشعار فوري.",
          },
          badge: { en: "Auto-Route", ar: "توجيه تلقائي" },
        },
        {
          id: "wf-k3",
          actor: "Finance",
          system: "FU Dept. Assist",
          title: { en: "Optional Dept. Escalation", ar: "إشراك الأقسام (اختياري)" },
          description: {
            en: "KAM involves Finance, Legal, or Support via internal comments hidden from partner.",
            ar: "يشرك الـ KAM المالية أو القانونية أو الدعم عبر ملاحظات داخلية مخفية عن الشريك.",
          },
          branchLabel: {
            en: "Resolved by KAM → Close | Needs Dept → Multi-Dept Answer Required",
            ar: "حل مباشر من الـ KAM ← إغلاق | يحتاج قسم ← انتظار رد الأقسام",
          },
        },
        {
          id: "wf-k4",
          actor: "Beneficial Partner",
          system: "BPP / MPP Portal",
          title: { en: "Resolution & Rating", ar: "الحل وإغلاق التذكرة" },
          description: {
            en: "Partner receives resolution note in portal & email, and can reopen within window if needed.",
            ar: "يستلم الشريك الحل داخل البوابة والإيميل مع إمكانية إعادة الفتح خلال المهلة المحددة.",
          },
        },
      ],
      updatedAt: now,
    },
    {
      id: "req-support-gaps",
      code: "REQ-16",
      moduleId: "mod-m10",
      topicId: "topic-support-tickets",
      version: 1,
      title: {
        en: "Support System Gaps: Omnichannel, Merchant Complaint Contest & Dashboard",
        ar: "فجوات نظام الدعم: قنوات متعددة، اعتراض التاجر على الشكوى، ولوحة مؤشرات الدعم",
      },
      requestedBy: { en: "Not Specified", ar: "غير محدد" },
      source: "John Doc Comparison",
      sources: ["John Doc Comparison"],
      sourceRef: "Fazaa_Stories_vs_Mockup — M10 (3 Not Covered, 15 Partly Covered)",
      relatedUserStoryIds: ["US-M10-06", "US-M10-09", "US-M10-10", "US-M10-18", "US-M10-19", "US-M10-22"],
      relatedBusinessRules: ["M10-BR-02", "M10-BR-05", "M10-BR-08"],
      affectedModules: ["M10 · Support & Tickets", "M03 · Merchant Portal (MPP)"],
      requirementType: "Existing Gap",
      currentState: {
        en: "Mockup covers basic member ticket lifecycle & low-rating escalation, while WhatsApp tickets, phone/counter logging, AI triage, Merchant complaint outcome/contestation (US-M10-18/19), and full Support KPI dashboard are not yet built.",
        ar: "يغطي الـ Mockup دورة التذاكر الأساسية للأعضاء وتصعيد التقييم المنخفض، بينما تذاكر واتساب والهاتف/المركز، وتصنيف الذكاء الاصطناعي، واعتراض التاجر على الشكوى، ولوحة مؤشرات الدعم غير مكتملة بعد.",
      },
      requestedState: {
        en: "Decide prioritization across remaining M10 capabilities: Partner tickets (REQ-15), Merchant complaint outcome & contest window, WhatsApp Business integration, Call/Counter logging, and Support SLA/CSAT dashboard.",
        ar: "تحديد الأولويات لباقي قدرات M10: تذاكر الشركاء (REQ-15)، عرض نتيجة الشكوى للتاجر ونافذة الاعتراض، ربط واتساب، تسجيل تذاكر الهاتف/المركز، ولوحة مؤشرات SLA والرضا.",
      },
      proposedImplementation: {
        en: "PROPOSAL: Split M10 into Phase 1 (Partner-to-KAM tickets + Configurable statuses/SLA + Merchant complaint outcome/contest + Support KPI dashboard) and Phase 2 (WhatsApp Business API + AI auto-triage + Counter Emirates ID reader).",
        ar: "مقترح: تقسيم M10 إلى المرحلة الأولى (تذاكر الشركاء مع KAM + حالات و SLA مرنة + اعتراض التاجر + لوحة مؤشرات الدعم) والمرحلة الثانية (واتساب للأعمال + التصنيف بالذكاء الاصطناعي + قارئ الهوية بالمركز).",
      },
      impactAnalysis: {
        en: "Medium impact: staging WhatsApp & AI triage into Phase 2 de-risks launch while delivering core SLA & partner ticketing immediately.",
        ar: "تأثير متوسط: ترحيل واتساب والذكاء الاصطناعي للمرحلة الثانية يقلل مخاطر الإطلاق مع تسليم جوهر التذاكر والـ SLA فوراً.",
      },
      dependencies: [{ en: "Verified WhatsApp Business account acceptance for Phase 2", ar: "حساب واتساب أعمال موثق للمرحلة الثانية" }],
      acceptanceCriteria: [
        { en: "Phased scope agreed and mapped to Sprint backlog.", ar: "اعتماد تقسيم المراحل وربطه بخطة السبرنتات." },
      ],
      decisionQuestions: [
        {
          en: "Do you approve the Phase 1 vs. Phase 2 split for M10 Support features?",
          ar: "هل توافقون على تقسيم ميزات الدعم (M10) بين المرحلة الأولى والثانية كما هو مقترح؟",
        },
      ],
      showBeforeAfter: false,
      beforeAfter: [],
      showWorkflow: false,
      workflow: [],
      updatedAt: now,
    },
    {
      id: "req-diff-cost-report",
      code: "REQ-17",
      moduleId: "mod-m11",
      topicId: "topic-critical-gaps",
      version: 1,
      title: {
        en: "Member List Diff Comparison & Monthly Cost Report (BPP & FU)",
        ar: "مقارنة قائمة الأعضاء الجديدة بالحاليين وتقرير التكلفة الشهري (BPP و FU)",
      },
      requestedBy: { en: "Not Specified", ar: "غير محدد" },
      source: "John Doc Comparison",
      sources: ["John Doc Comparison"],
      sourceRef: "Fazaa_Stories_vs_Mockup — M01/M02 (US-BPP-14, US-BPP-13, US-FU-35, US-M01-08)",
      relatedUserStoryIds: ["US-BPP-14", "US-BPP-13", "US-FU-35", "US-M01-08", "US-M01-46", "US-M01-47"],
      relatedBusinessRules: ["NR-06", "NR-08", "NR-09", "M01-BR-19", "M01-BR-27"],
      affectedModules: ["M01 · Memberships", "M02 · Beneficial Portal (BPP)", "M08 · Finance & Billing"],
      requirementType: "Existing Gap",
      currentState: {
        en: "Uploading an Excel member list validates rows as new entries without comparing against current entity members (New / Changed / Not in file), and neither BPP nor FU includes the 3-column Monthly Cost Report.",
        ar: "يرفع ملف Excel حالياً الصفوف كأعضاء جدد دون مقارنتها بالقائمة الحالية (جديد / متغير / غير موجود)، ولا يتوفر تقرير التكلفة الشهري ذو الـ 3 أعمدة في BPP أو FU.",
      },
      requestedState: {
        en: "1) Never overwrite existing members on re-upload; output a downloadable Differences List (New, Changed, Not in file) where only New rows are submitted and changes trigger KAM change requests.\n2) Provide identical Monthly Cost Report in BPP and FU (Member Name, Member Cost, Descendants' Cost — full subscription price, Excel/PDF export).",
        ar: "1) عدم استبدال الأعضاء الحاليين عند إعادة الرفع، وإظهار قائمة فروقات قابلة للتنزيل (جديد، متغير، غير موجود بالملف) بحيث تُرسل الصفوف الجديدة فقط وتُنشأ طلبات تغيير للباقي.\n2) توفير تقرير التكلفة الشهري المتطابق في BPP و FU (اسم العضو، تكلفة العضو، تكلفة التابعين بالسعر الكامل مع تصدير Excel/PDF).",
      },
      proposedImplementation: {
        en: "PROPOSAL: Add Step 2.5 'Compare with Current Members' in the Upload Wizard (matching by Emirates ID / mobile) + 'Request Change' quick actions on Changed/Missing rows, and add a 'Monthly Cost Report' tab under BPP Billing & FU Entity Billing reading the exact same API.",
        ar: "مقترح: إضافة خطوة «المقارنة مع الأعضاء الحاليين» داخل معالج الرفع مع أزرار إرسال طلب تغيير للفروقات، وتبويب «تقرير التكلفة الشهري» في فوترة BPP و FU يقرأ من نفس الواجهة لضمان تطابق الأرقام 100%.",
      },
      impactAnalysis: {
        en: "Medium impact: high operational value for HR admins (already flagged in Demo-Fazaa Future Scope checklist).",
        ar: "تأثير متوسط بقيمة تشغيلية عالية جداً لإدارات الموارد البشرية (وكانت مدرجة مسبقاً في Future Scope).",
      },
      dependencies: [],
      acceptanceCriteria: [
        { en: "Re-uploading 50 current + 10 new keeps 50 untouched and submits only the 10 New rows.", ar: "إعادة رفع 50 حالياً + 10 جدد تبقي الـ 50 دون تعديل وترسل الـ 10 الجدد فقط." },
        { en: "BPP and FU Monthly Cost Reports return identical 3-column figures.", ar: "تقرير التكلفة الشهري في BPP و FU يعرض نفس الأرقام تماماً." },
      ],
      decisionQuestions: [
        {
          en: "Should both Member List Diff Comparison and Monthly Cost Report be prioritized into Phase 1 immediately?",
          ar: "هل نعتمد إدراج مقارنة قوائم الأعضاء وتقرير التكلفة الشهري ضمن أولويات المرحلة الأولى فوراً؟",
        },
      ],
      showBeforeAfter: true,
      beforeAfter: [
        {
          id: "ba-diff-1",
          before: {
            en: "Re-uploading a full HR Excel treats existing employees as duplicate/new rows",
            ar: "إعادة رفع ملف HR كامل يعامل الموظفين الحاليين كصفوف مكررة أو جديدة",
          },
          after: {
            en: "Auto-diff splits into New / Changed / Not in File; existing members untouched",
            ar: "مقارنة تلقائية تقسم الملف إلى جديد / متغير / غير موجود دون المساس بالحاليين",
          },
        },
      ],
      showWorkflow: false,
      workflow: [],
      updatedAt: now,
    },
    {
      id: "req-m11-reporting",
      code: "REQ-18",
      moduleId: "mod-m11",
      topicId: "topic-critical-gaps",
      version: 1,
      title: {
        en: "M11 Management Dashboards, KPI Dictionary & Custom Report Builder",
        ar: "لوحات الإدارة (M11)، قاموس المؤشرات، ومنشئ التقارير المخصصة",
      },
      requestedBy: { en: "Not Specified", ar: "غير محدد" },
      source: "John Doc Comparison",
      sources: ["John Doc Comparison"],
      sourceRef: "Fazaa_Stories_vs_Mockup — M11 (18 of 19 Stories Not Covered)",
      relatedUserStoryIds: ["US-M11-01", "US-M11-02", "US-M11-04", "US-M11-07", "US-M11-17", "US-M11-18"],
      relatedBusinessRules: ["M11-BR-01", "M11-BR-02", "M11-BR-10", "M11-BR-11"],
      affectedModules: ["M11 · Dashboards & Reporting", "M01 · Memberships", "M10 · Support & Tickets"],
      requirementType: "Existing Gap",
      currentState: {
        en: "Only Member 360 (US-M11-15) is partly covered in FU. The shared reporting database (hourly refresh), KPI dictionary, revenue/prospect targets, executive role-based dashboards, module report templates, and custom report builder are not yet built.",
        ar: "فقط شاشة Member 360 مغطاة جزئياً في FU؛ بينما قاعدة بيانات التقارير الموحدة، قاموس مؤشرات الأداء، أهداف الإيرادات، لوحات الإدارة حسب الدور، ومنشئ التقارير المخصصة غير مبنية بعد.",
      },
      requestedState: {
        en: "Confirm phasing and target BI approach for M11 (18 stories): dedicated reporting DB refreshed hourly, role-based executive KPIs (no PII), module Excel/PDF templates, and self-service report builder with scheduled email delivery.",
        ar: "تحديد مراحل التنفيذ وتقنية الـ BI المستهدفة لوحدة M11 (18 قصة): قاعدة بيانات تقارير محدّثة كل ساعة، لوحات قيادة حسب الدور بدون بيانات شخصية، قوالب تقارير جاهزة، ومنشئ تقارير وجدولة بالبريد.",
      },
      proposedImplementation: {
        en: "PROPOSAL: Deliver M11 in two waves — Wave 1: Reporting DB + core Management Executive Dashboard + Ready Module Reports (Excel/PDF). Wave 2: KPI Formula Dictionary + Self-Service Report Builder & Email Scheduler.",
        ar: "مقترح: تسليم M11 على مرحلتين — الموجة 1: قاعدة بيانات التقارير + لوحة القيادة التنفيذية + تقارير الوحدات الجاهزة (Excel/PDF). الموجة 2: قاموس معادلات الـ KPIs + منشئ التقارير المخصصة والجدولة.",
      },
      impactAnalysis: {
        en: "High effort (largest single gap in the 174-story comparison: 18/45 uncovered stories). Requires Fazaa's finalized KPI list & targets (EXT-25).",
        ar: "مجهود مرتفع (أكبر فجوة منفردة في مقارنة الـ 174 قصة: 18 من أصل 45 قصة غير مغطاة)، وتعتمد على استلام قائمة مؤشرات الأداء والأهداف النهائية من فزعة.",
      },
      dependencies: [{ en: "EXT-25: Final KPI list, targets & calculation formulas from Fazaa", ar: "EXT-25: قائمة مؤشرات الأداء والأهداف والمعادلات المعتمدة من فزعة" }],
      acceptanceCriteria: [
        { en: "Management dashboards show aggregated totals/ratios only, never PII.", ar: "تعرض لوحات الإدارة الإجماليات والنسب فقط دون أي بيانات شخصية للأعضاء." },
      ],
      decisionQuestions: [
        {
          en: "Can Fazaa provide the finalized KPI list, formulas, and targets (EXT-25) to kick off M11 Wave 1?",
          ar: "هل يمكن لفزعة تزويدنا بقائمة مؤشرات الأداء والمعادلات والأهداف المعتمدة (EXT-25) لبدء الموجة الأولى من M11؟",
        },
        {
          en: "Should M11 dashboards be custom-built inside FU or embedded via Power BI / Metabase?",
          ar: "هل تفضّلون بناء لوحات M11 بالكامل داخل FU أم تضمينها عبر أداة BI مثل Power BI؟",
        },
      ],
      showBeforeAfter: false,
      beforeAfter: [],
      showWorkflow: false,
      workflow: [],
      updatedAt: now,
    },
  ];

  return { masterModules, masterTopics, masterRequirements };
}

export function createSeedV2Store(): V2StoreData {
  const now = new Date().toISOString();
  const users = createSeedUsers();
  const { masterModules, masterTopics, masterRequirements } = createSeedMasterLibrary();
  const meetingId = "fazaa-post-demo-review-2026";

  const defaultMeeting: MeetingRecord = {
    id: meetingId,
    eyebrow: { en: "POST-DEMO REVIEW · TATWEER MEA", ar: "مراجعة ما بعد الديمو · تطوير" },
    title: { en: "Requirements & Feedback", ar: "المتطلبات وملاحظات ما بعد الديمو" },
    subtitle: {
      en: "Interactive Meeting Agenda & Live Decision Workspace",
      ar: "أجندة الاجتماع التفاعلية ومساحة اعتماد القرارات الحية",
    },
    objective: {
      en: "Align post-demo feedback, pain points, and BRD/SRS story gaps into binding Phase 1 & Phase 2 scope decisions.",
      ar: "مواءمة ملاحظات ما بعد الديمو ونقاط الألم وتحليل الفجوات لاتخاذ قرارات معتمدة لنطاق المرحلة الأولى والثانية.",
    },
    description: {
      en: "Executive review session covering Dynamic Membership Tiers, B2B/B2C Channels, Hybrid Payments, Elsa 5-Level Approvals, UAE PASS E-Sign, Firebase, Partner Tickets, and Critical Story Gaps.",
      ar: "جلسة مراجعة تنفيذية تشمل الفئات الديناميكية، قنوات B2B/B2C، الدفع المختلط، اعتمادات Elsa ذات الـ 5 مستويات، توقيع UAE PASS، Firebase، تذاكر الشركاء، والفجوات الحرجة.",
    },
    clientName: { en: "Fazaa Unified System", ar: "نظام فزعة الموحّد" },
    meetingDate: "2026-12-26",
    facilitator: `${getConfiguredAdminCredentials().fullName} · Tatweer MEA`,
    status: "in_progress",
    inviteToken: "fazaa-postdemo-" + crypto.createHash("sha256").update(meetingId).digest("hex").slice(0, 10),
    hostUserId: "usr-admin-owner",
    overviewSummary: {
      en: "Following the 24 Dec 2026 live demo of the Partners Portal (BPP/MPP), Fazaa Unified (FU), and Fazaa Website (PWS/MWS), this workspace aligns documented post-demo feedback, stakeholder pain points, and BRD/SRS story gaps to capture binding scope decisions.",
      ar: "بعد العرض الحي بتاريخ 24 ديسمبر 2026 لبوابة الشركاء (BPP/MPP) ونظام فزعة الموحد (FU) وموقع فزعة (PWS/MWS)، تهدف مساحة العمل هذه إلى مواءمة ملاحظات ما بعد الديمو ونقاط الألم الموثقة وتحليل الفجوات لاتخاذ قرارات واضحة حول نطاق التنفيذ والمراحل.",
    },
    overviewKpis: [
      {
        id: "kpi-stories",
        label: { en: "Total Documented Stories", ar: "إجمالي قصص المستخدمين" },
        value: "174",
        sublabel: { en: "80 Covered · 49 Partial · 45 Gaps", ar: "80 مغطاة · 49 جزئية · 45 فجوة" },
        tone: "navy",
      },
      {
        id: "kpi-feedback",
        label: { en: "Post-Demo Feedback Items", ar: "بنود ملاحظات ما بعد الديمو" },
        value: "11",
        sublabel: { en: "Source: Demo Feedback.docx", ar: "المصدر: ملف Demo Feedback" },
        tone: "blue",
      },
      {
        id: "kpi-pain",
        label: { en: "Stakeholder Pain Points", ar: "محاور التحسين الموثقة" },
        value: "7",
        sublabel: { en: "Source: Pain Points Spec (23 Oct)", ar: "المصدر: وثيقة نقاط الألم" },
        tone: "gold",
      },
      {
        id: "kpi-catalog",
        label: { en: "Seeded Live Catalogue", ar: "البيانات الحية المدمجة" },
        value: "2,002",
        sublabel: { en: "Merchants · 2,023 Offers · 93 Vouchers", ar: "تاجر · 2,023 عرض · 93 قسيمة" },
        tone: "emerald",
      },
    ],
    coverageStats: { covered: 80, partlyCovered: 49, notCovered: 45, total: 174 },
    configLists: DEFAULT_CONFIG_LISTS,
    nextMeetingRecommendations: {
      en: "Schedule a focused technical workshop with Fazaa Legal, Finance, and IT to finalize Elsa L5 thresholds, UAE PASS signing certificates, and M11 KPI formulas.",
      ar: "جدولة ورشة فنية مركزة مع فرق القانونية والمالية وتقنية المعلومات في فزعة لاعتماد شروط المستوى الخامس في Elsa وشهادات توقيع UAE PASS ومعادلات مؤشرات M11.",
    },
    createdAt: now,
    updatedAt: now,
  };

  const meetingAgendaItems: MeetingAgendaItem[] = masterTopics.map((tp, idx) => {
    const reqs = masterRequirements.filter((r) => r.topicId === tp.id);
    return {
      id: `ag-${tp.id}`,
      meetingId,
      order: idx + 1,
      itemType: "library_topic",
      moduleId: tp.moduleId,
      topicId: tp.id,
      selectedRequirementIds: reqs.map((r) => r.id),
      estimatedMinutes: idx === 3 || idx === 4 ? 20 : 15,
      discussionStatus: "not_started",
      completed: false,
      topicSnapshot: tp,
      requirementSnapshots: reqs,
      updatedAt: now,
    };
  });

  const meetingParticipants: MeetingParticipant[] = [
    {
      id: "mp-1",
      meetingId,
      userId: "usr-admin-owner",
      roleInMeeting: "host",
      attendanceStatus: "online",
      invitedAt: now,
      joinedAt: now,
      lastSeenAt: now,
    },
    {
      id: "mp-3",
      meetingId,
      userId: "usr-part-1",
      roleInMeeting: "participant",
      attendanceStatus: "joined",
      invitedAt: now,
      joinedAt: now,
      lastSeenAt: now,
    },
    {
      id: "mp-4",
      meetingId,
      userId: "usr-part-2",
      roleInMeeting: "participant",
      attendanceStatus: "invited",
      invitedAt: now,
    },
  ];

  const presentationSessions: PresentationSession[] = [
    {
      meetingId,
      activeTopicId: masterTopics[0].id,
      activeRequirementId: masterRequirements[0].id,
      activeStep: 0,
      expandAll: false,
      activeWorkflowStep: 0,
      updatedByUserId: "usr-admin-owner",
      updatedByName: getConfiguredAdminCredentials().fullName,
      updatedAt: now,
    },
  ];

  const decisions: MeetingDecision[] = masterRequirements.map((r) => ({
    id: `dec-${meetingId}-${r.id}`,
    meetingId,
    requirementId: r.id,
    requirementCode: r.code,
    requirementTitle: r.title,
    topicId: r.topicId,
    discussionStatus: "not_started",
    decision: "pending",
    decisionOwner: "Joint",
    targetPhase: "",
    supportingNotes: "",
    history: [],
    updatedAt: now,
  }));

  const notes: ContextualNote[] = [
    {
      id: "note-seed-1",
      meetingId,
      authorUserId: "usr-part-1",
      authorName: "Ahmed Al Suwaidi",
      authorInitials: "AS",
      authorRole: "participant",
      visitSessionId: "vis-seed-1",
      visitVersion: 1,
      visitStartedAt: now,
      noteVersion: 1,
      revisions: [],
      moduleId: "mod-m08",
      topicId: "topic-payment-module",
      requirementId: "req-hybrid-payment",
      targetElementType: "proposed_implementation",
      targetElementId: "req-hybrid-payment-proposed-implementation",
      targetElementTitle: {
        en: "Proposed Implementation — Custom Payment Module",
        ar: "التصور المقترح — نموذج الدفع المخصص",
      },
      contextTrail: {
        en: "Payment Module → Custom Payment Module (REQ-06) → Proposed Implementation",
        ar: "نموذج الدفع → نموذج الدفع المخصص (REQ-06) → التصور المقترح",
      },
      contentVersion: 1,
      content: "Can the entity configure a different installment period (e.g., quarterly vs. semi-annual) after paying the upfront advance?",
      category: "question",
      visibility: "all_participants",
      resolved: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "note-seed-2",
      meetingId,
      authorUserId: "usr-part-2",
      authorName: "Sara Al Kaabi",
      authorInitials: "SK",
      authorRole: "participant",
      visitSessionId: "vis-seed-2",
      visitVersion: 1,
      visitStartedAt: now,
      noteVersion: 1,
      revisions: [],
      moduleId: "mod-m12",
      topicId: "topic-approval-workflow",
      requirementId: "req-elsa-5-levels",
      targetElementType: "workflow_step",
      targetElementId: "req-elsa-5-levels-wf-wf-e6",
      targetElementTitle: {
        en: "Workflow Step: L5 · Executive Final Sign-off",
        ar: "خطوة المسار: المستوى 5 · الاعتماد التنفيذي النهائي",
      },
      contextTrail: {
        en: "Dynamic Approval Workflow (Elsa) → REQ-09 → Workflow Step L5",
        ar: "مسار الاعتمادات (Elsa) → REQ-09 → خطوة المستوى 5",
      },
      contentVersion: 1,
      content: "Level 5 should only trigger when discount exceeds 10% or total contract value exceeds AED 250,000.",
      category: "feedback",
      visibility: "host_shared",
      resolved: false,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const actionItems: NextAction[] = [
    {
      id: "act-1",
      meetingId,
      title: {
        en: "Confirm Level 5 approver role & conditional routing matrix for Elsa Workflows",
        ar: "تأكيد دور المستوى الخامس ومصفوفة الشروط لمسار اعتمادات Elsa",
      },
      owner: "Fazaa",
      dueDate: "2027-01-05",
      priority: "high",
      status: "open",
      relatedReqId: "req-elsa-5-levels",
      relatedReqCode: "REQ-09",
      createdByUserId: "usr-admin-owner",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "act-2",
      meetingId,
      title: {
        en: "Provide UAE PASS Digital Signing sandbox credentials & signatory mapping policy",
        ar: "توفير بيانات بيئة التجربة (Sandbox) للتوقيع الرقمي عبر UAE PASS وسياسة المفوضين",
      },
      owner: "Fazaa",
      dueDate: "2027-01-07",
      priority: "high",
      status: "open",
      relatedReqId: "req-uaepass-esign",
      relatedReqCode: "REQ-11",
      createdByUserId: "usr-admin-owner",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "act-3",
      meetingId,
      title: {
        en: "Supply pre-launch external dependencies: Cars/Amakin APIs, Google Maps key, Dubai font licence",
        ar: "توفير متطلبات الإطلاق الخارجية: APIs السيارات وأماكن، مفتاح Google Maps، وترخيص خط Dubai",
      },
      owner: "Fazaa",
      dueDate: "2027-01-12",
      priority: "medium",
      status: "open",
      createdByUserId: "usr-admin-owner",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "act-4",
      meetingId,
      title: {
        en: "Update scope baseline & sprint plan based on approved Phase 1 vs. Phase 2 decisions",
        ar: "تحديث وثيقة النطاق وخطة السبرنتات بناءً على قرارات المرحلة الأولى والثانية المعتمدة",
      },
      owner: "Tatweer",
      dueDate: "2027-01-10",
      priority: "high",
      status: "open",
      createdByUserId: "usr-admin-owner",
      createdAt: now,
      updatedAt: now,
    },
  ];

  const activityHistory: ActivityHistoryEntry[] = [
    {
      id: "hist-seed-1",
      meetingId,
      actorUserId: "usr-admin-owner",
      actorName: getConfiguredAdminCredentials().fullName,
      action: "meeting_initialized",
      entityType: "meeting",
      entityId: meetingId,
      summary: "Initialized Fazaa Post-Demo Review meeting workspace with 7 agenda topics and 18 requirements.",
      createdAt: now,
    },
  ];

  return {
    schemaVersion: 2,
    users,
    masterModules,
    masterTopics,
    masterRequirements,
    meetings: [defaultMeeting],
    meetingParticipants,
    meetingAgendaItems,
    presentationSessions,
    notes,
    decisions,
    actionItems,
    activityHistory,
  };
}
