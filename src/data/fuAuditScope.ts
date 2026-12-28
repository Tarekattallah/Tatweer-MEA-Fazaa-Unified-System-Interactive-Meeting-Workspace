import type { CatalogStory } from "@/lib/storyCatalog";
import {
  buildScreenFromDeckEntry,
  findDeckShotEntry,
  FU_ROUTE_SHOT_MAP,
} from "@/data/deckShotResolver";
import { PORTAL_FLOWS } from "@/data/portalFlows";
import { TODAY_DEMO_REFERENCE_STORY, TODAY_DEMO_STORIES } from "@/data/todayDemoPackage";

export type FuAuditGroup = "B2B" | "B2C" | "SHARED" | "MERCHANTS" | "ADMIN" | "SETTINGS";

export interface FuAuditRoute {
  id: string;
  group: FuAuditGroup;
  labelEn: string;
  labelAr: string;
  route: string;
  operationEn: string;
  operationAr: string;
  roleEn: string;
  roleAr: string;
  counterpartEn: string;
  counterpartAr: string;
  risk: "read" | "create" | "review" | "settings";
}

const route = (
  id: string,
  group: FuAuditGroup,
  labelEn: string,
  labelAr: string,
  path: string,
  operationEn: string,
  operationAr: string,
  roleEn: string,
  roleAr: string,
  counterpartEn: string,
  counterpartAr: string,
  risk: FuAuditRoute["risk"] = "read"
): FuAuditRoute => ({ id, group, labelEn, labelAr, route: path, operationEn, operationAr, roleEn, roleAr, counterpartEn, counterpartAr, risk });

