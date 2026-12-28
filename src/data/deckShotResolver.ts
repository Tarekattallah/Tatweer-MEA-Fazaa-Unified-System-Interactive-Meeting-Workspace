import manifestRaw from "@/data/deckShotsManifest.json";
import { LIVE_SCREENSHOTS } from "@/data/liveScreenshots";
import type { LocalizedText, ScreenAttachment } from "@/types/meeting";

export interface DeckShotEntry {
  shotKey: string;
  shortKey: string;
  portal: "FU" | "PP" | "WS";
  deckLabel: string;
  slideNumber: number;
  slideTitle: string;
  imageUrl: string;
  width: number;
  height: number;
}

export const DECK_SHOTS_MANIFEST = manifestRaw as DeckShotEntry[];

const MANIFEST_BY_KEY = new Map<string, DeckShotEntry>(
  DECK_SHOTS_MANIFEST.map((entry) => [entry.shotKey.toLowerCase(), entry])
);

const PORTAL_AR: Record<DeckShotEntry["portal"], string> = {
  FU: "فزعة الموحّد (FU)",
  PP: "بوابة الشركاء (BPP / MPP)",
  WS: "موقع وتطبيق فزعة (WS)",
};

const PORTAL_EN: Record<DeckShotEntry["portal"], string> = {
  FU: "Fazaa Unified (FU)",
  PP: "Partners Portal (BPP / MPP)",
  WS: "Fazaa Website & App (WS)",
};

/**
 * Verified alias map linking presentation deck step shot IDs (`new:*`, `mobile:*`,
 * or alternate naming in data.js) to their exact extracted real screenshots.
 */
