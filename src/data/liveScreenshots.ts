import type { ScreenAttachment } from "@/types/meeting";

export interface LiveScreenCatalogEntry extends ScreenAttachment {
  moduleTags: string[];
  personaIds: string[];
  storyPrefixes: string[];
  keywords: string[];
}

export const LIVE_SCREENSHOTS: LiveScreenCatalogEntry[] = [
  {
    id: "screen-ws-home",
    imageUrl: "/screens/ws-home.png",
    title: {
      en: "Fazaa Website — Public Home & Membership Showcase",
      ar: "موقع فزعة — الصفحة الرئيسية وعرض باقات العضوية",
    },
    caption: {
      en: "Live capture from Fazaa Website (localhost:4500): unified top navigation across Offers, Vouchers, Cars, Amakin, Stores, Family Year 2026 banner, interactive card switcher, offer search, and Ask Fazaa AI assistant.",
      ar: "لقطة حيّة من موقع فزعة (localhost:4500): شريط التنقل الموحد للعروض والقسائم والسيارات وأماكن والمتاجر، بنر مبادرة الأسرة 2026، معاينة بطاقات العضوية التفاعلية، البحث الموحد، والمساعد الذكي Ask Fazaa.",
    },
    portal: "WS · Fazaa Website (4500)",
    liveUrl: "http://localhost:4500/",
    badge: { en: "Live Website · WS", ar: "الموقع الحي · WS" },
    moduleTags: ["M01", "M08", "M12", "M14", "M15", "LIVE-WS"],
    personaIds: ["persona-member", "persona-media", "persona-admin"],
    storyPrefixes: ["US-M01", "US-M08", "US-M12", "US-M14", "US-M15"],
    keywords: ["home", "member", "family", "portal", "website", "card", "ask fazaa"],
    callouts: [
      {
        id: "home-c1",
        x: 47,
        y: 6,
        tone: "blue",
        title: { en: "Unified Services Navigation", ar: "شريط خدمات فزعة الموحّد" },
        detail: {
          en: "Direct links to Offers, Vouchers & Tickets, Fazaa Cars, Fazaa Amakin, Fazaa Stores, Family, and For Partners.",
          ar: "روابط مباشرة للعروض، القسائم والتذاكر، فزعة سيارات، فزعة أماكن، فزعة متاجر، الأسرة، وبوابة الشركاء.",
        },
      },
      {
        id: "home-c2",
        x: 16,
        y: 22,
        tone: "gold",
        title: { en: "Family Year Initiative 2026", ar: "مبادرة عام الأسرة 2026" },
        detail: {
          en: "Promotional initiative banner routing directly to the free family membership registration flow (/i/resident-families).",
          ar: "شريط المبادرة الترويجي الذي يوجّه مباشرة لمسار تسجيل عضوية الأسر المجانية.",
        },
      },
      {
        id: "home-c3",
        x: 72,
        y: 45,
        tone: "emerald",
        title: { en: "Interactive Tier Preview", ar: "معاينة تفاعلية لفئات العضوية" },
        detail: {
          en: "Live Silver / Gold / Platinum digital card switcher showing member benefits before joining.",
          ar: "تبديل تفاعلي لبطاقات العضوية (فضي / ذهبي / بلاتينيوم) لعرض المزايا قبل التسجيل.",
        },
      },
      {
        id: "home-c4",
        x: 42,
        y: 78,
        tone: "blue",
        title: { en: "Unified Offer Search Bar", ar: "محرك البحث الموحد للعروض" },
        detail: {
          en: "Search across 34,000+ outlets by keyword, category, and Emirate directly from the hero section.",
          ar: "بحث فوري عبر أكثر من 34,000 منفذ حسب الكلمة المفتاحية والتصنيف والإمارة.",
        },
      },
      {
        id: "home-c5",
        x: 90,
        y: 92,
        tone: "gold",
        title: { en: "Ask Fazaa AI Assistant", ar: "المساعد الذكي Ask Fazaa" },
        detail: {
          en: "Floating AI support widget accessible across all public and member screens.",
          ar: "أداة المساعد الذكي العائمة المتاحة في جميع صفحات الموقع لخدمة الأعضاء.",
        },
      },
    ],
  },
  {
    id: "screen-ws-membership",
    imageUrl: "/screens/ws-membership.png",
    title: {
      en: "Membership Plans — Live QA Finding (Unlocalized Veterans Tier)",
      ar: "باقات العضوية — ملاحظة جودة حيّة (مفاتيح ترجمة غير مترجمة)",
    },
    caption: {
      en: "Live capture from localhost:4500/membership highlighting missing i18n keys ('tier.veterans', 'plans.text.veterans') and uninterpolated CTA buttons ('Choose {tier}') across all 4 tier cards — directly tied to Dynamic Membership Tiers (REQ-01).",
      ar: "لقطة حيّة من صفحة العضويات (localhost:4500/membership) تُظهر مفاتيح ترجمة خام ('tier.veterans' و 'plans.text.veterans') ونص زر غير مكتمل ('Choose {tier}') في جميع البطاقات الأربع — مرتبطة مباشرة بمطلب الفئات الديناميكية للعضوية.",
    },
    portal: "WS · Fazaa Website (4500/membership)",
    liveUrl: "http://localhost:4500/membership",
    badge: { en: "Live QA Finding · M01", ar: "ملاحظة QA حيّة · M01" },
    moduleTags: ["M01", "M02", "M12", "LIVE-QA"],
    personaIds: ["persona-member", "persona-membership-team", "persona-admin"],
    storyPrefixes: ["US-M01", "LIVE-QA"],
    keywords: ["membership", "tier", "silver", "gold", "platinum", "veterans", "plan", "price", "qa"],
    callouts: [
      {
        id: "mem-c1",
        x: 49,
        y: 19,
        tone: "rose",
        title: { en: "Bug: Uninterpolated 'Choose {tier}' CTA", ar: "خلل: نص الزر 'Choose {tier}'" },
        detail: {
          en: "All 4 membership tier buttons render the raw template placeholder '{tier}' instead of the tier name.",
          ar: "جميع أزرار الباقات الأربع تعرض المتغير البرمجي '{tier}' بدل اسم الفئة الفعلي.",
        },
      },
      {
        id: "mem-c2",
        x: 15,
        y: 52,
        tone: "rose",
        title: { en: "Bug: Raw Key 'tier.veterans'", ar: "خلل: مفتاح خام 'tier.veterans'" },
        detail: {
          en: "The 4th tier card graphic and heading display the raw translation key instead of localized English/Arabic title.",
          ar: "بطاقة الفئة الرابعة وعنوانها يعرضان مفتاح الترجمة الخام بدل الاسم المترجم.",
        },
      },
      {
        id: "mem-c3",
        x: 20,
        y: 69,
        tone: "gold",
        title: { en: "4th Dynamic Tier (AED 300 / 12m)", ar: "الفئة الرابعة الديناميكية (300 درهم)" },
        detail: {
          en: "Demonstrates why REQ-01 Dynamic Membership Tiers should load tier names, descriptions & pricing dynamically from CMS/DB.",
          ar: "يوضح أهمية مطلب الفئات الديناميكية لجلب أسماء وأوصاف وأسعار أي فئة جديدة تلقائياً من لوحة التحكم.",
        },
      },
      {
        id: "mem-c4",
        x: 16,
        y: 75,
        tone: "rose",
        title: { en: "Bug: Raw Key 'plans.text.veterans'", ar: "خلل: مفتاح الوصف الخام" },
        detail: {
          en: "Description text shows 'plans.text.veterans' — needs bilingual dictionary entry or DB-driven copy.",
          ar: "نص الوصف يظهر كمفتاح خام ويحتاج إضافة الترجمة العربية والإنجليزية أو ربطه بقاعدة البيانات.",
        },
      },
    ],
  },
  {
    id: "screen-ws-offers",
    imageUrl: "/screens/ws-offers.png",
    title: {
      en: "Live Partner Offers & Tier-Based Filtering",
      ar: "عروض الشركاء الحيّة والفلترة حسب فئة العضوية",
    },
    caption: {
      en: "Live capture from localhost:4500/offers: category pills, Emirate / Membership Tier / Offer Type / Near Me filters, limited-time badges, and tier-exclusive discount rules (All tiers vs Platinum member).",
      ar: "لقطة حيّة من صفحة العروض (localhost:4500/offers): فلاتر التصنيف والإمارة وفئة العضوية والقرب الجغرافي، شارات العروض المؤقتة، وتطبيق نسب الخصم حسب الفئة (الكل مقابل بلاتينيوم).",
    },
    portal: "WS · Fazaa Website (4500/offers)",
    liveUrl: "http://localhost:4500/offers",
    badge: { en: "Live Offers · M04", ar: "العروض الحيّة · M04" },
    moduleTags: ["M04", "M03", "M05", "M08", "M10"],
    personaIds: [
      "persona-member",
      "persona-merchant-admin",
      "persona-branch-cashier",
      "persona-sales",
      "persona-media",
    ],
    storyPrefixes: ["US-M04", "US-MPP", "US-M05"],
    keywords: ["offer", "discount", "merchant", "voucher", "redemption", "catalog", "hospitality"],
    callouts: [
      {
        id: "off-c1",
        x: 48,
        y: 18,
        tone: "blue",
        title: { en: "Category Filter Pills", ar: "فلاتر التصنيفات السريعة" },
        detail: {
          en: "Instant switching across Hospitality, Automotive, Entertainment, Education, Health & Beauty, Fashion & F&B.",
          ar: "تبديل فوري بين الضيافة، السيارات، الترفيه، التعليم، الصحة والجمال، الأزياء، والمطاعم.",
        },
      },
      {
        id: "off-c2",
        x: 34,
        y: 28,
        tone: "emerald",
        title: { en: "Multi-Facet Member Filters", ar: "فلاتر متعددة للعضو" },
        detail: {
          en: "Filter offers by Emirate, Membership Tier, Offer Type, Group, and geolocation ('Near me').",
          ar: "تصفية العروض حسب الإمارة، فئة العضوية، نوع العرض، المجموعة، والموقع الجغرافي.",
        },
      },
      {
        id: "off-c3",
        x: 28,
        y: 39,
        tone: "gold",
        title: { en: "Limited-Time Campaign Badge", ar: "شارة العرض المحدود" },
        detail: {
          en: "Highlights time-bound promotional offers published by merchants after Fazaa approval.",
          ar: "تُبرز العروض الترويجية محدودة المدة المعتمدة من فريق فزعة.",
        },
      },
      {
        id: "off-c4",
        x: 56,
        y: 95,
        tone: "blue",
        title: { en: "Tier-Exclusive Discount Rule", ar: "قاعدة الخصم الحصري للفئة" },
        detail: {
          en: "Displays higher discount tier (Up to 35%) tagged explicitly for Platinum members vs 30% for All tiers.",
          ar: "عرض نسبة خصم أعلى (حتى 35%) مخصصة لعضوية بلاتينيوم مقارنة بـ 30% لباقي الفئات.",
        },
      },
    ],
  },
  {
    id: "screen-ws-cars",
    imageUrl: "/screens/ws-cars.png",
    title: {
      en: "Fazaa Cars — Long-Term Lease, Used Cars & Daily Rent (Cars API 5400)",
      ar: "فزعة سيارات — التأجير طويل الأمد والمستعمل واليومي (Cars API 5400)",
    },
    caption: {
      en: "Live capture from localhost:4500/cars synced with Cars API (Speed stand-in on port 5400): 3 car service tabs, live fleet inventory (8 vehicles), brand/model filters, and 'My car requests' contract & instalment tracker.",
      ar: "لقطة حيّة من فزعة سيارات (localhost:4500/cars) مرتبطة مع Cars API (منفذ 5400): 3 تبويبات لخدمات السيارات، أسطول حي (8 سيارات)، فلاتر الماركة والموديل، ورابط متابعة طلبات وعقود وأقساط العضو.",
    },
    portal: "WS (4500/cars) + Cars API (5400)",
    liveUrl: "http://localhost:4500/cars",
    badge: { en: "Live Cars · M06", ar: "فزعة سيارات · M06" },
    moduleTags: ["M06", "LIVE-CARS"],
    personaIds: ["persona-member", "persona-fazaa-staff", "persona-finance"],
    storyPrefixes: ["US-M06", "LIVE-CARS"],
    keywords: ["car", "lease", "vehicle", "rent", "maintenance", "speed", "instalment"],
    callouts: [
      {
        id: "car-c1",
        x: 87,
        y: 15,
        tone: "gold",
        title: { en: "My Car Requests & Contracts", ar: "متابعة طلبات وعقود السيارات" },
        detail: {
          en: "Member portal link to track submitted requests, document uploads, active leases, instalments & traffic violations.",
          ar: "رابط مباشر للعضو لمتابعة حالة الطلبات، رفع المستندات، العقود الفعالة، الأقساط والمخالفات.",
        },
      },
      {
        id: "car-c2",
        x: 50,
        y: 48,
        tone: "blue",
        title: { en: "3-Mode Car Service Switcher", ar: "تبديل خدمات السيارات الثلاث" },
        detail: {
          en: "Unified experience across Long Term Car Lease, Fazaa Used Cars, and Fazaa Daily Rent.",
          ar: "تجربة موحدة تشمل التأجير طويل الأمد، السيارات المستعملة، والتأجير اليومي.",
        },
      },
      {
        id: "car-c3",
        x: 14,
        y: 78,
        tone: "emerald",
        title: { en: "Dynamic Fleet Filters", ar: "فلاتر الأسطول الديناميكية" },
        detail: {
          en: "Filter live inventory by Brand, Model, Year, Body Type, Emirate, and real-time Availability.",
          ar: "فلترة الأسطول الحي حسب الماركة، الموديل، سنة الصنع، نوع الهيكل، الإمارة، والتوفر.",
        },
      },
      {
        id: "car-c4",
        x: 58,
        y: 80,
        tone: "blue",
        title: { en: "Real-Time Cars API (5400) Sync", ar: "مزامنة حيّة مع Cars API 5400" },
        detail: {
          en: "Live availability badges & vehicle cards synced from the Speed stand-in Cars API and FU Cars workflow.",
          ar: "بطاقات السيارات وحالة التوفر متزامنة لحظياً مع واجهة Cars API وإدارة السيارات في FU.",
        },
      },
    ],
  },
  {
    id: "screen-ws-amakin",
    imageUrl: "/screens/ws-amakin.png",
    title: {
      en: "Live Discovery: Fazaa Amakin — Hotels, Resorts & Holiday Homes",
      ar: "اكتشاف حي: فزعة أماكن — حجز الفنادق والمنتجعات وبيوت العطلات",
    },
    caption: {
      en: "Live capture from localhost:4500/amakin — a live hospitality booking module running on Fazaa Website & WS API (5300) that was not yet broken down into Excel user stories.",
      ar: "لقطة حيّة من فزعة أماكن (localhost:4500/amakin) — وحدة حجز فنادق ومنتجعات تعمل فعلياً على الموقع وواجهة WS API (5300) ولم تكن مفصّلة ضمن قصص الإكسيل.",
    },
    portal: "WS · Fazaa Amakin (4500/amakin)",
    liveUrl: "http://localhost:4500/amakin",
    badge: { en: "New Live Module · WS", ar: "وحدة حيّة جديدة · WS" },
    moduleTags: ["LIVE-WS"],
    personaIds: ["persona-member"],
    storyPrefixes: ["LIVE-WS-01"],
    keywords: ["amakin", "hotel", "resort", "holiday", "booking", "stay"],
    callouts: [
      {
        id: "amk-c1",
        x: 44,
        y: 6,
        tone: "gold",
        title: { en: "Dedicated Amakin Module", ar: "قسم فزعة أماكن المستقل" },
        detail: {
          en: "First-class navigation item on the live Fazaa Website backed by /ws/amakin API endpoints.",
          ar: "قسم رئيسي مستقل في شريط التنقل مربوط بواجهات /ws/amakin.",
        },
      },
      {
        id: "amk-c2",
        x: 26,
        y: 48,
        tone: "blue",
        title: { en: "Member Hospitality Rates", ar: "أسعار الأعضاء للفنادق والمنتجعات" },
        detail: {
          en: "Hotels, resorts, and holiday homes offered at exclusive Fazaa member rates.",
          ar: "حجز الفنادق والمنتجعات وبيوت العطلات بأسعار خاصة لأعضاء فزعة.",
        },
      },
      {
        id: "amk-c3",
        x: 46,
        y: 83,
        tone: "emerald",
        title: { en: "Stay Search & Occupancy Picker", ar: "محرك بحث الإقامة والنزلاء" },
        detail: {
          en: "Destination search, check-in/out date picker, and guests & rooms configurator.",
          ar: "اختيار الوجهة وتواريخ الوصول والمغادرة وعدد النزلاء والغرف.",
        },
      },
      {
        id: "amk-c4",
        x: 81,
        y: 83,
        tone: "blue",
        title: { en: "Amakin Booking & Payment Flow", ar: "مسار الحجز والدفع الإلكتروني" },
        detail: {
          en: "Routes into Member Amakin booking, guest details, payment, and cancellation management.",
          ar: "يربط مباشرة بمسار تأكيد الحجز وإدخال بيانات النزيل والدفع أو الإلغاء.",
        },
      },
    ],
  },
  {
    id: "screen-ws-stores",
    imageUrl: "/screens/ws-stores.png",
    title: {
      en: "Live Discovery: Fazaa Stores — Grocery E-Commerce & Pickup",
      ar: "اكتشاف حي: فزعة متاجر — التسوق الإلكتروني والتوصيل والاستلام",
    },
    caption: {
      en: "Live capture from localhost:4500/stores — 2,000+ grocery & household items at member prices with Abu Dhabi same-day delivery or 2-hour branch pickup, live cart, and loyalty points.",
      ar: "لقطة حيّة من فزعة متاجر (localhost:4500/stores) — أكثر من 2,000 منتج بأسعار الأعضاء مع التوصيل في نفس اليوم بأبوظبي أو الاستلام من الفرع خلال ساعتين وسلة تسوق حيّة.",
    },
    portal: "WS · Fazaa Stores (4500/stores)",
    liveUrl: "http://localhost:4500/stores",
    badge: { en: "New Live Module · WS", ar: "وحدة حيّة جديدة · WS" },
    moduleTags: ["LIVE-WS"],
    personaIds: ["persona-member"],
    storyPrefixes: ["LIVE-WS-02"],
    keywords: ["store", "grocery", "cart", "delivery", "pickup", "ecommerce"],
    callouts: [
      {
        id: "str-c1",
        x: 26,
        y: 17,
        tone: "emerald",
        title: { en: "Delivery / Pickup Location Picker", ar: "محدد موقع التوصيل أو الاستلام" },
        detail: {
          en: "Supports Abu Dhabi same-day delivery (free over AED 100) or 2-hour Fazaa branch pickup.",
          ar: "يدعم التوصيل في نفس اليوم بأبوظبي (مجاني فوق 100 درهم) أو الاستلام من الفرع خلال ساعتين.",
        },
      },
      {
        id: "str-c2",
        x: 55,
        y: 17,
        tone: "blue",
        title: { en: "2,000+ Product Catalog Search", ar: "بحث في أكثر من 2,000 منتج" },
        detail: {
          en: "Instant search across 8+ grocery, dairy, baby care, snacks, and household categories.",
          ar: "بحث فوري عبر أكثر من 8 تصنيفات للمنتجات الغذائية والمنزلية.",
        },
      },
      {
        id: "str-c3",
        x: 88,
        y: 17,
        tone: "gold",
        title: { en: "Live Member Cart & Checkout", ar: "سلة التسوق الحيّة والدفع" },
        detail: {
          en: "Real-time item counter & AED subtotal tied to Member Stores cart and order APIs.",
          ar: "عداد فوري للمنتجات والإجمالي بالدرهم مرتبط بواجهات السلة والطلبات للعضو.",
        },
      },
      {
        id: "str-c4",
        x: 24,
        y: 55,
        tone: "blue",
        title: { en: "Member Pricing + Fazaa Points", ar: "أسعار الأعضاء + نقاط فزعة" },
        detail: {
          en: "Applies automatic member discounts and awards 1 Fazaa point per AED 1 spent.",
          ar: "تطبيق خصم العضو تلقائياً ومنح نقطة فزعة مقابل كل درهم.",
        },
      },
    ],
  },
  {
    id: "screen-pp-join",
    imageUrl: "/screens/pp-join.png",
    title: {
      en: "Partners Portal — 4-Step Merchant Onboarding Wizard & Tracker",
      ar: "بوابة الشركاء — نموذج انضمام التاجر (4 خطوات) ومتابعة الطلب",
    },
    caption: {
      en: "Live capture from Partners Portal (localhost:4300/join): bilingual 4-step merchant application wizard (Company → Contact → Details → Review) with Trade Licence validation and public Join Request tracker (JR-2026-1001).",
      ar: "لقطة حيّة من بوابة الشركاء (localhost:4300/join): معالج انضمام التاجر من 4 خطوات (الشركة ← التواصل ← التفاصيل ← المراجعة) مع التحقق من الرخصة التجارية وأداة تتبع حالة الطلب.",
    },
    portal: "PP · Partners Portal (4300/join)",
    liveUrl: "http://localhost:4300/join",
    badge: { en: "Live Partners Portal · PP", ar: "بوابة الشركاء الحيّة · PP" },
    moduleTags: ["M02", "M03", "M04", "M11", "M13"],
    personaIds: [
      "persona-merchant-admin",
      "persona-beneficial-admin",
      "persona-partner-shared",
      "persona-branch-cashier",
      "persona-kam",
      "persona-sales",
      "persona-legal",
    ],
    storyPrefixes: ["US-MPP", "US-BPP", "US-M02", "US-M03", "LIVE-PP"],
    keywords: [
      "partner",
      "merchant",
      "join",
      "onboarding",
      "agreement",
      "contract",
      "entity",
      "licence",
      "bpp",
      "mpp",
    ],
    callouts: [
      {
        id: "pp-c1",
        x: 34,
        y: 36,
        tone: "blue",
        title: { en: "4-Step Guided Onboarding", ar: "معالج التسجيل من 4 خطوات" },
        detail: {
          en: "Structured progress bar guiding prospective merchants through Company → Contact → Details → Review.",
          ar: "شريط تقدم منظم يوجّه التاجر عبر: بيانات الشركة ← التواصل ← التفاصيل ← المراجعة.",
        },
      },
      {
        id: "pp-c2",
        x: 25,
        y: 60,
        tone: "emerald",
        title: { en: "Bilingual Legal & Licence Fields", ar: "بيانات الرخصة التجارية ثنائية اللغة" },
        detail: {
          en: "Captures English & Arabic company legal names alongside Trade Licence number (CN-4417825).",
          ar: "تسجيل الاسم القانوني بالعربية والإنجليزية مع رقم الرخصة التجارية للتحقق.",
        },
      },
      {
        id: "pp-c3",
        x: 48,
        y: 83,
        tone: "gold",
        title: { en: "Emirates, Categories & Volume", ar: "الإمارات والتصنيفات وحجم التعاون" },
        detail: {
          en: "Multi-select Emirates presence, business categories, and expected annual cooperation volume in AED.",
          ar: "تحديد الإمارات والتصنيفات التجارية وحجم التعاون السنوي المتوقع بالدرهم.",
        },
      },
      {
        id: "pp-c4",
        x: 80,
        y: 84,
        tone: "blue",
        title: { en: "Self-Service Request Tracker", ar: "متابعة حالة الطلب ذاتياً" },
        detail: {
          en: "Applicants track live approval status anytime using Request ID (JR-2026-1001) + Contact email.",
          ar: "يتابع مقدم الطلب حالة المراجعة والموافقة مباشرة برقم الطلب والبريد الإلكتروني.",
        },
      },
    ],
  },
];

