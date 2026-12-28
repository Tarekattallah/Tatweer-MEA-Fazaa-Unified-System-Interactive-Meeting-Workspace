"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, ChevronDown, ExternalLink, GitBranch, Search, Users, Workflow } from "lucide-react";
import type { Lang } from "@/types/meeting";
import { pickText } from "@/lib/i18n";
import { PORTAL_FLOWS, PORTAL_FLOW_STATS, type PortalId, type PortalFlow } from "@/data/portalFlows";
import { safePortalRoute, safePortalUrl } from "@/lib/portalLinks";

const PORTALS: Array<{ id: "all" | PortalId; en: string; ar: string }> = [
  { id: "all", en: "All portals", ar: "كل المواقع" },
  { id: "WS", en: "WS · Website", ar: "WS · الموقع" },
  { id: "PP", en: "PP · Partners", ar: "PP · الشركاء" },
  { id: "FU", en: "FU · Unified", ar: "FU · الموظفون" },
  { id: "ELSA", en: "Elsa · Workflow", ar: "Elsa · الاعتمادات" },
];

const PORTAL_STYLE: Record<PortalId, string> = {
  WS: "bg-blue-50 text-blue-800 border-blue-200",
  PP: "bg-emerald-50 text-emerald-800 border-emerald-200",
  FU: "bg-amber-50 text-amber-900 border-amber-200",
  ELSA: "bg-indigo-50 text-indigo-800 border-indigo-200",
};