const SHOT_KEY_ALIASES: Record<string, string> = {
  // FU sign-in, staff, workflows, approvals, CMS, billing, events, campaigns
  "fu/g-signin": "fu/slide-8-1",
  "new:fu-staff-roles": "fu/slide-11-1",
  "new:fu-workflows": "fu/r-legal-open",
  "new:sg-fu-signed": "fu/d-agreement-active",
  "new:fu-task-member-list": "fu/d-request-list",
  "fu/f-billing-credit": "fu/f-billing-invoices",
  "fu/x-merchant-joins": "fu/d-joinreq",
  "fu/x-integration-requests": "fu/x-merchant-requests",
  "fu/cms-media-site": "fu/slide-71-1",
  "fu/x-initiatives": "fu/d-initiative",
  "fu/n-event-new": "fu/x-events",
  "new:fu-media-task-offer": "fu/d-offer",
  "new:fu-campaigns": "fu/x-promotions",
  "new:fu-campaign-editor": "fu/e-promo-new",
  "new:fu-media-task-campaign": "fu/r-marketing-decided",
  "new:fu-campaign-live": "fu/x-promotions",

  // Custom memberships & co-branded deals (W02)
  "new:msh-list": "fu/x-agreements",
  "new:msh-type": "fu/n-agr-form",
  "new:msh-derive": "fu/n-agr-form2",
  "new:msh-draft": "fu/d-agreement-shared",
  "new:msh-media": "fu/r-marketing-decided",
  "new:msh-usedby": "fu/d-entity",
  "new:msh-agreement": "fu/d-agreement-active",
  "new:msh-deals": "pp/c-pp-mpp-deals",
  "new:msh-deal-neg": "pp/c-pp-mpp-deal",
  "new:msh-mpp-deal": "pp/c-pp-mpp-deal",
  "new:msh-deal-agreed": "pp/c-pp-mpp-deal",
  "new:msh-deal-sent": "pp/c-sg-pp-ready",
  "new:msh-addendum-task": "fu/r-legal-open",
  "new:msh-deal-active": "pp/c-pp-bpp-signed",
  "new:msh-ws-plans": "ws/pub-membership",

  // Partners Portal aliases
  "pp/b_users": "pp/b_roles",
  "pp/b_invite_user": "pp/a_invite",
  "pp/d_mpp_setup": "pp/m_mpp_dashboard",
  "pp/m_contract_compare": "pp/m_mpp_contract",
  "new:mpp-offer-media": "pp/c-mpp-offer-media",

  // Website & Checkout aliases
  "new:ws-offers": "ws/pub-offers",
  "new:ws-offer-detail": "ws/pub-offer-detail-visitor",
  "new:ws-vouchers": "ws/pub-vouchers",
  "new:ws-events": "ws/mem-event-detail",
  "new:ws-campaign-join": "ws/pub-campaign",
  "ws/fatima-memberships": "ws/mem-memberships-self",
  "ws/mem-renew": "ws/mem-upgrade",
  "ws/sto-product": "ws/sto-category",
  "ws/sto-cart": "ws/sto-added",
  "ws/sto-order": "ws/sto-checkout",
  "ws/cars-used": "ws/cars-lease",
  "new:ck-voucher": "ws/pub-voucher-detail",
  "new:ck-event": "ws/mem-event-detail",
  "new:ck-event-added": "ws/pub-event-program",
  "new:ck-cart": "ws/flow-cart",
  "new:ck-checkout": "ws/flow-method",
  "new:ck-result": "ws/flow-result",
  "new:ck-my-vouchers": "ws/mem-vouchers",
  "new:ck-orders": "ws/mem-orders",

  // Mobile App walkthrough shots -> real mobile captures from WS manual
  "mobile:splash-first-launch": "ws/m-home",
  "mobile:onboarding-2": "ws/m-home",
  "mobile:welcome": "ws/m-home",
  "mobile:signin-uaepass-approve": "ws/auth-uaepass-sim",
  "mobile:signin-device-limit": "ws/auth-sign-in",
  "mobile:home": "ws/m-home",
  "mobile:home-services": "ws/m-menu",
  "mobile:card": "ws/m-mem-card",
  "mobile:card-qr": "ws/m-mem-card",
  "mobile:qr": "ws/m-mem-card",
  "mobile:offer-detail": "ws/m-offer-detail",
  "mobile:offers-near-me-results": "ws/m-offer-detail",
  "mobile:offer-redeem": "ws/m-offer-detail",
  "mobile:voucher-detail": "ws/m-vouchers-list",
  "mobile:ck-app-voucher": "ws/m-vouchers-list",
  "mobile:ck-app-cart": "ws/flow-cart",
  "mobile:ck-app-paid": "ws/flow-result",
  "mobile:ck-app-vouchers": "ws/m-vouchers-list",
  "mobile:store-product": "ws/m-stores",
  "mobile:store-cart": "ws/m-stores",
  "mobile:car-detail": "ws/cars-detail",
  "mobile:cars-my-cars": "ws/cars-my-cars",
  "mobile:amakin": "ws/amk-home",
  "mobile:amakin-rooms": "ws/amk-place",
  "mobile:event-detail": "ws/mem-event-detail",
  "mobile:tickets": "ws/mem-event-detail",
  "mobile:ticket-qr": "ws/mem-event-detail",
  "mobile:join-choose": "ws/sara-individual",
  "mobile:initiatives": "ws/pub-family",
  "mobile:membership-manage": "ws/m-mem-overview",
  "mobile:profile-switch-membership": "ws/m-mem-overview",
  "mobile:savings-history": "ws/mem-savings",
  "mobile:savings-points": "ws/mem-savings",
  "mobile:upload-receipt": "ws/mem-receipt",
  "mobile:ask-fazaa-chat": "ws/ask-panel",
  "mobile:legal-privacy": "ws/mem-profile",
  "mobile:devices": "ws/mem-profile",
  "mobile:ar-home": "ws/m-ar-home",
  "mobile:dark-home": "ws/m-dark-vouchers",
};