/** Pick the most relevant annotated live screenshot(s) for a user story */
export function matchScreenshotsForStory(story: {
  storyId: string;
  moduleTag: string;
  personaId: string;
  title: string;
  description: string;
}): ScreenAttachment[] {
  const sid = story.storyId.toUpperCase();
  const mod = story.moduleTag.toUpperCase();
  const text = `${story.title} ${story.description}`.toLowerCase();

  const scored = LIVE_SCREENSHOTS.map((scr) => {
    let score = 0;
    if (scr.storyPrefixes.some((p) => sid.startsWith(p.toUpperCase()))) score += 10;
    if (scr.moduleTags.includes(mod)) score += 6;
    if (scr.personaIds.includes(story.personaId)) score += 3;
    for (const kw of scr.keywords) {
      if (text.includes(kw)) score += 2;
    }
    return { scr, score };
  })
    .filter((x) => x.score >= 6)
    .sort((a, b) => b.score - a.score);

  // Return top 1-2 best matching screenshots as clean ScreenAttachment copies
  return scored.slice(0, 2).map(({ scr }) => ({
    id: `${scr.id}-${story.storyId}`,
    imageUrl: scr.imageUrl,
    title: scr.title,
    caption: scr.caption,
    portal: scr.portal,
    liveUrl: scr.liveUrl,
    badge: scr.badge,
    callouts: scr.callouts,
  }));
}
