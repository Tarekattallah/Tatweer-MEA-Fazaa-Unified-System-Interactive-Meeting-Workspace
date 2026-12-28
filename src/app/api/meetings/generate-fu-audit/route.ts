import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/apiGuards";
import { buildGeneratedAgendaItems } from "@/lib/storyCatalog";
import {
  buildFullAuditCatalogStories,
  FU_AUDIT_SCOPE,
} from "@/data/fuAuditScope";
import {
  createMeetingRecord,
  publishMeetingRecord,
  replaceMeetingAgenda,
  updateMeetingRecord,
  updatePresentationSession,
} from "@/lib/v2Store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const guard = await requireRoles(["admin", "presenter"]);
  if (guard.error) return guard.error;

  try {
    const body = (await request.json().catch(() => ({}))) as { publishToday?: boolean };
    const stories = buildFullAuditCatalogStories();
    const now = new Date();
    const end = new Date(now.getTime() + 3 * 60 * 60 * 1000);
    let meeting = await createMeetingRecord(
      {
        title: {
          en: "Full FU, Beneficial & Merchant Audit Presentation — Today",
          ar: "عرض التدقيق الكامل لـ FU وBeneficial وMerchant — اليوم",
        },
        subtitle: {
          en: "Menu-by-menu personalized role walkthrough with safe test data",
          ar: "استعراض مخصص لكل دور وقائمة ببيانات اختبار آمنة",
        },
        objective: {
          en: "Walk through every FU menu item and page, then follow the corresponding Beneficial, Merchant and member handoffs from each role's viewpoint.",
          ar: "استعراض كل قائمة وصفحة في FU ثم متابعة التسليمات المقابلة لدى Beneficial وMerchant والعضو من منظور كل دور.",
        },
        description: {
          en: "A repeatable audit presentation covering navigation, permissions, safe test-data operations, workflow routing, partner handoffs, and member-facing outcomes.",
          ar: "عرض تدقيق قابل لإعادة التنفيذ يغطي التنقل والصلاحيات وإجراءات بيانات الاختبار وتوجيه الـ Workflow وتسليمات الشركاء ونتيجة العضو.",
        },
        clientName: { en: "Fazaa Unified System", ar: "نظام فزعة الموحّد" },
        meetingDate: now.toISOString().slice(0, 10),
        status: "draft",
        overviewSummary: {
          en: `Prepared ${FU_AUDIT_SCOPE.length} FU route audits plus ${stories.length - FU_AUDIT_SCOPE.length} personalized cross-portal flows. Sensitive actions remain explicitly gated for presenter confirmation.`,
          ar: `تم تجهيز ${FU_AUDIT_SCOPE.length} تدقيق لمسارات FU بالإضافة إلى ${stories.length - FU_AUDIT_SCOPE.length} مسارًا مخصصًا عبر المواقع. الإجراءات الحساسة متوقفة صراحةً لتأكيد مقدم العرض.`,
        },
        overviewKpis: [
          { id: "kpi-routes", label: { en: "FU routes", ar: "مسارات FU" }, value: String(FU_AUDIT_SCOPE.length), sublabel: { en: "Menu and sub-menu audit points", ar: "نقاط تدقيق القوائم والقوائم الفرعية" }, tone: "navy" },
          { id: "kpi-flows", label: { en: "Role flows", ar: "مسارات الأدوار" }, value: String(stories.length - FU_AUDIT_SCOPE.length), sublabel: { en: "Beneficial, Merchant, member and staff handoffs", ar: "تسليمات Beneficial وMerchant والعضو والموظف" }, tone: "blue" },
          { id: "kpi-tests", label: { en: "Test cases", ar: "حالات الاختبار" }, value: String(stories.length), sublabel: { en: "Safe repeatable checks", ar: "فحوصات آمنة قابلة للتكرار" }, tone: "emerald" },
          { id: "kpi-screens", label: { en: "Exact step screenshots", ar: "لقطات الخطوات المطابقة" }, value: "0", sublabel: { en: "Calculated from linked workflow evidence", ar: "يتم حسابها من أدلة الـWorkflow المرتبطة" }, tone: "gold" },
        ],
        coverageStats: { covered: stories.length, partlyCovered: 0, notCovered: 0, total: stories.length },
        nextMeetingRecommendations: {
          en: "Capture final browser screenshots for every route, then run the approval/payment/security checkpoints only after the responsible owner confirms the test data.",
          ar: "التقاط لقطات المتصفح النهائية لكل مسار، ثم تشغيل نقاط الاعتماد والدفع والأمان فقط بعد تأكيد مالك الإجراء لبيانات الاختبار.",
        },
      },
      guard.user
    );

    const agenda = buildGeneratedAgendaItems({
      meetingId: meeting.id,
      stories,
      groupBy: "feature",
      includeScreenshots: true,
      includeTestCases: true,
    });
    await replaceMeetingAgenda(meeting.id, agenda, guard.user);
    const requirements = agenda.flatMap((item) => item.requirementSnapshots || []);
    const workflowStepCount = requirements.reduce((total, requirement) => total + requirement.workflow.length, 0);
    const exactScreenshotStepCount = requirements.reduce(
      (total, requirement) => total + requirement.workflow.filter(
        (step) => Boolean(step.linkedScreenId && requirement.screenshots?.some((screen) => screen.id === step.linkedScreenId))
      ).length,
      0
    );
    const updatedWithScreenshotKpi = await updateMeetingRecord(meeting.id, {
      overviewKpis: meeting.overviewKpis.map((kpi) => kpi.id === "kpi-screens"
        ? {
            ...kpi,
            value: `${exactScreenshotStepCount}/${workflowStepCount}`,
            sublabel: {
              en: "Workflow steps with an exact linked screenshot",
              ar: "خطوات الـWorkflow المرتبطة بلقطة مطابقة",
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
        flowCount: stories.length - FU_AUDIT_SCOPE.length,
        topicsCount: agenda.length,
        requirementsCount: stories.length,
        testCasesCount: stories.length,
        exactScreenshotSteps: exactScreenshotStepCount,
        workflowSteps: workflowStepCount,
        publishedToday: Boolean(body.publishToday),
      },
    }, { status: 201 });
  } catch (error) {
    console.error("POST /api/meetings/generate-fu-audit error:", error);
    return NextResponse.json({ error: "Failed to generate the full FU audit presentation" }, { status: 500 });
  }
}