/** Exact FU route -> extracted FU deck screenshot mapping (for FU Menu & Permissions Audit) */
export const FU_ROUTE_SHOT_MAP: Record<string, string> = {
  "/home": "fu/x-home",
  "/entities": "fu/x-entities",
  "/requests": "fu/x-requests",
  "/agreements": "fu/x-agreements",
  "/billing": "fu/d-billing-proofs",
  "/renewals": "fu/f-renewal-reminder",
  "/campaigns": "fu/x-promotions",
  "/initiatives": "fu/d-initiative",
  "/events": "fu/x-events",
  "/service-centre": "fu/x-members",
  "/gate": "fu/f-gate-sel",
  "/promotions": "fu/x-promotions",
  "/orders": "fu/x-orders",
  "/receipts": "fu/x-receipts",
  "/direct-debits": "fu/f-billing-invoices",
  "/membership-sales": "fu/x-orders",
  "/tasks": "fu/r-finance",
  "/members": "fu/x-members",
  "/member-requests": "fu/e-member-req",
  "/tickets": "fu/x-tickets",
  "/memberships": "fu/d-agreement-active",
  "/membership-deals": "pp/c-pp-mpp-deals",
  "/cars": "fu/x-cars",
  "/merchant-joins": "fu/d-joinreq",
  "/merchants": "fu/x-merchants",
  "/merchant-requests": "fu/x-merchant-requests",
  "/merchant-contracts": "fu/x-merchant-contracts",
  "/offers": "fu/x-offers",
  "/vouchers": "fu/x-vouchers",
  "/inventory": "fu/f-inventory-recon",
  "/batch-requests": "fu/x-batch-requests",
  "/merchant-payments": "fu/x-merchant-payments",
  "/integration-requests": "pp/m_settings_integration",
  "/staff": "fu/slide-11-1",
  "/notifications": "fu/f-notifs",
  "/workflows": "fu/r-legal-open",
  "/settings/ben": "fu/d-settings-ben",
  "/settings/mer": "fu/x-settings",
  "/settings/mem": "fu/n-set-mem",
  "/settings/profile-fields": "fu/n-set-mem",
  "/settings/acc": "fu/n-set-hist-acc",
  "/settings/support": "fu/x-tickets",
  "/settings/papi": "pp/m_settings_integration",
  "/settings/svc": "fu/x-settings",
  "/settings/devices": "fu/x-settings",
  "/settings/lists/emirates": "fu/n-set-cats",
  "/settings/notifications": "fu/f-notifs",
  "/settings/history": "fu/n-set-hist-acc",
};

const LIVE_FALLBACK_BY_SHOT: Record<string, string> = {
  "ws/pub-home": "screen-ws-home",
  "ws/pub-offers": "screen-ws-offers",
  "ws/mem-overview": "screen-ws-membership",
  "ws/sto-home": "screen-ws-stores",
  "ws/amk-home": "screen-ws-amakin",
  "ws/cars-lease": "screen-ws-cars",
  "pp/j_company": "screen-pp-join",
};

export function findDeckShotEntry(rawShot: string): DeckShotEntry | undefined {
  const key = rawShot.trim().toLowerCase();
  if (!key) return undefined;

  // 1. Direct exact hit
  const direct = MANIFEST_BY_KEY.get(key);
  if (direct) return direct;

  // 2. Alias map hit
  const alias = SHOT_KEY_ALIASES[key];
  if (alias) {
    const mapped = MANIFEST_BY_KEY.get(alias.toLowerCase());
    if (mapped) return mapped;
  }

  // 3. Strip `new:` prefix and try FU/PP/WS prefixes
  const stripped = key.replace(/^new:/, "");
  for (const candidate of [stripped, `fu/${stripped}`, `pp/${stripped}`, `ws/${stripped}`]) {
    const hit = MANIFEST_BY_KEY.get(candidate);
    if (hit) return hit;
  }

  return undefined;
}

