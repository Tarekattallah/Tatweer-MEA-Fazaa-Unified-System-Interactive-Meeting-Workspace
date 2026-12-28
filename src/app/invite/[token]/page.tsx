"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Calendar, CheckCircle2, Loader2, ShieldAlert, UserCheck } from "lucide-react";
import AuthGate from "@/components/AuthGate";
import { MEETING_STATUS_META, pickText } from "@/lib/i18n";
import type { Lang, LocalizedText, MeetingStatus, PublicUser } from "@/types/meeting";

interface InviteInfo {
  meetingId: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  meetingDate: string;
  facilitator: string;
  status: MeetingStatus;
  clientName: LocalizedText;
}

const INVITE_TEXT = {
  en: {
    validating: "Validating meeting invitation...",
    invalidTitle: "Invalid Invitation Link",
    invalidBody: "This meeting link could not be found.",
    invalidError: "This meeting invitation link is invalid or no longer active.",
    networkError: "Could not validate invitation link.",
    workspace: "Go to Workspace",
    date: "Date:",
    signedIn: "Signed in as:",
    scope: "Joining this link grants access exclusively to the authorized agenda of this meeting.",
    joining: "Joining Meeting...",
    join: "Join Meeting Workspace",
  },
  ar: {
    validating: "جارٍ التحقق من دعوة الاجتماع...",
    invalidTitle: "رابط الدعوة غير صالح",
    invalidBody: "لم يتم العثور على رابط الاجتماع.",
    invalidError: "رابط دعوة الاجتماع غير صالح أو لم يعد نشطاً.",
    networkError: "تعذّر التحقق من رابط الدعوة.",
    workspace: "الذهاب إلى مساحة العمل",
    date: "التاريخ:",
    signedIn: "تم تسجيل الدخول باسم:",
    scope: "هذا الرابط يمنحك الوصول فقط إلى الأجندة المصرح بها لهذا الاجتماع.",
    joining: "جارٍ الانضمام للاجتماع...",
    join: "الانضمام إلى مساحة الاجتماع",
  },
} as const;

export default function InvitePage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const token = params?.token || "";

  const [lang, setLang] = useState<Lang>("en");
  const [invite, setInvite] = useState<InviteInfo | null>(null);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const text = INVITE_TEXT[lang];

  useEffect(() => {
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [invRes, meRes] = await Promise.all([
          fetch(`/api/invite/${encodeURIComponent(token)}`),
          fetch("/api/auth/me"),
        ]);
        if (!active) return;
        if (!invRes.ok) {
          setError(INVITE_TEXT[lang].invalidError);
        } else {
          const invData = await invRes.json();
          setInvite(invData.invite);
        }
        if (meRes.ok) {
          const meData = await meRes.json();
          setUser(meData.user || null);
        }
      } catch {
        if (active) setError(INVITE_TEXT[lang].networkError);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [token, lang]);

  const handleJoinNow = async () => {
    if (!invite) return;
    setJoining(true);
    try {
      const res = await fetch(`/api/invite/${encodeURIComponent(token)}`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || (lang === "ar" ? "تعذّر الانضمام إلى الاجتماع" : "Unable to join meeting"));
        setJoining(false);
        return;
      }
      router.push(`/?meeting=${encodeURIComponent(data.meetingId)}`);
    } catch {
      setError(lang === "ar" ? "حدث خطأ في الشبكة أثناء الانضمام إلى الاجتماع." : "Network error while joining meeting.");
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#071936] text-white flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-[#00A8E8]" />
          <span>{text.validating}</span>
        </div>
      </div>
    );
  }

  if (error || !invite) {
    return (
      <div className="min-h-screen bg-[#071936] text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white text-slate-900 rounded-2xl p-6 text-center shadow-2xl">
          <ShieldAlert className="w-10 h-10 text-rose-600 mx-auto mb-3" />
          <h1 className="text-lg font-bold text-[#0A2558]">{text.invalidTitle}</h1>
          <p className="text-sm text-slate-600 mt-1.5">
            {error || text.invalidBody}
          </p>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="mt-5 px-4 py-2 rounded-xl bg-[#0A2558] text-white text-sm font-semibold hover:bg-[#0F3E8C]"
          >
            {text.workspace}
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthGate
        lang={lang}
        onToggleLang={() => setLang((l) => (l === "en" ? "ar" : "en"))}
        inviteToken={token}
        inviteTitle={pickText(invite.title, lang)}
        onAuthenticated={(_u, joinedMeetingId) => {
          router.push(`/?meeting=${encodeURIComponent(joinedMeetingId || invite.meetingId)}`);
        }}
      />
    );
  }

  const statusMeta = MEETING_STATUS_META[invite.status];

  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      className="min-h-screen bg-[#071936] text-white flex items-center justify-center p-4"
    >
      <div className="max-w-lg w-full bg-white text-slate-900 rounded-2xl p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className="text-xs font-extrabold tracking-[0.2em] text-[#0A2558]">
            TATWEER · FAZAA
          </span>
          <span
            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${statusMeta.badgeClass}`}
          >
            {statusMeta[lang]}
          </span>
        </div>

        <h1 className="text-xl sm:text-2xl font-bold text-[#0A2558]">
          {pickText(invite.title, lang)}
        </h1>
        <p className="text-sm text-slate-600 mt-1">{pickText(invite.subtitle, lang)}</p>

        <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-700">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#1B6CD6]" />
            <span>
              <strong>{text.date}</strong> {invite.meetingDate}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-emerald-600" />
            <span>
              <strong>{text.signedIn}</strong> {user.fullName} ({user.email})
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-500 mt-4">
          {text.scope}
        </p>

        <button
          type="button"
          disabled={joining}
          onClick={handleJoinNow}
          className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#0A2558] hover:bg-[#0F3E8C] text-white font-semibold text-sm shadow-md transition disabled:opacity-60"
        >
          {joining ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <CheckCircle2 className="w-4 h-4" />
          )}
          {joining ? text.joining : text.join}
        </button>
      </div>
    </div>
  );
}