function FlowCard({ flow, lang }: { flow: PortalFlow; lang: Lang }) {
  const isAr = lang === "ar";
  const [open, setOpen] = useState(false);
  const entryUrl = safePortalUrl(flow.entry);
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <button type="button" onClick={() => setOpen((value) => !value)} className="w-full p-4 text-start hover:bg-slate-50">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${PORTAL_STYLE[flow.portal]}`}>{flow.portal}</span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800"><CheckCircle2 className="h-3 w-3" />{isAr ? "تمت مراجعته" : "Audited"}</span>
              <span className="text-[10px] font-semibold text-slate-500">{flow.stories.join(" · ")}</span>
            </div>
            <h3 className="text-sm font-extrabold text-[#0d1f3c]">{pickText(flow.title, lang)}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{pickText(flow.summary, lang)}</p>
          </div>
          <ChevronDown className={`mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
        </div>
      </button>
      {open && (
        <div className="border-t border-slate-100 bg-slate-50/70 p-4">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px]">
            {entryUrl && <><span className="font-bold text-slate-500">{isAr ? "نقطة البداية:" : "Entry:"}</span><a href={entryUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#1a56db] hover:underline"><ExternalLink className="h-3 w-3" />{entryUrl.replace(/^https?:\/\//, "")}</a></>}
            <span className="ms-auto inline-flex items-center gap-1 text-slate-500"><Users className="h-3 w-3" />{flow.roles.map((role) => pickText(role, lang)).join(isAr ? "، " : ", ")}</span>
          </div>
          <ol className="space-y-3">
            {flow.steps.map((step) => (
              <li key={step.id} className="relative grid grid-cols-[1.75rem_1fr] gap-2.5">
                <div className="relative flex h-7 w-7 items-center justify-center rounded-full bg-[#0d1f3c] text-[11px] font-extrabold text-white">{step.order}</div>
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${PORTAL_STYLE[step.portal]}`}>{step.portal}</span>
                    <span className="text-[11px] font-bold text-slate-700">{pickText(step.role, lang)}</span>
                    {safePortalRoute(step.route) && <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">{safePortalRoute(step.route)}</code>}
                  </div>
                  <p className="mt-2 text-xs font-semibold leading-relaxed text-[#0d1f3c]">{pickText(step.action, lang)}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600"><span className="font-bold text-emerald-700">{isAr ? "النتيجة: " : "Result: "}</span>{pickText(step.result, lang)}</p>
                  {step.handoff && <p className="mt-1 rounded-lg bg-indigo-50 px-2 py-1.5 text-[11px] font-semibold leading-relaxed text-indigo-900"><span className="font-extrabold">{isAr ? "التسليم: " : "Handoff: "}</span>{pickText(step.handoff, lang)}</p>}
                  {step.screenshotIds?.length ? <p className="mt-2 text-[10px] font-bold text-slate-500">{isAr ? "لقطات مرتبطة: " : "Linked screenshots: "}{step.screenshotIds.join(" · ")}</p> : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </article>
  );
}

export default function PortalFlowsSection({ lang }: { lang: Lang }) {
  const isAr = lang === "ar";
  const [portal, setPortal] = useState<"all" | PortalId>("all");
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return PORTAL_FLOWS.filter((flow) => {
      if (portal !== "all" && flow.portal !== portal) return false;
      if (!normalized) return true;
      const haystack = [flow.title.en, flow.title.ar, flow.summary.en, flow.summary.ar, flow.entry, ...flow.stories, ...flow.steps.flatMap((step) => [step.route, step.action.en, step.action.ar, step.role.en, step.role.ar])].join(" ").toLowerCase();
      return haystack.includes(normalized);
    });
  }, [portal, query]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-[#0d1f3c] via-[#132c52] to-[#1a56db] p-5 text-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300"><Workflow className="h-4 w-4" />{isAr ? "كتالوج المسارات المتقاطعة" : "Cross-Portal Flow Catalog"}</div>
            <h1 className="mt-1 text-xl font-extrabold">{isAr ? "كل مسار من البداية حتى النتيجة النهائية" : "Every flow from entry to final outcome"}</h1>
            <p className="mt-1 max-w-3xl text-xs leading-relaxed text-blue-100/90">{isAr ? "مرجع أدمن قابل لإعادة الاستخدام: يوضح الصفحات والأدوار والتسليمات، ويمنع إظهار بيانات داخلية لدور غير مصرح له." : "A reusable admin reference showing pages, roles and handoffs while keeping internal states hidden from unauthorized users."}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center text-[10px] font-bold">
            <div className="rounded-xl bg-white/10 px-3 py-2"><div className="text-lg font-extrabold">{PORTAL_FLOW_STATS.total}</div><div className="text-blue-100">{isAr ? "مسار" : "flows"}</div></div>
            <div className="rounded-xl bg-white/10 px-3 py-2"><div className="text-lg font-extrabold">{PORTAL_FLOW_STATS.steps}</div><div className="text-blue-100">{isAr ? "خطوة" : "steps"}</div></div>
            <div className="rounded-xl bg-white/10 px-3 py-2"><div className="text-lg font-extrabold">{PORTAL_FLOW_STATS.roles.length}</div><div className="text-blue-100">{isAr ? "أدوار" : "roles"}</div></div>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[15rem] flex-1"><Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={isAr ? "ابحث في المسارات أو الصفحات أو الأدوار" : "Search flows, routes or roles"} className="w-full rounded-xl border border-slate-200 bg-white py-2.5 ps-9 pe-3 text-xs outline-none focus:border-[#1a56db]" /></div>
        {PORTALS.map((item) => <button key={item.id} type="button" onClick={() => setPortal(item.id)} className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${portal === item.id ? "border-[#0d1f3c] bg-[#0d1f3c] text-white" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>{isAr ? item.ar : item.en}</button>)}
      </div>
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500"><GitBranch className="h-4 w-4 text-[#1a56db]" />{isAr ? `${filtered.length} مسارات مطابقة — افتح أي مسار لرؤية الصفحات والتسليم بين الأدوار` : `${filtered.length} matching flows — expand one to see pages and role handoffs`}</div>
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">{filtered.map((flow) => <FlowCard key={flow.id} flow={flow} lang={lang} />)}</div>
      {filtered.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm font-semibold text-slate-500">{isAr ? "لا توجد مسارات مطابقة." : "No matching flows."}</div>}
    </div>
  );
}
