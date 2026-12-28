"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Eye, EyeOff, ExternalLink, Maximize2, Monitor, Pin, X } from "lucide-react";
import type { Lang, LocalizedText, ScreenAttachment, ScreenCallout } from "@/types/meeting";
import { pickText } from "@/lib/i18n";
import { safePortalUrl } from "@/lib/portalLinks";
import NoteTrigger, { type NoteTargetContext } from "@/components/NoteTrigger";

interface ScreenGalleryProps {
  screenshots: ScreenAttachment[];
  lang: Lang;
  presentationMode?: boolean;
  meetingContext?: { moduleId?: string; topicId?: string; requirementId?: string; contextTrail: LocalizedText; contentVersion: number };
  noteCounts?: Record<string, number>;
  highlightedElementId?: string | null;
  onOpenNote?: (target: NoteTargetContext) => void;
  activeScreenId?: string;
  activeCalloutId?: string;
  onSelectScreen?: (screenId: string) => void;
  onSelectCallout?: (screenId: string, calloutId: string) => void;
  activeSpotlight?: { stepNumber: number; title: LocalizedText; note?: LocalizedText };
}

const PIN_TONE: Record<NonNullable<ScreenCallout["tone"]>, string> = {
  blue: "bg-[#1a56db] border-white text-white shadow-[#1a56db]/40",
  gold: "bg-amber-500 border-white text-white shadow-amber-500/40",
  emerald: "bg-emerald-600 border-white text-white shadow-emerald-600/40",
  rose: "bg-rose-600 border-white text-white shadow-rose-600/40",
};
const LEGEND_TONE: Record<NonNullable<ScreenCallout["tone"]>, string> = {
  blue: "border-[#1a56db]/25 bg-blue-50/70",
  gold: "border-amber-300 bg-amber-50/80",
  emerald: "border-emerald-300 bg-emerald-50/70",
  rose: "border-rose-300 bg-rose-50/80",
};