export const FU_AUDIT_SCOPE: FuAuditRoute[] = [
  route("fu-home", "B2B", "FU home / B2B dashboard", "الرئيسية / لوحة B2B", "/home", "Review KPIs, requests waiting, payment proofs, renewals and partner work.", "مراجعة المؤشرات والطلبات وإثباتات الدفع والتجديدات وأعمال الشركاء.", "Super Admin / KAM", "الأدمن / مسؤول الحساب", "Beneficial and Merchant dashboards", "لوحات Beneficial وMerchant"),
  route("fu-entities", "B2B", "Beneficial entities", "الجهات المستفيدة", "/entities", "Search entities, filter stage and open the safe New entity form.", "البحث والتصفية وفتح نموذج إنشاء جهة بشكل آمن.", "KAM / Membership", "مسؤول الحساب / العضويات", "BPP entity profile", "ملف الجهة في BPP", "create"),
  route("fu-requests", "B2B", "Beneficial requests", "طلبات الجهات المستفيدة", "/requests", "Review member lists, changes, domains and payment proofs by status.", "مراجعة قوائم الأعضاء والتغييرات والنطاقات وإثباتات الدفع حسب الحالة.", "Membership / Finance", "العضويات / المالية", "BPP request status", "حالة الطلب في BPP", "review"),
  route("fu-agreements", "B2B", "Agreements", "الاتفاقيات", "/agreements", "Review agreement lifecycle, approval stage, active and unpaid records.", "مراجعة دورة الاتفاقية ومرحلة الاعتماد والسجلات النشطة وغير المدفوعة.", "KAM / Legal / Management", "مسؤول الحساب / القانوني / الإدارة", "BPP agreement view", "عرض الاتفاقية في BPP", "review"),
  route("fu-billing", "B2B", "Business billing", "فوترة الأعمال", "/billing", "Inspect invoices, payment proofs and the Review and issue action without submitting it.", "فحص الفواتير وإثباتات الدفع وفتح إجراء المراجعة دون إرساله.", "Finance", "المالية", "BPP billing and action centre", "الفوترة ومركز الإجراءات في BPP", "review"),
  route("fu-renewals", "B2B", "Renewals", "التجديدات", "/renewals", "Review renewal windows, reminders and partner follow-up.", "مراجعة مواعيد التجديد والتنبيهات والمتابعة مع الشريك.", "KAM", "مسؤول الحساب", "BPP agreement renewal", "تجديد الاتفاقية في BPP"),
  route("fu-campaigns", "B2C", "Campaigns", "الحملات", "/campaigns", "Filter campaigns by target, channel, membership and status; open the create form only.", "تصفية الحملات حسب الجمهور والقناة والعضوية والحالة وفتح نموذج الإنشاء فقط.", "Marketing", "التسويق", "WS published campaign", "الحملة المنشورة في WS", "create"),
  route("fu-initiatives", "B2C", "Initiatives", "المبادرات", "/initiatives", "Review draft, approval, open and closed initiatives.", "مراجعة المبادرات كمسودة وقيد الاعتماد ومفتوحة ومغلقة.", "Marketing / Management", "التسويق / الإدارة", "WS initiative application", "طلب المبادرة في WS", "review"),
  route("fu-events", "B2C", "Events", "الفعاليات", "/events", "Filter event inventory and inspect approval, published and completed states.", "تصفية الفعاليات ومراجعة حالات الاعتماد والنشر والإكمال.", "Marketing / Gate", "التسويق / البوابة", "WS event and Gate validation", "فعالية WS والتحقق في البوابة", "review"),
  route("fu-service-centre", "B2C", "Service centre", "مركز الخدمة", "/service-centre", "Review Card reader, Photo and Read Emirates ID modes and visit states.", "مراجعة أوضاع قارئ البطاقة والصورة وقراءة الهوية وحالات الزيارة.", "Service centre staff", "موظف مركز الخدمة", "WS member visit outcome", "نتيجة زيارة العضو في WS", "review"),
  route("fu-gate", "B2C", "Gate", "البوابة", "/gate", "Select an event and validate ticket/date/status behavior using test data.", "اختيار فعالية والتحقق من التذكرة والتاريخ والحالة ببيانات اختبار.", "Gate staff", "موظف البوابة", "WS event ticket", "تذكرة فعالية WS", "review"),
  route("fu-promotions", "B2C", "Promotions", "العروض الترويجية", "/promotions", "Review promo codes and pause/edit controls without changing a live record.", "مراجعة الأكواد وأزرار الإيقاف والتعديل دون تغيير سجل منشور.", "Marketing", "التسويق", "WS promotion consumption", "استخدام العرض في WS", "settings"),
  route("fu-orders", "B2C", "Orders and payments", "الطلبات والمدفوعات", "/orders", "Review orders/refunds tabs and payment status filters.", "مراجعة تبويبي الطلبات والاسترداد وفلاتر حالة الدفع.", "Finance / Support", "المالية / الدعم", "Member order and receipt", "طلب العضو وإيصال الدفع", "review"),
  route("fu-receipts", "B2C", "Receipts", "الإيصالات", "/receipts", "Inspect receipt review and safe View action; stop before Accept or Reject.", "فحص مراجعة الإيصال وفتح العرض؛ التوقف قبل القبول أو الرفض.", "Finance", "المالية", "Merchant payment evidence", "إثبات الدفع من التاجر", "review"),
  route("fu-direct-debits", "B2C", "Direct debits", "الخصم المباشر", "/direct-debits", "Review Stop/Start marks and bank result rows; stop before Mark done.", "مراجعة علامات الإيقاف والبدء ونتائج البنك؛ التوقف قبل تعليمها كمكتملة.", "Finance", "المالية", "Member notification", "إشعار العضو", "review"),
  route("fu-membership-sales", "B2C", "Membership sales", "مبيعات العضويات", "/membership-sales", "Filter sales by tier/channel and verify CSV export is available.", "تصفية المبيعات حسب الفئة والقناة والتحقق من إتاحة التصدير.", "Membership / Finance", "العضويات / المالية", "WS membership purchase", "شراء العضوية في WS"),
  route("fu-tasks", "SHARED", "My tasks", "مهامي", "/tasks", "Filter the task inbox, open one task, review route/version and stop before decision.", "تصفية صندوق المهام وفتح مهمة ومراجعة المسار والإصدار والتوقف قبل القرار.", "Assigned staff role", "الموظف صاحب الدور", "Partner-visible result after decision", "النتيجة التي تظهر للشريك بعد القرار", "review"),
  route("fu-members", "SHARED", "Members", "الأعضاء", "/members", "Filter B2B/B2C memberships, tier, entity and account state.", "تصفية عضويات B2B وB2C والفئة والجهة وحالة الحساب.", "Membership team", "فريق العضويات", "WS member account", "حساب العضو في WS", "review"),
  route("fu-member-requests", "SHARED", "Member requests", "طلبات الأعضاء", "/member-requests", "Review clearance, employer change, initiative and deletion request states.", "مراجعة طلبات إخلاء الطرف وتغيير جهة العمل والمبادرة وحذف البيانات.", "Membership / Support", "العضويات / الدعم", "WS member request tracking", "متابعة طلب العضو في WS", "review"),
  route("fu-tickets", "SHARED", "Support tickets", "تذاكر الدعم", "/tickets", "Review inbox filters, assignment and escalation indicators; do not create a real ticket.", "مراجعة فلاتر الصندوق والتعيين ومؤشرات التصعيد دون إنشاء تذكرة حقيقية.", "Support", "الدعم", "WS / PP ticket status", "حالة التذكرة في WS وPP", "create"),
  route("fu-memberships", "SHARED", "Membership catalogue", "كتالوج العضويات", "/memberships", "Review active, draft and website visibility states; stop before New membership.", "مراجعة العضويات النشطة والمسودات وحالة الظهور؛ التوقف قبل الإنشاء.", "Membership / Marketing", "العضويات / التسويق", "WS membership cards", "بطاقات العضوية في WS", "create"),
  route("fu-membership-deals", "SHARED", "Membership deals", "صفقات العضوية", "/membership-deals", "Review negotiating, approval/signing and active deal states.", "مراجعة حالات التفاوض والاعتماد/التوقيع والنشاط.", "KAM / Legal", "مسؤول الحساب / القانوني", "MPP co-branded membership deal", "صفقة العضوية المشتركة في MPP", "review"),
  route("fu-cars", "SHARED", "Cars", "السيارات", "/cars", "Review requests, vehicles, contracts and alerts with test data.", "مراجعة الطلبات والسيارات والعقود والتنبيهات ببيانات اختبار.", "Cars staff", "موظف السيارات", "WS car request", "طلب السيارة في WS", "review"),
  route("fu-merchant-joins", "MERCHANTS", "Merchant join requests", "طلبات انضمام التجار", "/merchant-joins", "Review submitted, accepted and rejected onboarding requests.", "مراجعة طلبات التسجيل المرسلة والمقبولة والمرفوضة.", "KAM", "مسؤول الحساب", "PP join request tracker", "متابعة طلب الانضمام في PP", "review"),
  route("fu-merchants", "MERCHANTS", "Merchants", "التجار", "/merchants", "Filter onboarding, active, renewal and low-stock merchant records.", "تصفية سجلات التهيئة والنشاط والتجديد والمخزون المنخفض.", "KAM", "مسؤول الحساب", "MPP merchant dashboard", "لوحة التاجر في MPP"),
  route("fu-merchant-requests", "MERCHANTS", "Merchant requests", "طلبات التجار", "/merchant-requests", "Review price, branch, offer, voucher, cancellation and integration request types.", "مراجعة طلبات الأسعار والفروع والعروض والقسائم والإلغاء والتكامل.", "KAM / Marketing / Finance", "مسؤول الحساب / التسويق / المالية", "MPP request state", "حالة الطلب في MPP", "review"),
  route("fu-merchant-contracts", "MERCHANTS", "Merchant contracts", "عقود التجار", "/merchant-contracts", "Review active, draft, approval and signature states.", "مراجعة حالات العقد النشط والمسودة والاعتماد والتوقيع.", "Legal / KAM", "القانوني / مسؤول الحساب", "MPP contract", "العقد في MPP", "review"),
  route("fu-offers", "MERCHANTS", "Offer review", "مراجعة العروض", "/offers", "Review Draft, In approval, Returned, Published and publish-ready states.", "مراجعة حالات المسودة والاعتماد والمرتجع والمنشور والجاهز للنشر.", "Marketing / KAM", "التسويق / مسؤول الحساب", "MPP offer submission and WS publication", "إرسال العرض في MPP ونشره في WS", "review"),
  route("fu-vouchers", "MERCHANTS", "Voucher contracts", "عقود القسائم", "/vouchers", "Review voucher contract lifecycle and inventory linkage.", "مراجعة دورة عقد القسيمة وربطه بالمخزون.", "Marketing / Finance", "التسويق / المالية", "MPP voucher contract", "عقد القسيمة في MPP", "review"),
  route("fu-inventory", "MERCHANTS", "Inventory", "المخزون", "/inventory", "Review contracted, available, sold and low-stock quantities.", "مراجعة الكميات المتعاقد عليها والمتاحة والمباعة والمنخفضة.", "Operations / Finance", "العمليات / المالية", "MPP inventory", "المخزون في MPP"),
  route("fu-batch-requests", "MERCHANTS", "Batch requests", "طلبات الدفعات", "/batch-requests", "Review code requested, submitted and approved batches; stop before upload.", "مراجعة الدفعات المطلوبة والمقدمة والمعتمدة؛ التوقف قبل الرفع.", "Operations", "العمليات", "MPP code upload", "رفع الأكواد في MPP", "review"),
  route("fu-merchant-payments", "MERCHANTS", "Payments to merchants", "مدفوعات التجار", "/merchant-payments", "Review paid, invoiced, due and overdue instalments.", "مراجعة الأقساط المدفوعة والمفوترّة والمستحقة والمتأخرة.", "Finance", "المالية", "MPP payment status", "حالة الدفع في MPP", "review"),
  route("fu-integration-requests", "MERCHANTS", "Integration requests", "طلبات التكامل", "/integration-requests", "Review submitted/approved requests and stop before issuing an API key.", "مراجعة طلبات التكامل والتوقف قبل إصدار مفتاح API.", "Super Admin / Integration", "الأدمن / التكامل", "MPP integration status", "حالة التكامل في MPP", "review"),
  route("fu-staff", "ADMIN", "Staff and roles", "الموظفون والأدوار", "/staff", "Review staff and role matrix from the identity provider.", "مراجعة مصفوفة الموظفين والأدوار القادمة من مزود الهوية.", "Super Admin", "الأدمن", "Role-restricted FU inbox", "صندوق FU المقيد بالدور"),
  route("fu-notifications", "ADMIN", "Notifications", "الإشعارات", "/notifications", "Review unread/read notification filters and history without marking all read.", "مراجعة فلاتر المقروء وغير المقروء والسجل دون تعليم الكل كمقروء.", "All staff", "كل الموظفين", "Partner/member notifications", "إشعارات الشركاء والأعضاء"),
  route("fu-workflows", "ADMIN", "Workflow definitions", "تعريفات مسارات العمل", "/workflows", "Review 16 definitions, version, publisher and Elsa Studio link.", "مراجعة 16 تعريفًا والإصدار والناشر ورابط Elsa Studio.", "Workflow Admin", "أدمن الـ Workflow", "All approval inboxes", "كل صناديق الاعتماد", "review"),
  route("fu-settings-beneficial", "SETTINGS", "Beneficial defaults", "إعدادات Beneficial الافتراضية", "/settings/ben", "Review agreement terms, eligibility and invitation defaults.", "مراجعة شروط الاتفاقية والأهلية وإعدادات الدعوات.", "Configuration Manager", "مدير الإعدادات", "BPP new records", "السجلات الجديدة في BPP", "settings"),
  route("fu-settings-merchant", "SETTINGS", "Merchant defaults", "إعدادات Merchant الافتراضية", "/settings/mer", "Review discounts, contract, offer, voucher, reminders and alert policies.", "مراجعة سياسات الخصومات والعقود والعروض والقسائم والتنبيهات.", "Configuration Manager", "مدير الإعدادات", "MPP new records", "السجلات الجديدة في MPP", "settings"),
  route("fu-settings-members", "SETTINGS", "Members and website", "الأعضاء والموقع", "/settings/mem", "Review membership, renewal, purchase, support, receipts and event policies.", "مراجعة سياسات العضوية والتجديد والشراء والدعم والإيصالات والفعاليات.", "Configuration Manager", "مدير الإعدادات", "WS member experience", "تجربة العضو في WS", "settings"),
  route("fu-settings-profile-fields", "SETTINGS", "Member profile fields", "حقول ملف العضو", "/settings/profile-fields", "Review field visibility by role; stop before Save.", "مراجعة ظهور الحقول حسب الدور والتوقف قبل الحفظ.", "Configuration Manager", "مدير الإعدادات", "WS/FU privacy behavior", "سلوك الخصوصية في WS وFU", "settings"),
  route("fu-settings-access", "SETTINGS", "Access and timings", "الدخول والتوقيتات", "/settings/acc", "Review sign-in, session and timing policies; do not edit security values.", "مراجعة سياسات الدخول والجلسات والتوقيتات دون تعديل قيم الأمان.", "Super Admin", "الأدمن", "All portals", "كل المواقع", "settings"),
  route("fu-settings-support", "SETTINGS", "Support settings", "إعدادات الدعم", "/settings/support", "Review ticket lists, attachments and merchant complaint policies.", "مراجعة قوائم التذاكر والمرفقات وشكاوى التجار.", "Configuration Manager", "مدير الإعدادات", "WS/PP support", "الدعم في WS وPP", "settings"),
  route("fu-settings-api", "SETTINGS", "Partner API and PIN", "Partner API وPIN", "/settings/papi", "Review API and member PIN policy; do not generate credentials.", "مراجعة سياسة API وPIN دون إنشاء بيانات دخول.", "Super Admin", "الأدمن", "MPP integration and member verification", "تكامل MPP والتحقق من العضو", "settings"),
  route("fu-settings-service", "SETTINGS", "Service centre settings", "إعدادات مركز الخدمة", "/settings/svc", "Review counter and payment-link validity settings.", "مراجعة إعدادات العدادات وصلاحية روابط الدفع.", "Configuration Manager", "مدير الإعدادات", "FU service centre", "مركز الخدمة في FU", "settings"),
  route("fu-settings-devices", "SETTINGS", "Devices", "الأجهزة", "/settings/devices", "Review device limits and overrides; stop before Save.", "مراجعة حدود الأجهزة والاستثناءات والتوقف قبل الحفظ.", "Configuration Manager", "مدير الإعدادات", "WS member devices", "أجهزة العضو في WS", "settings"),
  route("fu-settings-lists", "SETTINGS", "Reference lists", "القوائم المرجعية", "/settings/lists/emirates", "Review Emirates, merchant categories, tags, entity types, documents, offer types, voucher kinds, contract types, engagement types and clauses.", "مراجعة الإمارات والتصنيفات والوسوم وأنواع الجهات والمستندات والعروض والقسائم والعقود والتفاعل والبنود.", "Configuration Manager", "مدير الإعدادات", "New BPP/MPP/FU records", "السجلات الجديدة في BPP وMPP وFU", "settings"),
  route("fu-settings-notification-events", "SETTINGS", "Notification events", "أحداث الإشعارات", "/settings/notifications", "Review 52 notification events, recipients and browser push state.", "مراجعة 52 حدث إشعار والمستلمين وحالة Browser Push.", "Super Admin", "الأدمن", "Member, partner and staff messages", "رسائل العضو والشريك والموظف", "settings"),
  route("fu-settings-history", "SETTINGS", "Settings history", "سجل الإعدادات", "/settings/history", "Review configuration audit history by group, actor and date.", "مراجعة سجل تدقيق الإعدادات حسب المجموعة والمنفذ والتاريخ.", "Super Admin", "الأدمن", "Audit and compliance evidence", "أدلة التدقيق والامتثال"),
];

