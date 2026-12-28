import type { LocalizedText } from "@/types/meeting";

export type PortalId = "WS" | "PP" | "FU" | "ELSA";

export interface PortalFlowStep {
  id: string;
  order: number;
  portal: PortalId;
  role: LocalizedText;
  route: string;
  action: LocalizedText;
  result: LocalizedText;
  handoff?: LocalizedText;
  screenshotIds?: string[];
}

export interface PortalFlow {
  id: string;
  portal: PortalId;
  title: LocalizedText;
  summary: LocalizedText;
  entry: string;
  roles: LocalizedText[];
  stories: string[];
  status: "observed" | "ready_for_demo" | "needs_data";
  steps: PortalFlowStep[];
}

const text = (en: string, ar: string): LocalizedText => ({ en, ar });

export const PORTAL_FLOWS: PortalFlow[] = [
  {
    id: "ws-member-access-and-card",
    portal: "WS",
    title: text("Member sign-in and digital membership card", "دخول العضو وعرض بطاقة العضوية الرقمية"),
    summary: text("A member enters through UAE PASS and sees only their own active membership context.", "يدخل العضو عبر UAE PASS ولا يرى إلا سياق عضويته الفعّالة وبياناته الشخصية."),
    entry: "http://localhost:4500/sign-in",
    roles: [text("Member", "عضو")],
    stories: ["M01", "M08"],
    status: "observed",
    steps: [
      { id: "ws-access-1", order: 1, portal: "WS", role: text("Member", "العضو"), route: "/sign-in", action: text("Choose Continue with UAE PASS and authenticate with the member mobile.", "اختيار الدخول عبر UAE PASS وتسجيل الدخول برقم هاتف العضو."), result: text("The member is redirected to the private member home.", "يتم تحويل العضو إلى الصفحة الخاصة به."), screenshotIds: ["screen-ws-home"] },
      { id: "ws-access-2", order: 2, portal: "WS", role: text("Member", "العضو"), route: "/member", action: text("Review the greeting, card number, tier, validity, sponsor and membership count.", "مراجعة الترحيب ورقم البطاقة والفئة والصلاحية والجهة الراعية وعدد العضويات."), result: text("Only the signed-in member context is visible; no meeting or partner data leaks into the page.", "تظهر بيانات العضو الحالي فقط ولا تظهر بيانات اجتماعات أو شركاء غير مرتبطة."), screenshotIds: ["screen-ws-membership"] },
    ],
  },
  {
    id: "ws-discover-and-save-offer",
    portal: "WS",
    title: text("Discover, filter and save a member offer", "اكتشاف عرض العضو وتصفيته وحفظه"),
    summary: text("The member browses live offers and keeps the result in their personal activity.", "يتصفح العضو العروض الحية ويحفظ النتيجة داخل نشاطه الشخصي."),
    entry: "http://localhost:4500/offers",
    roles: [text("Member", "عضو"), text("Marketing / Offers", "التسويق / العروض")],
    stories: ["M08", "M14"],
    status: "ready_for_demo",
    steps: [
      { id: "ws-offer-1", order: 1, portal: "WS", role: text("Member", "العضو"), route: "/offers", action: text("Search by keyword, category or Emirate and open an offer.", "البحث بالكلمة أو التصنيف أو الإمارة وفتح العرض."), result: text("The offer detail shows the benefit, validity and redemption instructions.", "تظهر تفاصيل الخصم والصلاحية وتعليمات الاستخدام."), screenshotIds: ["screen-ws-offers"] },
      { id: "ws-offer-2", order: 2, portal: "WS", role: text("Member", "العضو"), route: "/member/favourites", action: text("Save or remove the offer from favourites.", "حفظ العرض أو إزالته من المفضلة."), result: text("The member sees the same offer in their personal favourites list.", "يظهر العرض نفسه في قائمة المفضلة الخاصة بالعضو."), handoff: text("Marketing owns content; the member only consumes the published version.", "التسويق يملك المحتوى والعضو يستهلك النسخة المنشورة فقط."), screenshotIds: ["screen-ws-offers"] },
    ],
  },
  {
    id: "ws-service-request",
    portal: "WS",
    title: text("Member service request and support follow-up", "طلب خدمة العضو والمتابعة مع الدعم"),
    summary: text("A member raises a request and tracks its state without seeing internal staff tasks.", "ينشئ العضو طلبًا ويتابع حالته من دون رؤية مهام الموظفين الداخلية."),
    entry: "http://localhost:4500/member/requests",
    roles: [text("Member", "عضو"), text("Support", "الدعم"), text("Service centre", "مركز الخدمة")],
    stories: ["M01", "M10"],
    status: "ready_for_demo",
    steps: [
      { id: "ws-request-1", order: 1, portal: "WS", role: text("Member", "العضو"), route: "/member/requests", action: text("Submit a membership, car or support request with the required details.", "إرسال طلب عضوية أو سيارة أو دعم بالبيانات المطلوبة."), result: text("A request reference is created and shown to the member.", "يتم إنشاء رقم مرجعي ويظهر للعضو."), screenshotIds: ["screen-ws-home"] },
      { id: "ws-request-2", order: 2, portal: "FU", role: text("Support / Service centre", "الدعم / مركز الخدمة"), route: "/tickets or /service-centre", action: text("Assign, respond to and resolve the request from FU.", "تعيين الطلب والرد عليه وإغلاقه من FU."), result: text("The member receives the updated state and response only after the staff action is saved.", "تظهر الحالة والرد للعضو بعد حفظ إجراء الموظف فقط."), handoff: text("WS member request → FU staff queue → WS member status", "طلب العضو في WS ← قائمة الموظف في FU ← حالة العضو في WS") },
    ],
  },
  {
    id: "pp-partner-onboarding",
    portal: "PP",
    title: text("Partner onboarding from join request to approved account", "تسجيل الشريك من طلب الانضمام حتى اعتماد الحساب"),
    summary: text("A prospective partner submits its legal profile; FU reviews the request before the portal becomes active.", "يقدم الشريك بياناته القانونية ثم تراجع FU الطلب قبل تفعيل حساب البوابة."),
    entry: "http://localhost:4300/join",
    roles: [text("Prospective partner", "شريك محتمل"), text("KAM / FU reviewer", "مسؤول الحساب / مراجع FU"), text("Partner Admin", "مدير الشريك")],
    stories: ["M02", "M03"],
    status: "observed",
    steps: [
      { id: "pp-join-1", order: 1, portal: "PP", role: text("Prospective partner", "الشريك المحتمل"), route: "/join", action: text("Complete company, contact, licence, category and expected volume details.", "استكمال بيانات الشركة والتواصل والرخصة والتصنيف وحجم التعاون."), result: text("A join request ID is created for tracking.", "يتم إنشاء رقم طلب للمتابعة."), screenshotIds: ["screen-pp-join"] },
      { id: "pp-join-2", order: 2, portal: "FU", role: text("KAM / reviewer", "مسؤول الحساب / المراجع"), route: "/merchant-joins", action: text("Validate documents, entity type, duplicates and commercial fit.", "مراجعة المستندات ونوع الجهة والتكرار والملاءمة التجارية."), result: text("The request is approved, returned for correction or rejected with a reason.", "يتم الاعتماد أو الإرجاع للتعديل أو الرفض مع السبب."), handoff: text("Join request → FU review task → partner notification", "طلب الانضمام ← مهمة مراجعة FU ← إشعار الشريك") },
      { id: "pp-join-3", order: 3, portal: "PP", role: text("Partner Admin", "مدير الشريك"), route: "/sign-in then /", action: text("Accept the invitation, finish MFA and open the partner dashboard.", "قبول الدعوة وإكمال MFA وفتح لوحة الشريك."), result: text("The partner sees only the beneficial or merchant capabilities granted to its account.", "يرى الشريك فقط صلاحيات BPP أو MPP الممنوحة لحسابه."), screenshotIds: ["screen-pp-join"] },
    ],
  },
  {
    id: "bpp-members-and-domain",
    portal: "PP",
    title: text("Beneficial entity member list and employee domain", "قائمة أعضاء الجهة المستفيدة ونطاق الموظفين"),
    summary: text("The beneficial partner maintains members and controls the approved email domain used for employee self-sign-up.", "تدير الجهة المستفيدة الأعضاء وتتحكم في نطاق البريد المستخدم للتسجيل الذاتي."),
    entry: "http://localhost:4300/bpp/members",
    roles: [text("Partner Admin", "مدير الشريك"), text("Members officer", "مسؤول الأعضاء"), text("KAM", "مسؤول الحساب")],
    stories: ["M03", "M04"],
    status: "observed",
    steps: [
      { id: "bpp-members-1", order: 1, portal: "PP", role: text("Members officer", "مسؤول الأعضاء"), route: "/bpp/upload", action: text("Download the template, upload member changes and review previous uploads.", "تحميل القالب ورفع تغييرات الأعضاء ومراجعة عمليات الرفع السابقة."), result: text("The upload is validated and becomes a request when it needs FU approval.", "يتم فحص الملف ويتحول لطلب عند الحاجة لاعتماد FU."), screenshotIds: ["screen-pp-join"] },
      { id: "bpp-members-2", order: 2, portal: "PP", role: text("Partner Admin", "مدير الشريك"), route: "/bpp/domains", action: text("Add, edit or suspend the employee email domain and copy the self-sign-up link.", "إضافة أو تعديل أو إيقاف نطاق الموظفين ونسخ رابط التسجيل الذاتي."), result: text("Only employees matching an active approved domain can self-register.", "فقط الموظفون المطابقون لنطاق نشط ومعتمد يستطيعون التسجيل الذاتي."), handoff: text("Partner domain → member self-registration → FU member validation", "نطاق الشريك ← تسجيل الموظف الذاتي ← تحقق العضو في FU") },
      { id: "bpp-members-3", order: 3, portal: "FU", role: text("KAM / Membership", "مسؤول الحساب / العضويات"), route: "/member-requests and /tasks", action: text("Approve, return or reject the member list request with an auditable reason.", "اعتماد أو إرجاع أو رفض طلب قائمة الأعضاء مع سبب قابل للمراجعة."), result: text("The partner and affected members receive the resulting status.", "تصل الحالة النهائية للشريك وللأعضاء المتأثرين."), handoff: text("FU decision → PP request state → WS member visibility", "قرار FU ← حالة الطلب في PP ← ظهور العضو في WS") },
    ],
  },
  {
    id: "mpp-contract-and-offer",
    portal: "PP",
    title: text("Merchant contract, offer approval and publication", "عقد التاجر واعتماد العرض ونشره"),
    summary: text("A merchant admin manages the contract and submits offers; FU routes the approval before WS publication.", "يدير التاجر العقد ويرسل العرض ثم توجه FU الاعتماد قبل النشر في WS."),
    entry: "http://localhost:4300/mpp/offers",
    roles: [text("Merchant Admin", "مدير التاجر"), text("Offers officer", "مسؤول العروض"), text("Legal / Finance / Marketing", "الشؤون القانونية / المالية / التسويق")],
    stories: ["M03", "M05", "M08"],
    status: "observed",
    steps: [
      { id: "mpp-offer-1", order: 1, portal: "PP", role: text("Merchant Admin", "مدير التاجر"), route: "/mpp/contract", action: text("Review the active contract, clauses, version and requested changes.", "مراجعة العقد النشط والبنود والإصدار والتغييرات المطلوبة."), result: text("The contract context is fixed before a new offer is submitted.", "يتم تثبيت سياق العقد قبل إرسال عرض جديد."), screenshotIds: ["screen-pp-join"] },
      { id: "mpp-offer-2", order: 2, portal: "PP", role: text("Merchant Admin / Offers officer", "مدير التاجر / مسؤول العروض"), route: "/mpp/offers", action: text("Create or edit the offer, attach terms and submit it for approval.", "إنشاء أو تعديل العرض وإرفاق الشروط وإرساله للاعتماد."), result: text("The offer moves to Draft, In approval, Returned or Published.", "ينتقل العرض بين مسودة وقيد الاعتماد ومرتجع ومنشور."), handoff: text("Merchant submission → FU workflow inbox", "إرسال التاجر ← صندوق مهام FU") },
      { id: "mpp-offer-3", order: 3, portal: "FU", role: text("Legal / Finance / Marketing", "القانوني / المالي / التسويق"), route: "/tasks or /offers", action: text("Review the assigned stage, approve or return it, and record the decision.", "مراجعة المرحلة المسندة واعتمادها أو إرجاعها وتسجيل القرار."), result: text("Only the final approved version is eligible for WS publication.", "النسخة المعتمدة نهائيًا فقط تكون مؤهلة للنشر في WS."), handoff: text("Each returned item goes back to the submitting role with a reason.", "كل عنصر مرتجع يعود للدور الذي أرسله مع سبب واضح.") },
      { id: "mpp-offer-4", order: 4, portal: "WS", role: text("Member", "العضو"), route: "/offers", action: text("Consume the published offer and follow its redemption rules.", "استخدام العرض المنشور واتباع قواعد الاستفادة."), result: text("The member never sees Draft, Returned or internal approval versions.", "لا يرى العضو المسودة أو المرتجع أو نسخ الاعتماد الداخلية."), screenshotIds: ["screen-ws-offers"] },
    ],
  },
  {
    id: "voucher-inventory-redemption",
    portal: "PP",
    title: text("Voucher contract, inventory, code upload and redemption", "عقد القسائم والمخزون ورفع الأكواد والاستخدام"),
    summary: text("The merchant supplies voucher inventory, then validates a member redemption at the counter.", "يوفر التاجر مخزون القسائم ثم يتحقق من استخدام العضو عند نقطة البيع."),
    entry: "http://localhost:4300/mpp/vouchers",
    roles: [text("Merchant Admin", "مدير التاجر"), text("Branch cashier", "كاشير الفرع"), text("Member", "العضو"), text("FU Finance", "مالية FU")],
    stories: ["M05", "M08", "M13"],
    status: "observed",
    steps: [
      { id: "voucher-1", order: 1, portal: "PP", role: text("Merchant Admin", "مدير التاجر"), route: "/mpp/vouchers", action: text("Create or review a voucher contract and submit the required quantity.", "إنشاء أو مراجعة عقد القسائم وإرسال الكمية المطلوبة."), result: text("An approved batch request is created for code delivery.", "يتم إنشاء طلب Batch معتمد لتسليم الأكواد."), screenshotIds: ["screen-pp-join"] },
      { id: "voucher-2", order: 2, portal: "FU", role: text("FU operations / Finance", "عمليات FU / المالية"), route: "/vouchers and /batch-requests", action: text("Approve the contract or batch and reconcile invoice/payment state.", "اعتماد العقد أو الدفعة ومطابقة حالة الفاتورة والدفع."), result: text("The available inventory is increased only after the approved delivery is recorded.", "يزيد المخزون المتاح بعد تسجيل التسليم المعتمد فقط."), handoff: text("Approval → code upload request → inventory balance", "الاعتماد ← طلب رفع الأكواد ← رصيد المخزون") },
      { id: "voucher-3", order: 3, portal: "PP", role: text("Merchant Admin / Cashier", "مدير التاجر / الكاشير"), route: "/mpp/batch-requests and /mpp/redeem", action: text("Upload codes, then verify the member card or voucher code at redemption.", "رفع الأكواد ثم التحقق من بطاقة العضو أو كود القسيمة عند الاستخدام."), result: text("The code becomes used once and appears in recent redemption history.", "يصبح الكود مستخدمًا مرة واحدة ويظهر في سجل الاستخدام."), screenshotIds: ["screen-ws-membership"] },
    ],
  },
  {
    id: "fu-b2b-lifecycle",
    portal: "FU",
    title: text("B2B entity, agreement, invoice and renewal lifecycle", "دورة حياة جهة B2B والاتفاقية والفاتورة والتجديد"),
    summary: text("FU controls the business lifecycle and exposes only the resulting partner actions in PP.", "تتحكم FU في دورة الأعمال وتعرض للشريك الإجراءات الناتجة فقط في PP."),
    entry: "http://localhost:4400/entities",
    roles: [text("KAM", "مسؤول الحساب"), text("Legal", "الشؤون القانونية"), text("Finance", "المالية"), text("Partner Admin", "مدير الشريك")],
    stories: ["M02", "M03", "M11"],
    status: "observed",
    steps: [
      { id: "b2b-1", order: 1, portal: "FU", role: text("KAM", "مسؤول الحساب"), route: "/entities", action: text("Create or validate the beneficial entity and its required documents.", "إنشاء أو مراجعة الجهة المستفيدة والمستندات المطلوبة."), result: text("The entity becomes eligible for agreement preparation.", "تصبح الجهة مؤهلة لإعداد الاتفاقية." ) },
      { id: "b2b-2", order: 2, portal: "FU", role: text("Legal / Management", "القانوني / الإدارة"), route: "/agreements and /tasks", action: text("Review the agreement stage, sign or return it with a reason.", "مراجعة مرحلة الاتفاقية وتوقيعها أو إرجاعها مع السبب."), result: text("The agreement is active only after all required stages are approved.", "تُفعّل الاتفاقية بعد اعتماد كل المراحل المطلوبة."), handoff: text("KAM → Legal → Management → partner", "مسؤول الحساب ← القانوني ← الإدارة ← الشريك") },
      { id: "b2b-3", order: 3, portal: "FU", role: text("Finance", "المالية"), route: "/billing", action: text("Issue or reconcile invoices, payment proof and overdue state.", "إصدار أو مطابقة الفواتير وإثبات الدفع وحالة التأخر."), result: text("Billing status is reflected in the partner action centre.", "تنعكس حالة الفوترة في مركز إجراءات الشريك."), handoff: text("FU invoice → PP billing / action item", "فاتورة FU ← فوترة وإجراء الشريك في PP") },
      { id: "b2b-4", order: 4, portal: "FU", role: text("KAM", "مسؤول الحساب"), route: "/renewals", action: text("Monitor the renewal window and start the next agreement cycle.", "متابعة نافذة التجديد وبدء دورة الاتفاقية التالية."), result: text("Renewal tasks are visible only when their time window is active.", "تظهر مهام التجديد فقط عند دخولها نافذة التنفيذ." ) },
    ],
  },
  {
    id: "fu-member-approval",
    portal: "FU",
    title: text("Member list upload, task approval and visibility", "رفع قائمة الأعضاء واعتماد المهمة وظهور العضوية"),
    summary: text("A partner upload becomes a controlled FU task; member visibility changes only after the decision.", "يتحول رفع الشريك إلى مهمة مضبوطة في FU ولا تتغير رؤية العضوية إلا بعد القرار."),
    entry: "http://localhost:4400/tasks",
    roles: [text("Members officer", "مسؤول الأعضاء"), text("Membership manager", "مدير العضويات"), text("Member", "العضو")],
    stories: ["M04", "M10"],
    status: "observed",
    steps: [
      { id: "member-approval-1", order: 1, portal: "PP", role: text("Members officer", "مسؤول الأعضاء"), route: "/bpp/upload", action: text("Upload the member list and submit the change set.", "رفع قائمة الأعضاء وإرسال مجموعة التغييرات."), result: text("A request is created with a traceable upload reference.", "يتم إنشاء طلب برقم رفع قابل للتتبع." ) },
      { id: "member-approval-2", order: 2, portal: "FU", role: text("Membership manager", "مدير العضويات"), route: "/tasks", action: text("Open the task, inspect validation results, and approve or return it.", "فتح المهمة وفحص نتائج التحقق واعتمادها أو إرجاعها."), result: text("The decision and reason are recorded in the task history.", "يُحفظ القرار والسبب في سجل المهمة."), handoff: text("Task decision → member state → partner notification", "قرار المهمة ← حالة العضو ← إشعار الشريك") },
      { id: "member-approval-3", order: 3, portal: "WS", role: text("Member", "العضو"), route: "/member", action: text("Open the account after the decision is applied.", "فتح الحساب بعد تطبيق القرار."), result: text("The member sees the active or pending state that matches the approved record.", "يرى العضو الحالة النشطة أو المعلقة المطابقة للسجل المعتمد."), screenshotIds: ["screen-ws-membership"] },
    ],
  },
  {
    id: "fu-service-centre-and-gate",
    portal: "FU",
    title: text("Service centre registration and event gate validation", "تسجيل العضو في مركز الخدمة والتحقق عند البوابة"),
    summary: text("Frontline staff validate identity and eligibility before issuing a service or admitting a ticket holder.", "يتحقق موظف الصف الأول من الهوية والأهلية قبل تقديم الخدمة أو دخول حامل التذكرة."),
    entry: "http://localhost:4400/service-centre",
    roles: [text("Service centre staff", "موظف مركز الخدمة"), text("Gate staff", "موظف البوابة"), text("Member", "عضو")],
    stories: ["M06", "M07", "M08"],
    status: "observed",
    steps: [
      { id: "frontline-1", order: 1, portal: "FU", role: text("Service centre staff", "موظف مركز الخدمة"), route: "/service-centre", action: text("Read Emirates ID or member card and select the requested service.", "قراءة الهوية أو بطاقة العضو واختيار الخدمة المطلوبة."), result: text("Eligibility and required data are shown before the visit is saved.", "تظهر الأهلية والبيانات المطلوبة قبل حفظ الزيارة." ) },
      { id: "frontline-2", order: 2, portal: "FU", role: text("Gate staff", "موظف البوابة"), route: "/gate", action: text("Scan the event or ticket code and validate date, status and reuse.", "مسح كود الحدث أو التذكرة والتحقق من التاريخ والحالة وعدم التكرار."), result: text("The gate receives a clear allow or deny result with a reason.", "تستلم البوابة نتيجة سماح أو رفض واضحة مع السبب." ) },
      { id: "frontline-3", order: 3, portal: "WS", role: text("Member", "العضو"), route: "/member/notifications", action: text("Receive the service or event outcome in the member context.", "استلام نتيجة الخدمة أو الحدث داخل حساب العضو."), result: text("The member sees the outcome, not the internal validation controls.", "يرى العضو النتيجة فقط وليس أدوات التحقق الداخلية."), screenshotIds: ["screen-ws-home"] },
    ],
  },
  {
    id: "fu-configurable-workflow",
    portal: "ELSA",
    title: text("Admin configures a workflow and staff execute the task inbox", "الأدمن يضبط الـ Workflow والموظفون ينفذون صندوق المهام"),
    summary: text("The workflow definition is changed once; the appropriate FU role sees the resulting task without a custom page per stage.", "يتم تعديل تعريف المسار مرة واحدة ثم تظهر المهمة للدور المناسب في FU بدون صفحة مخصصة لكل مرحلة."),
    entry: "http://localhost:4410",
    roles: [text("Workflow admin", "أدمن الـ Workflow"), text("Legal / Finance / Management", "القانوني / المالية / الإدارة")],
    stories: ["M12", "EXT-05"],
    status: "ready_for_demo",
    steps: [
      { id: "elsa-1", order: 1, portal: "ELSA", role: text("Workflow admin", "أدمن الـ Workflow"), route: "http://localhost:4410", action: text("Edit the workflow definition, stages, parallel lanes, conditions and return targets.", "تعديل تعريف الـ Workflow والمراحل والمسارات المتوازية والشروط ونقاط الإرجاع."), result: text("Publish a new version without changing the business page code.", "نشر إصدار جديد بدون تغيير كود صفحات الأعمال." ) },
      { id: "elsa-2", order: 2, portal: "FU", role: text("Workflow admin", "أدمن الـ Workflow"), route: "/workflows", action: text("Verify the active version and its role-to-stage mapping in FU.", "مراجعة الإصدار النشط وربط الأدوار بالمراحل في FU."), result: text("The active definition becomes the source of truth for new requests.", "يصبح التعريف النشط مصدر الحقيقة للطلبات الجديدة." ) },
      { id: "elsa-3", order: 3, portal: "FU", role: text("Assigned staff role", "الموظف صاحب الدور"), route: "/tasks", action: text("Open the generated task, approve or return it, and continue the route.", "فتح المهمة الناتجة واعتمادها أو إرجاعها واستكمال المسار."), result: text("The next role receives the next task; a participant never sees internal tasks.", "يصل الدور التالي إلى مهمته ولا يرى المشارك المهام الداخلية."), handoff: text("Definition version → task routing → final publication", "إصدار التعريف ← توجيه المهمة ← النشر النهائي") },
    ],
  },
];

export const PORTAL_FLOW_STATS = {
  total: PORTAL_FLOWS.length,
  steps: PORTAL_FLOWS.reduce((sum, flow) => sum + flow.steps.length, 0),
  roles: Array.from(new Set(PORTAL_FLOWS.flatMap((flow) => flow.roles.map((role) => role.en)))),
};