export default function ScreenGallery({
  screenshots, lang, meetingContext, noteCounts = {}, highlightedElementId, onOpenNote,
  activeScreenId, activeCalloutId, onSelectScreen, onSelectCallout, activeSpotlight,
}: ScreenGalleryProps) {
  const isAr = lang === "ar";
  const [showPins, setShowPins] = useState(true);
  const [internalScreenId, setInternalScreenId] = useState(screenshots[0]?.id || "");
  const [activePinByScreen, setActivePinByScreen] = useState<Record<string, string>>({});
  const [lightboxScreenId, setLightboxScreenId] = useState<string | null>(null);
  const legendRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const selectedScreen = useMemo(
    () => screenshots.find((screen) => screen.id === (activeScreenId || internalScreenId)) || screenshots[0],
    [activeScreenId, internalScreenId, screenshots]
  );
  const selectedScreenUrl = safePortalUrl(selectedScreen?.liveUrl);
  const lightboxScreen = screenshots.find((screen) => screen.id === lightboxScreenId) || null;
  const activeScreenIndex = Math.max(0, screenshots.findIndex((screen) => screen.id === (lightboxScreenId || selectedScreen?.id)));
  const activePinId = selectedScreen
    ? (activeCalloutId && selectedScreen.callouts?.some((pin) => pin.id === activeCalloutId)
      ? activeCalloutId : activePinByScreen[selectedScreen.id] || selectedScreen.callouts?.[0]?.id)
    : undefined;

  useEffect(() => {
    if (screenshots.length && !screenshots.some((screen) => screen.id === internalScreenId)) setInternalScreenId(screenshots[0].id);
  }, [internalScreenId, screenshots]);
  useEffect(() => {
    if (!selectedScreen || !activePinId) return;
    legendRefs.current[`${selectedScreen.id}-${activePinId}`]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [activePinId, selectedScreen]);
  useEffect(() => {
    if (!lightboxScreen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxScreenId(null);
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        const direction = event.key === "ArrowRight" ? 1 : -1;
        const idx = screenshots.findIndex((screen) => screen.id === lightboxScreen.id);
        const next = screenshots[(idx + direction + screenshots.length) % screenshots.length];
        if (next) setLightboxScreenId(next.id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxScreen, screenshots]);

  if (!screenshots || screenshots.length === 0) return null;
  const selectScreen = (screenId: string) => { setInternalScreenId(screenId); onSelectScreen?.(screenId); };
  const selectCallout = (screenId: string, calloutId: string) => {
    setInternalScreenId(screenId);
    setActivePinByScreen((prev) => ({ ...prev, [screenId]: calloutId }));
    onSelectScreen?.(screenId); onSelectCallout?.(screenId, calloutId);
  };
  const renderAnnotatedImage = (screen: ScreenAttachment, inLightbox = false) => {
    const callouts = screen.callouts || [];
    const currentPinId = screen.id === selectedScreen?.id ? activePinId : activePinByScreen[screen.id] || callouts[0]?.id;
    return (
      <div dir="ltr" className="relative w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950/5">
        <Image src={screen.imageUrl} alt={pickText(screen.title, lang)} width={1280} height={800} unoptimized className={`w-full h-auto block select-none ${inLightbox ? "max-h-[72vh] object-contain bg-slate-950" : ""}`} />
        {showPins && callouts.map((pin, idx) => {
          const isSelected = currentPinId === pin.id; const tone = pin.tone || "blue";
          const isHighlighted = highlightedElementId === `pin-${pin.id}`;
          return (
            <div key={pin.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${pin.x}%`, top: `${pin.y}%` }}>
              <button id={`el-pin-${pin.id}`} type="button" onClick={(event) => { event.stopPropagation(); selectCallout(screen.id, pin.id); }} title={`${idx + 1}. ${pickText(pin.title, lang)}`} className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-extrabold shadow-lg transition-transform ${PIN_TONE[tone]} ${isHighlighted ? "ring-4 ring-amber-300" : isSelected ? "scale-125 ring-4 ring-white/80 z-20" : "hover:scale-110 z-10"}`}>
                {idx + 1}
              </button>
              {!inLightbox && meetingContext && onOpenNote && isSelected && (
                <div className="absolute start-8 top-1/2 -translate-y-1/2 rounded-lg bg-white/95 shadow-md">
                  <NoteTrigger lang={lang} compact count={noteCounts[`pin-${pin.id}`] || 0} target={{ moduleId: meetingContext.moduleId, topicId: meetingContext.topicId, requirementId: meetingContext.requirementId, targetSection: "requirements", targetElementType: "diagram", targetElementId: `pin-${pin.id}`, targetElementTitle: pin.title, contextTrail: { en: `${meetingContext.contextTrail.en} → ${screen.title.en} → ${pin.title.en}`, ar: `${meetingContext.contextTrail.ar} ← ${screen.title.ar} ← ${pin.title.ar}` }, contentVersion: meetingContext.contentVersion }} onOpen={onOpenNote} />
                </div>
              )}
            </div>
          );
        })}
        {activeSpotlight && screen.id === selectedScreen?.id && (
          <div className="absolute start-3 top-3 max-w-[min(85%,24rem)] rounded-xl border border-amber-200 bg-slate-950/85 px-3 py-2 text-white shadow-lg backdrop-blur-sm">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">{isAr ? `الخطوة ${activeSpotlight.stepNumber}` : `Step ${activeSpotlight.stepNumber}`}</div>
            <div className="text-xs font-bold">{pickText(activeSpotlight.title, lang)}</div>
            {activeSpotlight.note && <div className="mt-0.5 text-[11px] text-slate-200">{pickText(activeSpotlight.note, lang)}</div>}
          </div>
        )}
        {!inLightbox && <button type="button" onClick={() => setLightboxScreenId(screen.id)} title={isAr ? "تكبير الشاشة بالشرح" : "Expand annotated screen"} className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 rounded-lg bg-[#0d1f3c]/90 px-3 py-1.5 text-xs font-semibold text-white shadow-md backdrop-blur hover:bg-[#1a56db]"><Maximize2 className="h-3.5 w-3.5" /><span>{isAr ? "تكبير الشاشة" : "Zoom"}</span></button>}
      </div>
    );
  };
  const renderLegend = (screen: ScreenAttachment, compact = false) => {
    const callouts = screen.callouts || []; if (!callouts.length) return null;
    return <div className={`grid grid-cols-1 gap-2 ${compact ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2"}`}>
      {callouts.map((pin, idx) => { const tone = pin.tone || "blue"; const isSelected = screen.id === selectedScreen?.id && activePinId === pin.id;
        return <button key={pin.id} ref={(node) => { legendRefs.current[`${screen.id}-${pin.id}`] = node; }} type="button" tabIndex={0} onClick={() => selectCallout(screen.id, pin.id)} className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-start transition-all ${isSelected ? `${LEGEND_TONE[tone]} ring-2 ring-[#1a56db]/30` : "border-slate-200 bg-slate-50/70 hover:bg-slate-100/70"}`}>
          <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-extrabold ${PIN_TONE[tone]}`}>{idx + 1}</span><div className="min-w-0 flex-1"><div className="text-xs font-bold text-[#0d1f3c]">{pickText(pin.title, lang)}</div><div className="mt-0.5 text-[11px] leading-relaxed text-slate-600">{pickText(pin.detail, lang)}</div></div>
        </button>; })}
    </div>;
  };

  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><Monitor className="h-4 w-4 text-[#1a56db]" /><h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0d1f3c]">{screenshots.some((screen) => screen.kind === "input" || screen.kind === "deck") ? (isAr ? `أدلة البرزنتشن وملفات الإدخال (${screenshots.length})` : `Presentation Evidence & Input Files (${screenshots.length})`) : (isAr ? `لقطات الشاشة الحية والشرح التوضيحي (${screenshots.length})` : `Live Portal Screenshots & Annotated Walkthrough (${screenshots.length})`)}</h4></div><button type="button" onClick={() => setShowPins((value) => !value)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#1a56db]/40 hover:text-[#1a56db]">{showPins ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}<span>{showPins ? (isAr ? "إخفاء نقاط الشرح" : "Hide Callout Pins") : (isAr ? "إظهار نقاط الشرح" : "Show Callout Pins")}</span></button></div>
    {screenshots.length > 1 && <div className="flex gap-2 overflow-x-auto pb-1" aria-label={isAr ? "الشاشات" : "Screens"}>{screenshots.map((screen, idx) => <button key={screen.id} type="button" onClick={() => selectScreen(screen.id)} className={`group min-w-[9rem] overflow-hidden rounded-xl border bg-white text-start ${selectedScreen?.id === screen.id ? "border-[#1a56db] ring-2 ring-blue-100" : "border-slate-200"}`}><Image src={screen.imageUrl} alt={pickText(screen.title, lang)} width={180} height={110} unoptimized className="h-16 w-full object-cover" /><span className="block truncate px-2 py-1 text-[10px] font-semibold text-slate-700">{idx + 1}. {pickText(screen.title, lang)}</span></button>)}</div>}
    {selectedScreen && <div id={`el-screen-${selectedScreen.id}`} data-note-type="diagram" className={`rounded-2xl border bg-white p-4 shadow-sm transition-all ${highlightedElementId === `screen-${selectedScreen.id}` ? "border-amber-400 ring-4 ring-amber-200/70" : "border-slate-200"}`}>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#0d1f3c] px-2.5 py-0.5 text-[11px] font-bold text-white">{selectedScreen.portal}</span>{selectedScreen.badge && <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">{pickText(selectedScreen.badge, lang)}</span>}{selectedScreenUrl && <a href={selectedScreenUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#1a56db] hover:bg-blue-100"><ExternalLink className="h-3 w-3" />{selectedScreenUrl.replace(/^https?:\/\//, "")}</a>}</div><h5 className="mt-1.5 text-sm font-bold text-[#0d1f3c]">{pickText(selectedScreen.title, lang)}</h5><p className="mt-0.5 text-xs leading-relaxed text-slate-600">{pickText(selectedScreen.caption, lang)}</p></div>{meetingContext && onOpenNote && <NoteTrigger lang={lang} compact count={noteCounts[`screen-${selectedScreen.id}`] || 0} target={{ moduleId: meetingContext.moduleId, topicId: meetingContext.topicId, requirementId: meetingContext.requirementId, targetSection: "requirements", targetElementType: "diagram", targetElementId: `screen-${selectedScreen.id}`, targetElementTitle: selectedScreen.title, contextTrail: { en: `${meetingContext.contextTrail.en} → Screen: ${selectedScreen.title.en}`, ar: `${meetingContext.contextTrail.ar} ← شاشة: ${selectedScreen.title.ar}` }, contentVersion: meetingContext.contentVersion }} onOpen={onOpenNote} />}</div>
      {renderAnnotatedImage(selectedScreen)}<div className="mt-3">{renderLegend(selectedScreen)}</div>
    </div>}
    {lightboxScreen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm" onClick={() => setLightboxScreenId(null)}><div className="max-h-[94vh] w-full max-w-6xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}><div className="mb-3 flex items-start justify-between gap-3"><div><div className="flex items-center gap-2"><Pin className="h-4 w-4 text-[#1a56db]" /><span className="text-xs font-bold text-[#1a56db]">{lightboxScreen.portal}</span></div><h3 className="mt-0.5 text-lg font-extrabold text-[#0d1f3c]">{pickText(lightboxScreen.title, lang)}</h3><p className="text-xs text-slate-600">{pickText(lightboxScreen.caption, lang)}</p></div><div className="flex items-center gap-1">{screenshots.length > 1 && <><button type="button" title={isAr ? "السابق" : "Previous"} onClick={() => setLightboxScreenId(screenshots[(activeScreenIndex - 1 + screenshots.length) % screenshots.length].id)} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-100"><ArrowLeft className="h-4 w-4" /></button><button type="button" title={isAr ? "التالي" : "Next"} onClick={() => setLightboxScreenId(screenshots[(activeScreenIndex + 1) % screenshots.length].id)} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-100"><ArrowRight className="h-4 w-4" /></button></>}{<button type="button" onClick={() => setLightboxScreenId(null)} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"><X className="h-5 w-5" /></button>}</div></div>{renderAnnotatedImage(lightboxScreen, true)}<div className="mt-4">{renderLegend(lightboxScreen, true)}</div></div></div>}
  </div>;
}