export function buildFuAuditCatalogStories(): CatalogStory[] {
  return FU_AUDIT_SCOPE.map((item, index) => {
    const shotKey = FU_ROUTE_SHOT_MAP[item.route] || "fu/x-home";
    const entry = findDeckShotEntry(shotKey);
    const screen = entry
      ? buildScreenFromDeckEntry(
          entry,
          `fu-audit-shot-${item.id}`,
          {
            en: `${item.labelEn} (${item.route})`,
            ar: `${item.labelAr} (${item.route})`,
          },
          {
            en: `${item.operationEn} · Extracted from ${entry.deckLabel} (Slide ${entry.slideNumber}).`,
            ar: `${item.operationAr} · مستخرجة من دليل النظام (الشريحة ${entry.slideNumber}).`,
          }
        )
      : undefined;

    return {
      storyId: `FU-AUDIT-${String(index + 1).padStart(2, "0")}`,
      title: `${item.labelEn} — safe end-to-end audit`,
      titleAr: `${item.labelAr} — تدقيق شامل آمن`,
      epic: item.group,
      feature: item.labelEn,
      featureFlow: `FU ${item.route} > inspect permissions > execute safe test-data action > verify result > handoff to ${item.counterpartEn}`,
      packageKey: "fu-audit",
      packageTitleEn: "FU Menu & Permissions Audit",
      packageTitleAr: "تدقيق قوائم وصلاحيات FU",
      packageSubtitleEn: "Every FU route, role boundary and partner handoff",
      packageSubtitleAr: "كل مسار في FU وحدود الدور وتسليم النتيجة للشريك",
      moduleTag: `FU-${item.group}`,
      personaId: `persona-fu-${item.roleEn.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      personaNameEn: item.roleEn,
      personaNameAr: item.roleAr,
      portal: "FU · Fazaa Unified (4400)",
      description: `${item.operationEn} Counterpart: ${item.counterpartEn}.`,
      descriptionAr: `${item.operationAr} الطرف المقابل: ${item.counterpartAr}.`,
      businessContext: `Audit route ${item.route} for the ${item.group} menu and record the resulting state without committing a sensitive action.`,
      businessContextAr: `تدقيق المسار ${item.route} ضمن قائمة ${item.group} والتحقق من الحالة الناتجة دون تنفيذ إجراء حساس غير معتمد.`,
      inScope: [item.operationEn, `Expected handoff: ${item.counterpartEn}`, "Test data only"],
      outScope: ["Real payment", "Real notification", "Delete, approval or security changes"],
      businessRules: [`Only ${item.roleEn} should execute this route.`, "Sensitive actions require explicit approval before commit.", "The partner/member view must show only the resulting approved state."],
      ruleIds: [],
      validations: ["Confirm route loads for the current role.", "Confirm required filters and controls are visible.", "Confirm success, empty or blocked state is explicit."],
      acceptanceCriteria: [item.operationEn, `Result is traceable to ${item.route}.`, `Counterpart handoff is documented for ${item.counterpartEn}.`],
      dependsOn: [],
      related: item.counterpartEn,
      testCases: [{ id: `TC-${item.id}`, title: `Audit ${item.labelEn}`, type: item.risk, precondition: `Huda is signed in as Super Admin / Workflow Designer.`, steps: `Open ${item.route}; inspect controls; use only test data; verify the resulting state; record the counterpart handoff.`, expected: `The page is usable by the permitted role and no uncommitted sensitive action is performed.` }],
      origin: "live_discovery",
      liveUrl: `http://localhost:4400${item.route}`,
      presentationScreenshots: screen ? [screen] : undefined,
      presentationSteps: [
        {
          id: `fu-audit-${item.id}-1`,
          actor: item.roleEn,
          system: `Fazaa Unified (${item.route})`,
          title: { en: `Open ${item.labelEn}`, ar: `فتح ${item.labelAr}` },
          description: { en: item.operationEn, ar: item.operationAr },
          badge: { en: `1 · ${item.group}`, ar: `1 · ${item.group}` },
          sourceShot: shotKey,
          linkedScreenId: screen?.id,
          screenNote: screen
            ? { en: `FU Screen: ${item.labelEn} (${item.route})`, ar: `شاشة FU: ${item.labelAr} (${item.route})` }
            : undefined,
        },
        {
          id: `fu-audit-${item.id}-2`,
          actor: item.roleEn,
          system: "Permissions & Guardrails",
          title: { en: "Verify Role Scope & Safe Action", ar: "التحقق من صلاحيات الدور والإجراء الآمن" },
          description: {
            en: `Confirm only ${item.roleEn} accesses ${item.route}; test with sample data and stop before committing irreversible actions.`,
            ar: `التأكد من اقتصار الوصول للمسار ${item.route} على دور ${item.roleAr} واستخدام بيانات تجريبية فقط.`,
          },
          badge: { en: "2 · Role Check", ar: "2 · الصلاحيات" },
          sourceShot: shotKey,
          linkedScreenId: screen?.id,
        },
        {
          id: `fu-audit-${item.id}-3`,
          actor: item.counterpartEn,
          system: "Counterpart Portal",
          title: { en: `Verify Handoff -> ${item.counterpartEn}`, ar: `التحقق من التسليم ← ${item.counterpartAr}` },
          description: {
            en: `Confirm only approved/published results appear on ${item.counterpartEn}.`,
            ar: `التأكد من ظهور الحالة المعتمدة فقط لدى ${item.counterpartAr}.`,
          },
          badge: { en: "3 · Handoff", ar: "3 · التسليم" },
          sourceShot: shotKey,
          linkedScreenId: screen?.id,
        },
      ],
    };
  });
}