export function buildScreenFromDeckEntry(
  entry: DeckShotEntry,
  id: string,
  customTitle?: LocalizedText,
  customCaption?: LocalizedText
): ScreenAttachment {
  return {
    id,
    imageUrl: entry.imageUrl,
    kind: "screen",
    title: customTitle || {
      en: entry.slideTitle,
      ar: `${PORTAL_AR[entry.portal]} · ${entry.slideTitle}`,
    },
    caption: customCaption || {
      en: `${entry.deckLabel} · Slide ${entry.slideNumber} (${entry.shotKey})`,
      ar: `${PORTAL_AR[entry.portal]} · الشريحة ${entry.slideNumber} (${entry.shotKey})`,
    },
    portal: PORTAL_EN[entry.portal],
    badge: {
      en: `${entry.portal} · Slide ${entry.slideNumber}`,
      ar: `${entry.portal} · شريحة ${entry.slideNumber}`,
    },
  };
}

export function resolveWorkflowStepScreen(
  rawShot: string,
  id: string,
  stepTitle?: LocalizedText
): ScreenAttachment | undefined {
  const entry = findDeckShotEntry(rawShot);
  if (entry) {
    return buildScreenFromDeckEntry(
      entry,
      id,
      stepTitle
        ? {
            en: `${stepTitle.en} — ${entry.slideTitle}`,
            ar: `${stepTitle.ar} — ${entry.slideTitle}`,
          }
        : undefined
    );
  }

  const liveKey = LIVE_FALLBACK_BY_SHOT[rawShot.trim().toLowerCase()];
  if (liveKey) {
    const live = LIVE_SCREENSHOTS.find((s) => s.id === liveKey);
    if (live) {
      return {
        ...live,
        id,
        kind: "screen",
      };
    }
  }

  return undefined;
}

