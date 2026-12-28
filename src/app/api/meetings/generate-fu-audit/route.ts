import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/apiGuards";
import { buildGeneratedAgendaItems } from "@/lib/storyCatalog";
import {
  buildFullAuditCatalogStories,
  FU_AUDIT_SCOPE,
} from "@/data/fuAuditScope";
import {
  createMeetingRecord,
  listAuthorizedMeetings,
  publishMeetingRecord,
  replaceMeetingAgenda,
  updateMeetingRecord,
  updatePresentationSession,
} from "@/lib/v2Store";
import { TODAY_DEMO_PACKAGE_STATS } from "@/data/todayDemoPackage";
import type { MeetingRecord } from "@/types/meeting";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const guard = await requireRoles(["admin", "presenter"]);
  if (guard.error) return guard.error;

  try {
    const body = (await request.json().catch(() => ({}))) as { publishToday?: boolean };
    const stories = buildFullAuditCatalogStories();
    const now = new Date();
    const end = new Date(now.getTime() + 3 * 60 * 60 * 1000);
    const today = now.toISOString().slice(0, 10);
    const meetingTitle = "Full FU, Beneficial & Merchant Audit Presentation — Today";
    const meetingInput: Partial<MeetingRecord> = {
        title: {
          en: meetingTitle,
          ar: "عرض التدقيق الكامل لـ FU وBeneficial وMerchant — اليوم",
        },
        subtitle: {
          en: "Fazaa Partners Portal v1.3 · BPP and MPP manual mapped to FU workflows",
          ar: "بوابة شركاء فزعة v1.3 · دليل BPP وMPP مرتبط بمسارات FU",
        },
        objective: {
          en: "Walk through every FU menu item and page, then run the official v1.3 Partners Portal stories across Beneficial, Merchant and member handoffs from each role's viewpoint.",
          ar: "استعراض كل قائمة وصفحة في FU ثم تنفيذ قصص بوابة الشركاء الرسمية v1.3 عبر Beneficial وMerchant وتسليمات العضو من منظور كل دور.",
        },
        description: {
          en: "A repeatable audit presentation covering navigation, permissions, safe test-data operations, workflow routing, partner handoffs, and member-facing outcomes.",
          ar: "عرض تدقيق قابل لإعادة التنفيذ يغطي التنقل والصلاحيات وإجراءات بيانات الاختبار وتوجيه الـ Workflow وتسليمات الشركاء ونتيجة العضو.",
        },
        clientName: { en: "Fazaa Unified System", ar: "نظام فزعة الموحّد" },
        meetingDate: today,
        status: "draft",
        overviewSummary: {
          en: `Prepared ${FU_AUDIT_SCOPE.length} FU menu audits plus ${TODAY_DEMO_PACKAGE_STATS.stories} official presentation stories from the v${TODAY_DEMO_PACKAGE_STATS.version} portal manual. Includes ${TODAY_DEMO_PACKAGE_STATS.officialWalkthroughs} repeatable end-to-end walkthroughs and safe test-data checkpoints.`,
          ar: `تم تجهيز ${FU_AUDIT_SCOPE.length} تدقيقًا لقوائم FU بالإضافة إلى ${TODAY_DEMO_PACKAGE_STATS.stories} قصة رسمية من دليل البوابة v${TODAY_DEMO_PACKAGE_STATS.version}، مع ${TODAY_DEMO_PACKAGE_STATS.officialWalkthroughs} مسارات متكاملة قابلة للتكرار ونقاط تحقق ببيانات اختبار آمنة.`,
        },
        overviewKpis: [
          { id: "kpi-routes", label: { en: "FU routes", ar: "مسارات FU" }, value: String(FU_AUDIT_SCOPE.length), sublabel: { en: "Menu and sub-menu audit points", ar: "نقاط تدقيق القوائم والقوائم الفرعية" }, tone: "navy" },
          { id: "kpi-flows", label: { en: "Deck walkthroughs", ar: "مسارات العرض" }, value: String(TODAY_DEMO_PACKAGE_STATS.stories), sublabel: { en: `Official W01–W24 · ${TODAY_DEMO_PACKAGE_STATS.slides} slides · ${TODAY_DEMO_PACKAGE_STATS.embeddedImages} images`, ar: `W01–W24 الرسمية · ${TODAY_DEMO_PACKAGE_STATS.slides} شريحة · ${TODAY_DEMO_PACKAGE_STATS.embeddedImages} صورة` }, tone: "blue" },
          { id: "kpi-tests", label: { en: "Total test cases", ar: "إجمالي حالات الاختبار" }, value: String(stories.length), sublabel: { en: "FU routes plus official story checks", ar: "مسارات FU وفحوصات القصص الرسمية" }, tone: "emerald" },
          { id: "kpi-screens", label: { en: "Exact step screenshots", ar: "لقطات الخطوات المطابقة" }, value: "0", sublabel: { en: "Calculated from linked workflow evidence", ar: "يتم حسابها من أدلة الـWorkflow المرتبطة" }, tone: "gold" },
          { id: "kpi-permissions", label: { en: "Partner permissions", ar: "صلاحيات الشركاء" }, value: `${TODAY_DEMO_PACKAGE_STATS.beneficialPermissions} + ${TODAY_DEMO_PACKAGE_STATS.merchantPermissions}`, sublabel: { en: "BPP + MPP reference roles", ar: "أدوار BPP وMPP المرجعية" }, tone: "amber" },
        ],
        coverageStats: { covered: stories.length, partlyCovered: 0, notCovered: 0, total: stories.length },
        nextMeetingRecommendations: {
          en: "Run the three official walkthroughs first: beneficial bulk upload, merchant offer approval/publication, and cashier redemption. Confirm the sample identities and stop before irreversible payment, signing or security changes.",
          ar: "ابدأ بالمسارات الرسمية الثلاثة: الرفع الجماعي للجهة المستفيدة، اعتماد ونشر عرض التاجر، ثم استخدام الكاشير عند الفرع. تأكد من هويات الاختبار وتوقف قبل الدفع أو التوقيع أو تغييرات الأمان غير القابلة للعكس.",
        },
      };
    const existing = (await listAuthorizedMeetings(guard.user)).find(
      (candidate) => candidate.meetingDate === today && candidate.title.en === meetingTitle
    );
    let meeting = existing
      ? await updateMeetingRecord(existing.id, { ...meetingInput, status: body.publishToday ? "in_progress" : existing.status }, guard.user)
      : await createMeetingRecord({ ...meetingInput, status: body.publishToday ? "in_progress" : "draft" }, guard.user);
    if (!meeting) return NextResponse.json({ error: "The audit meeting could not be prepared" }, { status: 500 });

    const agenda = buildGeneratedAgendaItems({
      meetingId: meeting.id,
      stories,
      groupBy: "package",
      includeScreenshots: true,
      includeTestCases: true,
    });
    await replaceMeetingAgenda(meeting.id, agenda, guard.user);
    const requirements = agenda.flatMap((item) => item.requirementSnapshots || []);
    const workflowStepCount = requirements.reduce((total, requirement) => total + requirement.workflow.length, 0);
    const exactScreenshotStepCount = requirements.reduce(
      (total, requirement) => total + requirement.workflow.filter(
        (step) => Boolean(
          step.linkedScreenId && requirement.screenshots?.some(
            (screen) => screen.id === step.linkedScreenId && screen.kind !== "input"
          )
        )
      ).length,
      0
    );
    const inputAssetCount = requirements.reduce(
      (total, requirement) => total + (requirement.screenshots || []).filter((screen) => screen.kind === "input").length,
      0
    );
    const updatedWithScreenshotKpi = await updateMeetingRecord(meeting.id, {
      overviewKpis: meeting.overviewKpis.map((kpi) => kpi.id === "kpi-screens"
        ? {
            ...kpi,
            value: `${exactScreenshotStepCount}/${workflowStepCount}`,
            sublabel: {
              en: `${inputAssetCount} presentation input assets are tracked separately`,
              ar: `تم تتبع ${inputAssetCount} ملف إدخال للعرض بشكل منفصل`,
            },
          }
        : kpi),
    }, guard.user);
    if (updatedWithScreenshotKpi) meeting = updatedWithScreenshotKpi;
    const firstTopic = agenda[0];
    const firstReq = firstTopic?.requirementSnapshots?.[0];
    if (firstTopic && firstReq) {
      await updatePresentationSession(meeting.id, guard.user, {
        activeTopicId: firstTopic.topicId || firstTopic.id,
        activeRequirementId: firstReq.id,
        activeStep: 0,
      });
    }

    let publishedMeeting = meeting;
    if (body.publishToday) {
      const published = await publishMeetingRecord(meeting.id, guard.user, {
        startAt: now.toISOString(),
        endAt: end.toISOString(),
      });
      if (!published) {
        return NextResponse.json({ error: "The audit agenda could not be published" }, { status: 400 });
      }
      publishedMeeting = published.meeting;
    }

    return NextResponse.json({
      meeting: publishedMeeting,
      summary: {
        routeCount: FU_AUDIT_SCOPE.length,
        flowCount: TODAY_DEMO_PACKAGE_STATS.stories,
        topicsCount: agenda.length,
        requirementsCount: stories.length,
        testCasesCount: stories.length,
        exactScreenshotSteps: exactScreenshotStepCount,
        presentationAssetsCount: inputAssetCount,
        workflowSteps: workflowStepCount,
        publishedToday: Boolean(body.publishToday),
      },
    }, { status: 201 });
  } catch (error) {
    console.error("POST /api/meetings/generate-fu-audit error:", error);
    return NextResponse.json({ error: "Failed to generate the full FU audit presentation" }, { status: 500 });
  }
}