export function buildPortalAuditCatalogStories(): CatalogStory[] {
  return PORTAL_FLOWS.map((flow, index) => {
    const firstRole = flow.roles[0]?.en || "Portal user";
    const firstRoleAr = flow.roles[0]?.ar || "مستخدم الموقع";
    return {
      storyId: `PORTAL-AUDIT-${String(index + 1).padStart(2, "0")}`,
      title: `${flow.title.en} — personalized role walkthrough`,
      epic: `${flow.portal} personalized audit`,
      feature: flow.title.en,
      featureFlow: flow.steps.map((step) => `${step.portal}: ${step.action.en}`).join(" > "),
      moduleTag: `PORTAL-${flow.portal}`,
      personaId: `persona-${flow.id}`,
      personaNameEn: firstRole,
      personaNameAr: firstRoleAr,
      portal: flow.portal === "WS" ? "WS · Fazaa Website (4500)" : flow.portal === "PP" ? "PP · Partners Portal (4300)" : flow.portal === "ELSA" ? "Elsa Studio (4410)" : "FU · Fazaa Unified (4400)",
      description: flow.summary.en,
      businessContext: `Personalized walkthrough from the ${firstRole} viewpoint, including every role handoff in the ${flow.title.en} journey.`,
      inScope: flow.steps.map((step) => `${step.portal} ${step.route}: ${step.action.en}`),
      outScope: ["Real payment", "Real invitation or external notification", "Delete or irreversible commit"],
      businessRules: ["Each role sees only its permitted controls.", "The next role receives the output of the previous role.", "Draft and returned states remain hidden from the member until publication."],
      ruleIds: [],
      validations: ["Validate the entry page for the role.", "Validate the handoff and resulting state.", "Validate the member-facing state is limited to published/approved data."],
      acceptanceCriteria: [flow.summary.en, `${flow.steps.length} ordered steps are visible to the presenter.`, "The route can be repeated with test data."],
      dependsOn: [],
      related: flow.steps.map((step) => step.route).join(" → "),
      testCases: [{ id: `TC-${flow.id}`, title: `Run ${flow.title.en}`, type: "end_to_end", precondition: `Use the least-privileged test persona: ${firstRole}.`, steps: flow.steps.map((step) => `${step.portal} ${step.route}: ${step.action.en}`).join("; "), expected: "The expected handoff is visible and no role sees an unauthorized internal state." }],
      origin: "live_discovery",
      liveUrl: flow.entry,
    };
  });
}

export function buildFullAuditCatalogStories(): CatalogStory[] {
  return [TODAY_DEMO_REFERENCE_STORY, ...TODAY_DEMO_STORIES, ...buildFuAuditCatalogStories()];
}

