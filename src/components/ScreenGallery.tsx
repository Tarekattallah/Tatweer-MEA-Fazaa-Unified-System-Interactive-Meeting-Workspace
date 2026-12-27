"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Eye,
  EyeOff,
  ExternalLink,
  Maximize2,
  Monitor,
  Pin,
  X,
} from "lucide-react";
import type { Lang, ScreenAttachment, ScreenCallout } from "@/types/meeting";
import { pickText } from "@/lib/i18n";
import NoteTrigger, { type NoteTargetContext } from "@/components/NoteTrigger";

interface ScreenGalleryProps {
  screenshots: ScreenAttachment[];
  lang: Lang;
  presentationMode?: boolean;
  meetingContext?: {
    moduleId?: string;
    topicId?: string;
    requirementId?: string;
    contextTrail: { en: string; ar: string };
    contentVersion: number;
  };
  noteCounts?: Record<string, number>;
  highlightedElementId?: string | null;
  onOpenNote?: (target: NoteTargetContext) => void;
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
  screenshots,
  lang,
  presentationMode = false,
  meetingContext,
  noteCounts = {},
  highlightedElementId,
  onOpenNote,
}: ScreenGalleryProps) {
  const isAr = lang === "ar";
  const [showPins, setShowPins] = useState(true);
  const [activePinByScreen, setActivePinByScreen] = useState<Record<string, string>>({});
  const [lightboxScreen, setLightboxScreen] = useState<ScreenAttachment | null>(null);

  if (!screenshots || screenshots.length === 0) return null;

  const renderAnnotatedImage = (screen: ScreenAttachment, inLightbox = false) => {
    const callouts = screen.callouts || [];
    const activePinId = activePinByScreen[screen.id] || callouts[0]?.id;

    return (
      <div className="relative w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950/5">
        <Image
          src={screen.imageUrl}
          alt={pickText(screen.title, lang)}
          width={1280}
          height={800}
          unoptimized
          className={`w-full h-auto block select-none ${inLightbox ? "max-h-[72vh] object-contain bg-slate-950" : ""}`}
        />

        {showPins &&
          callouts.map((pin, idx) => {
            const isSelected = activePinId === pin.id;
            const tone = pin.tone || "blue";
            return (
              <button
                key={pin.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActivePinByScreen((prev) => ({ ...prev, [screen.id]: pin.id }));
                }}
                style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                title={`${idx + 1}. ${pickText(pin.title, lang)}`}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-extrabold shadow-lg transition-transform ${
                  PIN_TONE[tone]
                } ${isSelected ? "scale-125 ring-4 ring-white/80 z-20" : "hover:scale-110 z-10"}`}
              >
                {idx + 1}
              </button>
            );
          })}

        {!inLightbox && (
          <button
            type="button"
            onClick={() => setLightboxScreen(screen)}
            title={isAr ? "تكبير الشاشة بالشرح" : "Expand annotated screen"}
            className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 rounded-lg bg-[#0d1f3c]/90 px-3 py-1.5 text-xs font-semibold text-white shadow-md backdrop-blur hover:bg-[#1a56db]"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>{isAr ? "تكبير الشاشة" : "Zoom"}</span>
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Monitor className="h-4 w-4 text-[#1a56db]" />
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0d1f3c]">
            {isAr
              ? `لقطات الشاشة الحية والشرح التوضيحي (${screenshots.length})`
              : `Live Portal Screenshots & Annotated Walkthrough (${screenshots.length})`}
          </h4>
        </div>
        <button
          type="button"
          onClick={() => setShowPins((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#1a56db]/40 hover:text-[#1a56db]"
        >
          {showPins ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          <span>
            {showPins
              ? isAr
                ? "إخفاء نقاط الشرح"
                : "Hide Callout Pins"
              : isAr
              ? "إظهار نقاط الشرح"
              : "Show Callout Pins"}
          </span>
        </button>
      </div>

      <div className={`grid gap-4 ${screenshots.length > 1 && !presentationMode ? "grid-cols-1" : "grid-cols-1"}`}>
        {screenshots.map((screen) => {
          const callouts = screen.callouts || [];
          const activePinId = activePinByScreen[screen.id] || callouts[0]?.id;
          const elKey = `screen-${screen.id}`;
          const isHighlighted = highlightedElementId === elKey;

          return (
            <div
              key={screen.id}
              id={`el-${elKey}`}
              data-note-type="diagram"
              data-note-title-en={screen.title.en}
              data-note-title-ar={screen.title.ar}
              className={`rounded-2xl border bg-white p-4 shadow-sm transition-all ${
                isHighlighted
                  ? "border-amber-400 ring-4 ring-amber-200/70"
                  : "border-slate-200"
              }`}
            >
              {/* Screen Card Header */}
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#0d1f3c] px-2.5 py-0.5 text-[11px] font-bold text-white">
                      {screen.portal}
                    </span>
                    {screen.badge && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                        {pickText(screen.badge, lang)}
                      </span>
                    )}
                    {screen.liveUrl && (
                      <a
                        href={screen.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#1a56db] hover:bg-blue-100"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>{screen.liveUrl.replace(/^https?:\/\//, "")}</span>
                      </a>
                    )}
                  </div>
                  <h5 className="mt-1.5 text-sm font-bold text-[#0d1f3c]">
                    {pickText(screen.title, lang)}
                  </h5>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    {pickText(screen.caption, lang)}
                  </p>
                </div>

                {meetingContext && onOpenNote && (
                  <NoteTrigger
                    lang={lang}
                    compact
                    count={noteCounts[elKey] || 0}
                    target={{
                      moduleId: meetingContext.moduleId,
                      topicId: meetingContext.topicId,
                      requirementId: meetingContext.requirementId,
                      targetSection: "requirements",
                      targetElementType: "diagram",
                      targetElementId: elKey,
                      targetElementTitle: screen.title,
                      contextTrail: {
                        en: `${meetingContext.contextTrail.en} → Screen: ${screen.title.en}`,
                        ar: `${meetingContext.contextTrail.ar} ← شاشة: ${screen.title.ar}`,
                      },
                      contentVersion: meetingContext.contentVersion,
                    }}
                    onOpen={onOpenNote}
                  />
                )}
              </div>

              {/* Screenshot with numbered callout pins */}
              {renderAnnotatedImage(screen, false)}

              {/* Explanatory Callouts Legend */}
              {callouts.length > 0 && (
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {callouts.map((pin, idx) => {
                    const isSelected = activePinId === pin.id;
                    const tone = pin.tone || "blue";
                    return (
                      <button
                        key={pin.id}
                        type="button"
                        onClick={() =>
                          setActivePinByScreen((prev) => ({
                            ...prev,
                            [screen.id]: pin.id,
                          }))
                        }
                        className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-start transition-all ${
                          isSelected
                            ? `${LEGEND_TONE[tone]} ring-2 ring-[#1a56db]/30`
                            : "border-slate-200 bg-slate-50/70 hover:bg-slate-100/70"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-extrabold ${PIN_TONE[tone]}`}
                        >
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-[#0d1f3c]">
                            {pickText(pin.title, lang)}
                          </div>
                          <div className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
                            {pickText(pin.detail, lang)}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxScreen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxScreen(null)}
        >
          <div
            className="max-h-[94vh] w-full max-w-6xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Pin className="h-4 w-4 text-[#1a56db]" />
                  <span className="text-xs font-bold text-[#1a56db]">
                    {lightboxScreen.portal}
                  </span>
                </div>
                <h3 className="mt-0.5 text-lg font-extrabold text-[#0d1f3c]">
                  {pickText(lightboxScreen.title, lang)}
                </h3>
                <p className="text-xs text-slate-600">
                  {pickText(lightboxScreen.caption, lang)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxScreen(null)}
                className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {renderAnnotatedImage(lightboxScreen, true)}

            {(lightboxScreen.callouts || []).length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {(lightboxScreen.callouts || []).map((pin, idx) => {
                  const tone = pin.tone || "blue";
                  const isSelected =
                    (activePinByScreen[lightboxScreen.id] ||
                      lightboxScreen.callouts?.[0]?.id) === pin.id;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() =>
                        setActivePinByScreen((prev) => ({
                          ...prev,
                          [lightboxScreen.id]: pin.id,
                        }))
                      }
                      className={`flex items-start gap-2 rounded-xl border p-2.5 text-start ${
                        isSelected
                          ? `${LEGEND_TONE[tone]} ring-2 ring-[#1a56db]/30`
                          : "border-slate-200 bg-slate-50"
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-extrabold ${PIN_TONE[tone]}`}
                      >
                        {idx + 1}
                      </span>
                      <div>
                        <div className="text-xs font-bold text-[#0d1f3c]">
                          {pickText(pin.title, lang)}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-600">
                          {pickText(pin.detail, lang)}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
