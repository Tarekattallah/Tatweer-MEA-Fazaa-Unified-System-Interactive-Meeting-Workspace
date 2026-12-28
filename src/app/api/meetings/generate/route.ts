import { NextRequest, NextResponse } from "next/server";
import { requireRoles } from "@/lib/apiGuards";
import {
  buildGeneratedAgendaItems,
  FAZAA_STORIES_CATALOG,
  type CatalogStory,
} from "@/lib/storyCatalog";
import {
  createMeetingRecord,
  replaceMeetingAgenda,
  updatePresentationSession,
} from "@/lib/v2Store";
import { asTrimmedString, isValidDateString } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface GenerateBody {
  titleEn?: string;
  titleAr?: string;
  objectiveEn?: string;
  objectiveAr?: string;
  meetingDate?: string;
  selectedStoryIds?: string[];
  selectedPersonaIds?: string[];
  selectedModules?: string[];
  groupBy?: "persona" | "feature" | "module";
  includeScreenshots?: boolean;
  includeTestCases?: boolean;
  status?: "draft" | "scheduled" | "in_progress";
}

export async function POST(req: NextRequest) {
  const guard = await requireRoles(["admin", "presenter"]);
  if (guard.error) return guard.error;
  const session = guard.user;

  try {
    const body = (await req.json()) as GenerateBody;
    if (body.meetingDate !== undefined && !isValidDateString(body.meetingDate)) {
      return NextResponse.json({ error: "meetingDate must use YYYY-MM-DD" }, { status: 400 });
    }
    if (body.titleEn !== undefined && !asTrimmedString(body.titleEn, 500)) {
      return NextResponse.json({ error: "Invalid English title" }, { status: 400 });
    }
    if (body.titleAr !== undefined && !asTrimmedString(body.titleAr, 500)) {
      return NextResponse.json({ error: "Invalid Arabic title" }, { status: 400 });
    }
    const explicitStoryIds = new Set(body.selectedStoryIds || []);
    const personaIds = new Set(body.selectedPersonaIds || []);
    const moduleTags = new Set(body.selectedModules || []);

    let chosen: CatalogStory[] = [];
    if (explicitStoryIds.size > 0) {
      chosen = FAZAA_STORIES_CATALOG.stories.filter((s) =>
        explicitStoryIds.has(s.storyId)
      );
    } else if (personaIds.size > 0 || moduleTags.size > 0) {
      chosen = FAZAA_STORIES_CATALOG.stories.filter((s) => {
        const pMatch = personaIds.size === 0 || personaIds.has(s.personaId);
        const mMatch = moduleTags.size === 0 || moduleTags.has(s.moduleTag);
        return pMatch && mMatch;
      });
    }

    if (chosen.length === 0) {
      return NextResponse.json(
        { error: "Please select at least one User Story, Persona, or Module." },
        { status: 400 }
      );
    }

    const uniquePersonas = Array.from(new Set(chosen.map((s) => s.personaNameEn)));
    const uniqueModules = Array.from(new Set(chosen.map((s) => s.moduleTag)));
    const totalTestCases = chosen.reduce((sum, s) => sum + s.testCases.length, 0);
    const liveCount = chosen.filter((s) => s.origin === "live_discovery").length;

    const groupBy =
      body.groupBy === "persona" || body.groupBy === "module" || body.groupBy === "feature"
        ? body.groupBy
        : "persona";
    const includeScreenshots = body.includeScreenshots !== false;
    const includeTestCases = body.includeTestCases !== false;

    const defaultTitleEn =
      uniquePersonas.length === 1
        ? `Fazaa Flow Review — ${uniquePersonas[0]}`
        : `Fazaa Custom Scope Review (${chosen.length} Stories)`;
    const defaultTitleAr =
      uniquePersonas.length === 1
        ? `مراجعة مسار فزعة — ${chosen[0].personaNameAr}`
        : `اجتماع مراجعة نطاق فزعة (${chosen.length} قصة)`;

    const titleEn = body.titleEn?.trim() || defaultTitleEn;
    const titleAr = body.titleAr?.trim() || defaultTitleAr;

    const objectiveEn =
      body.objectiveEn?.trim() ||
      `Focused interactive walkthrough covering ${chosen.length} User Stories across ${uniquePersonas.length} persona(s) (${uniquePersonas.slice(0, 3).join(", ")}${uniquePersonas.length > 3 ? "…" : ""}) with live annotated screens, workflows, rules, and decision capture.`;
    const objectiveAr =
      body.objectiveAr?.trim() ||
      `استعراض تفاعلي مخصص يغطي ${chosen.length} قصة مستخدم عبر ${uniquePersonas.length} دور/أدوار مع لقطات شاشة مشروحة ومسارات عمل تفاعلية وتسجيل قرارات الاجتماع.`;

    const meeting = await createMeetingRecord(
      {
        title: { en: titleEn, ar: titleAr },
        subtitle: {
          en: `Dedicated Meeting Package · ${uniqueModules.join(", ")}`,
          ar: `حزمة اجتماع مخصصة · ${uniqueModules.join("، ")}`,
        },
        objective: { en: objectiveEn, ar: objectiveAr },
        description: { en: objectiveEn, ar: objectiveAr },
        overviewSummary: { en: objectiveEn, ar: objectiveAr },
        meetingDate: body.meetingDate || new Date().toISOString().slice(0, 10),
        // Generated packages are drafts until the presenter reviews and publishes them.
        status: body.status || "draft",
        overviewKpis: [
          {
            id: "kpi-stories",
            label: { en: "Scoped User Stories", ar: "قصص المستخدم المختارة" },
            value: String(chosen.length),
            sublabel: {
              en: liveCount > 0 ? `Includes ${liveCount} live site discoveries` : "From updated Fazaa workbook",
              ar: liveCount > 0 ? `تشمل ${liveCount} اكتشاف حي بالموقع` : "من ملف القصص المحدّث",
            },
            tone: "navy",
          },
          {
            id: "kpi-personas",
            label: { en: "Active Personas", ar: "الأدوار المشمولة" },
            value: String(uniquePersonas.length),
            sublabel: {
              en: uniquePersonas.slice(0, 2).join(" · "),
              ar: uniquePersonas.slice(0, 2).join(" · "),
            },
            tone: "blue",
          },
          {
            id: "kpi-tests",
            label: { en: "Linked Test Cases", ar: "حالات الاختبار المرتبطة" },
            value: String(totalTestCases),
            sublabel: { en: "Ready for QA & acceptance sign-off", ar: "جاهزة للتحقق واعتماد القبول" },
            tone: "emerald",
          },
          {
            id: "kpi-modules",
            label: { en: "Covered Modules", ar: "الوحدات المغطاة" },
            value: String(uniqueModules.length),
            sublabel: {
              en: uniqueModules.slice(0, 4).join(", "),
              ar: uniqueModules.slice(0, 4).join("، "),
            },
            tone: "gold",
          },
        ],
      },
      session
    );

    const agendaItems = buildGeneratedAgendaItems({
      meetingId: meeting.id,
      stories: chosen,
      groupBy,
      includeScreenshots,
      includeTestCases,
    });

    await replaceMeetingAgenda(meeting.id, agendaItems, session);

    const firstTopic = agendaItems[0];
    const firstReq = firstTopic?.requirementSnapshots?.[0];
    if (firstTopic && firstReq) {
      await updatePresentationSession(meeting.id, session, {
        activeTopicId: firstTopic.topicId || firstTopic.id,
        activeRequirementId: firstReq.id,
        activeStep: 0,
      });
    }

    const screenshotsCount = agendaItems.reduce(
      (sum, ag) =>
        sum +
        (ag.requirementSnapshots || []).reduce(
          (rSum, r) => rSum + (r.screenshots?.length || 0),
          0
        ),
      0
    );

    return NextResponse.json(
      {
        meeting,
        summary: {
          topicsCount: agendaItems.length,
          requirementsCount: chosen.length,
          personasCount: uniquePersonas.length,
          testCasesCount: totalTestCases,
          screenshotsCount,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/meetings/generate error:", err);
    return NextResponse.json(
      { error: "Failed to generate dedicated meeting package" },
      { status: 500 }
    );
  }
}