/** Curated executive overview gallery (real screenshots across all 4 Fazaa apps — zero template logos!) */
export function buildExecutiveReferenceScreens(): Array<{
  shotKey: string;
  screen: ScreenAttachment;
  actor: string;
  system: string;
  stepTitle: LocalizedText;
  stepDesc: LocalizedText;
}> {
  const curated: Array<{
    shotKey: string;
    actor: string;
    system: string;
    title: LocalizedText;
    desc: LocalizedText;
  }> = [
    {
      shotKey: "fu/x-home",
      actor: "Fazaa Staff",
      system: "Fazaa Unified (FU)",
      title: {
        en: "Fazaa Unified (FU) · Staff Home Inbox",
        ar: "فزعة الموحّد (FU) · الصفحة الرئيسية وصندوق المهام",
      },
      desc: {
        en: "Single source of truth for Fazaa staff: role-scoped approvals, partner requests, payment proofs, renewals, and merchant work.",
        ar: "المصدر الموحّد لموظفي فزعة: الاعتمادات حسب الدور، طلبات الشركاء، إثباتات الدفع، التجديدات، وأعمال التجار.",
      },
    },
    {
      shotKey: "pp/x_home",
      actor: "Dual Partner",
      system: "Partners Portal (BPP & MPP)",
      title: {
        en: "Partners Portal · Unified BPP & MPP Home",
        ar: "بوابة الشركاء · الشاشة الموحّدة للجهات المستفيدة والتجار",
      },
      desc: {
        en: "Partners holding both Beneficial and Merchant roles access both workspaces from one authenticated portal.",
        ar: "الشركاء الذين يجمعون بين دور الجهة المستفيدة والتاجر يديرون المساحتين من بوابة موحّدة واحدة.",
      },
    },
    {
      shotKey: "pp/b_dash",
      actor: "Beneficial Admin",
      system: "Beneficial Partner Portal (BPP)",
      title: {
        en: "Beneficial Partner Portal · Entity Dashboard",
        ar: "بوابة الجهات المستفيدة (BPP) · لوحة تحكم الجهة",
      },
      desc: {
        en: "Real-time membership balance per tier, action items, active agreements, bulk employee uploads, and billing status.",
        ar: "رصيد العضويات لكل فئة لحظياً، الإجراءات المطلوبة، الاتفاقيات النشطة، رفع قوائم الموظفين، والفوترة.",
      },
    },
    {
      shotKey: "pp/m_mpp_dashboard",
      actor: "Merchant Admin",
      system: "Merchant Partner Portal (MPP)",
      title: {
        en: "Merchant Partner Portal · Merchant Dashboard",
        ar: "بوابة التجار (MPP) · لوحة تحكم التاجر",
      },
      desc: {
        en: "Manage merchant contract, brands & branches, offer submissions, voucher inventory, POS integration, and branch redemption.",
        ar: "إدارة عقد التاجر، العلامات التجارية والفروع، تقديم العروض، مخزون القسائم، تكامل POS، والاستبدال في الفرع.",
      },
    },
    {
      shotKey: "ws/pub-home",
      actor: "Public Visitor",
      system: "Fazaa Website (PWS)",
      title: {
        en: "Fazaa Public Website · Unified Member Services",
        ar: "موقع فزعة العام · واجهة الخدمات والعروض الموحّدة",
      },
      desc: {
        en: "Public showcase across Offers, Vouchers & Tickets, Fazaa Cars, Fazaa Amakin, Fazaa Stores, Family Initiative, and Partner Onboarding.",
        ar: "الواجهة العامة للعروض، القسائم والتذاكر، فزعة سيارات، فزعة أماكن، فزعة متاجر، مبادرة الأسرة، وانضمام الشركاء.",
      },
    },
    {
      shotKey: "ws/mem-overview",
      actor: "Fazaa Member",
      system: "Fazaa Member Area (MWS)",
      title: {
        en: "Member Area · Digital Card, Memberships & Savings",
        ar: "منطقة العضو · البطاقة الرقمية والعضويات والمدخرات",
      },
      desc: {
        en: "UAE PASS authenticated member dashboard with live digital cards, renewals/upgrades, voucher codes, orders, and support tickets.",
        ar: "لوحة العضو الموثّقة عبر UAE PASS لعرض البطاقات الرقمية، التجديد والترقية، أكواد القسائم، الطلبات، وتذاكر الدعم.",
      },
    },
    {
      shotKey: "ws/m-mem-card",
      actor: "Mobile Member",
      system: "Fazaa Mobile App",
      title: {
        en: "Fazaa Mobile App · Live QR Card & Branch Redemption",
        ar: "تطبيق فزعة للهاتف · البطاقة الحية ورمز QR للاستبدال",
      },
      desc: {
        en: "Mobile-first member card with instant QR verification at merchant branches, Arabic/RTL layout, and dark mode.",
        ar: "بطاقة العضوية على الهاتف مع رمز QR للتحقق الفوري لدى فروع التجار، ودعم كامل للعربية والوضع الداكن.",
      },
    },
    {
      shotKey: "fu/f-home-ar",
      actor: "Bilingual Users",
      system: "Arabic RTL & Dark Theme",
      title: {
        en: "Full Arabic RTL & Dark Mode Across Portals",
        ar: "دعم كامل للواجهة العربية (RTL) والوضع الداكن",
      },
      desc: {
        en: "Native Arabic right-to-left interface and dark mode consistently supported across Fazaa Unified, Partners Portal, and Website.",
        ar: "واجهة عربية أصلية من اليمين لليسار مع الوضع الداكن بشكل متناسق عبر فزعة الموحّد وبوابة الشركاء والموقع.",
      },
    },
  ];

  const out: Array<{
    shotKey: string;
    screen: ScreenAttachment;
    actor: string;
    system: string;
    stepTitle: LocalizedText;
    stepDesc: LocalizedText;
  }> = [];

  curated.forEach((item, index) => {
    const entry = findDeckShotEntry(item.shotKey);
    if (!entry) return;
    out.push({
      shotKey: item.shotKey,
      actor: item.actor,
      system: item.system,
      stepTitle: item.title,
      stepDesc: item.desc,
      screen: buildScreenFromDeckEntry(
        entry,
        `deck-overview-${index + 1}-${entry.shortKey}`,
        item.title,
        item.desc
      ),
    });
  });

  return out;
}
