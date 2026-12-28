"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  CalendarClock,
  Cpu,
  Eye,
  EyeOff,
  Globe,
  History,
  Lock,
  MessageSquarePlus,
  RefreshCw,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import type { Lang, PublicUser } from "@/types/meeting";
import TatweerLogo3DTilt from "@/components/TatweerLogo3DTilt";

interface AuthGateProps {
  lang: Lang;
  onToggleLang: () => void;
  onAuthenticated: (user: PublicUser, joinedMeetingId?: string) => void;
  inviteToken?: string;
  inviteTitle?: string;
}

export default function AuthGate({
  lang,
  onToggleLang,
  onAuthenticated,
  inviteToken,
  inviteTitle,
}: AuthGateProps) {
  const [mode, setMode] = useState<"participant" | "admin">("participant");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nowLabel, setNowLabel] = useState("");

  const isAr = lang === "ar";

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setNowLabel(
        now.toLocaleString(isAr ? "ar-EG" : "en-GB", {
          weekday: "short",
          year: "numeric",
          month: "short",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    updateClock();
    const id = setInterval(updateClock, 15000);
    return () => clearInterval(id);
  }, [isAr]);

  const handleParticipantEnter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setError(isAr ? "من فضلك اكتب اسمك (حرفين على الأقل)" : "Please enter your name (at least 2 characters)");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/guest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: fullName.trim(), inviteToken }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || (isAr ? "تعذّر الدخول للاجتماع" : "Unable to join meeting"));
        return;
      }
      onAuthenticated(data.user, data.joinedMeetingId);
    } catch {
      setError(isAr ? "تعذّر الاتصال بالخادم" : "Unable to reach server");
    } finally {
      setBusy(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data.error ||
            (isAr ? "البريد الإلكتروني أو كلمة المرور غير صحيحة" : "Invalid email or password")
        );
        return;
      }

      let joinedMeetingId: string | undefined;
      if (inviteToken) {
        const joinRes = await fetch(`/api/invite/${inviteToken}`, { method: "POST" });
        if (joinRes.ok) {
          const joinData = await joinRes.json();
          joinedMeetingId = joinData.meetingId;
        }
      }

      onAuthenticated(data.user, joinedMeetingId);
    } catch {
      setError(isAr ? "تعذّر الاتصال بالخادم" : "Unable to reach server");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      className="relative min-h-screen overflow-hidden bg-[#040d21] text-white flex flex-col justify-between p-4 sm:p-6 lg:p-8"
    >
      {/* Full-Bleed Smart City & Blueprint Background Image */}
      <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 z-0">
        <Image
          src="/images/tatweer-smart-city-bg.webp"
          alt=""
          fill
          priority
          unoptimized
          className="object-cover object-center scale-[1.01]"
        />
        {/* Balanced Color-Matched Scrim: deep navy over left hero/blueprint, letting golden skyline shine through */}
        <div
          className="absolute inset-0"
          style={{
            background: isAr
              ? "linear-gradient(270deg, rgba(4, 13, 33, 0.86) 0%, rgba(6, 20, 48, 0.62) 48%, rgba(4, 13, 33, 0.68) 100%)"
              : "linear-gradient(90deg, rgba(4, 13, 33, 0.86) 0%, rgba(6, 20, 48, 0.62) 48%, rgba(4, 13, 33, 0.68) 100%)",
          }}
        />
        {/* Vertical top/bottom vignette for crisp navbar & footer contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#040d21]/80 via-transparent to-[#040d21]/85" />
      </div>

      {/* Top Navigation Bar */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-2 sm:px-6 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#06132b]/75 border border-white/20 backdrop-blur-md text-xs tracking-[0.16em] uppercase shadow-lg">
          <span className="font-extrabold text-white">TATWEER</span>
          <span className="h-3.5 w-px bg-[#E5B94B]/60" />
          <span className="font-semibold text-amber-200/90">FAZAA</span>
        </div>

        <button
          type="button"
          onClick={onToggleLang}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#06132b]/75 hover:bg-[#0c2147]/90 border border-white/20 backdrop-blur-md text-xs font-semibold text-white shadow-lg transition"
        >
          <Globe className="w-3.5 h-3.5 text-sky-300" />
          {isAr ? "English" : "العربية"}
        </button>
      </div>

      {/* Main Responsive Two-Zone Layout */}
      <div className="relative z-10 max-w-[1440px] mx-auto w-full my-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center px-2 sm:px-6">
        {/* Left Zone: Interactive 3D Tatweer Emblem + Brand Positioning */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center text-center">
          <TatweerLogo3DTilt />

          <div className="mt-6 flex flex-col items-center">
            <span className="inline-flex items-center px-4 py-1 rounded-full bg-[#06142e]/80 backdrop-blur-md border border-[#E5B94B]/55 text-[#f6d687] text-[11px] font-bold tracking-[0.16em] uppercase shadow-md">
              {isAr ? "نظام فزعة الموحّد" : "FAZAA UNIFIED SYSTEM"}
            </span>

            <h2 className="mt-3.5 text-2xl sm:text-[28px] font-extrabold tracking-tight text-white leading-tight drop-shadow-[0_2px_16px_rgba(4,12,31,0.92)]">
              {isAr
                ? "الهندسة والذكاء الاصطناعي تصنع مدناً أذكى."
                : "Engineering & AI Shape Smarter Cities."}
            </h2>

            <p className="mt-2.5 text-xs sm:text-sm text-slate-100/90 leading-relaxed max-w-md drop-shadow-[0_1px_10px_rgba(4,12,31,0.9)]">
              {isAr
                ? "نجمع بين التميز الهندسي والابتكار المدعوم بالذكاء الاصطناعي. ادخل إلى مساحة الاجتماع التفاعلية، وسجّل ملاحظاتك السياقية، وتابع القرارات والمسارات لحظياً."
                : "Combining engineering excellence with AI-driven innovation. Access your collaborative meeting workspace, record contextual notes, and engage with real-time infrastructure insights."}
            </p>

            {/* Feature Capability Pills */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#06142e]/78 border border-sky-300/25 text-[11px] font-semibold text-slate-100 backdrop-blur-md shadow-md">
                <Lock className="w-3.5 h-3.5 text-sky-400" />
                {isAr ? "بوابة آمنة" : "Secure Portal"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#06142e]/78 border border-sky-300/25 text-[11px] font-semibold text-slate-100 backdrop-blur-md shadow-md">
                <RefreshCw className="w-3.5 h-3.5 text-sky-400" />
                {isAr ? "مزامنة لحظية" : "Real-Time Sync"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#06142e]/78 border border-[#E5B94B]/35 text-[11px] font-semibold text-amber-100 backdrop-blur-md shadow-md">
                <Cpu className="w-3.5 h-3.5 text-[#E5B94B]" />
                {isAr ? "ذكاء اصطناعي مؤسسي" : "Enterprise AI"}
              </span>
            </div>
          </div>
        </div>

        {/* Right Zone: Two Existing Cards Side-by-Side */}
        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          {/* Main Entry Card */}
          <div className="md:col-span-7 bg-white/95 backdrop-blur-xl border border-white/70 text-slate-900 rounded-2xl shadow-[0_24px_65px_rgba(3,10,28,0.65)] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            {inviteTitle && (
              <div className="mb-5 p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900">
                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                  {isAr ? "دعوة للانضمام إلى اجتماع" : "Meeting Invitation"}
                </div>
                <div className="text-sm font-bold mt-0.5">{inviteTitle}</div>
              </div>
            )}

            {/* Mode Switcher: Participant (Name Only) vs Admin (Email & Password) */}
            <div className="flex items-center gap-2 mb-6 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setMode("participant");
                  setError(null);
                }}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition ${
                  mode === "participant"
                    ? "bg-[#061838] text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <UserCheck className="w-4 h-4" />
                {isAr ? "دخول مشارك (بالاسم فقط)" : "Participant Entry (Name Only)"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("admin");
                  setError(null);
                }}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition ${
                  mode === "admin"
                    ? "bg-[#061838] text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Lock className="w-4 h-4" />
                {isAr ? "دخول الإدارة / المضيف" : "Admin Sign-In"}
              </button>
            </div>

            {mode === "participant" ? (
              <>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#061838]">
                  {isAr
                    ? "مرحباً بك في اجتماع نظام فزعة"
                    : "Join Fazaa Interactive Meeting"}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
                  {isAr
                    ? "اكتب اسمك فقط للدخول ومشاهدة الأجندة وإضافة ملاحظاتك. يقوم النظام تلقائياً بتسجيل اليوم والساعة وإصدار نسخة جديدة (v1, v2...) مع كل زيارة."
                    : "Enter your name to view the meeting agenda and add contextual notes. The system automatically stamps the date, time, and visit version (v1, v2...) on every note."}
                </p>

                {/* Live Captured Day & Time Pill */}
                {nowLabel && (
                  <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-[#0A2558] text-xs font-semibold">
                    <CalendarClock className="w-4 h-4 text-[#0052CC]" />
                    <span>
                      {isAr ? "وقت الدخول الذي سيتم تسجيله:" : "Session Date & Time:"}{" "}
                      <strong>{nowLabel}</strong>
                    </span>
                  </div>
                )}

                <form onSubmit={handleParticipantEnter} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {isAr ? "الاسم الكامل" : "Your Full Name"}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      autoFocus
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={
                        isAr ? "مثال: أحمد المنصوري" : "e.g. Ahmed Al-Mansoori"
                      }
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                    />
                  </div>

                  {error && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#0052CC] hover:bg-[#061838] text-white font-bold text-sm shadow-md transition disabled:opacity-60"
                  >
                    {busy
                      ? isAr
                        ? "جاري الدخول وتسجيل الجلسة..."
                        : "Starting Visit Session..."
                      : isAr
                      ? "دخول الاجتماع وإضافة الملاحظات"
                      : "Enter Meeting Workspace"}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </>
            ) : (
              <>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#061838]">
                  {isAr ? "تسجيل دخول الإدارة والمضيف" : "Administrator Sign-In"}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
                  {isAr
                    ? "هذا الدخول مخصص لمسؤول النظام فقط لتعديل المحتوى والأجندة وإدارة العرض وتسجيل القرارات الرسمية."
                    : "Restricted to the workspace administrator for editing content, building agendas, controlling presentations, and recording official decisions."}
                </p>

                <form onSubmit={handleAdminLogin} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {isAr ? "البريد الإلكتروني للإدارة" : "Admin Email"}
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="altarek@tatweer.com"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {isAr ? "كلمة المرور" : "Password"}
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-4 pe-11 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        className="absolute inset-y-0 end-2.5 flex items-center text-slate-400 hover:text-slate-700"
                        aria-label={showPassword ? (isAr ? "إخفاء كلمة المرور" : "Hide password") : (isAr ? "إظهار كلمة المرور" : "Show password")}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#061838] hover:bg-[#0F3E8C] text-white font-bold text-sm shadow-md transition disabled:opacity-60"
                  >
                    {busy
                      ? isAr
                        ? "جاري التحقق..."
                        : "Signing In..."
                      : isAr
                      ? "دخول بصلاحيات الإدارة الكاملة"
                      : "Sign In as Administrator"}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {isAr
                ? "التعديل وإدارة الاجتماع مقصوران على حساب الإدارة، والمشاركون يتصفحون الأجندة ويضيفون ملاحظاتهم بإصدارات مؤرّخة."
                : "Editing & meeting controls are restricted to Admin; participants browse the scoped agenda and record versioned notes."}
            </span>
          </div>
        </div>

          {/* Right Info Panel explaining Visit Versioning — High-Contrast Frosted Midnight Glass */}
          <div className="md:col-span-5 bg-[#061229]/82 backdrop-blur-xl border border-amber-200/20 rounded-2xl p-5 sm:p-6 flex flex-col justify-between shadow-[0_24px_65px_rgba(3,10,28,0.68)]">
          <div className="space-y-5">
            <div>
              <span className="inline-block text-[10px] font-extrabold tracking-[0.18em] uppercase px-2.5 py-1 rounded-full bg-[#E5B94B]/20 border border-[#E5B94B]/50 text-[#f6d687]">
                {isAr ? "نظام الإصدارات التلقائي للملاحظات" : "VERSIONED PARTICIPANT FEEDBACK"}
              </span>
              <h2 className="text-lg sm:text-xl font-bold mt-3 text-white">
                {isAr
                  ? "كيف يعمل تسجيل الزيارات والملاحظات؟"
                  : "How Visit Versioning Works"}
              </h2>
            </div>

            <div className="space-y-3.5 text-xs sm:text-sm text-blue-50/90">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-[#0a1b3a]/75 border border-sky-200/15">
                <CalendarClock className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white">
                    {isAr ? "توثيق تلقائي لليوم والساعة" : "Automatic Day & Time Stamp"}
                  </div>
                  <p className="text-xs text-slate-200/85 mt-0.5">
                    {isAr
                      ? "بمجرد كتابة اسمك، يسجل النظام التاريخ والوقت الدقيق ويربطه بكل ملاحظة أو سؤال تضيفه."
                      : "Entering your name automatically captures the exact date and hour and attaches it to every note you post."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-[#0a1b3a]/75 border border-amber-200/15">
                <History className="w-5 h-5 text-[#f0c563] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white">
                    {isAr ? "تعدد الإصدارات عند العودة (v1, v2, v3)" : "Multi-Version Return Visits (v1, v2, v3)"}
                  </div>
                  <p className="text-xs text-slate-200/85 mt-0.5">
                    {isAr
                      ? "إذا دخلت مرة أخرى لاحقاً بنفس الاسم لإضافة تعليقات جديدة، ينشئ النظام إصداراً جديداً (v2, v3...) مع الاحتفاظ بجميع ملاحظاتك السابقة."
                      : "Returning later with the same name creates a new Visit Version (v2, v3...) while preserving all earlier notes and edit history."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-[#0a1b3a]/75 border border-emerald-200/15">
                <MessageSquarePlus className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white">
                    {isAr ? "ملاحظات سياقية على كل عنصر" : "Contextual Notes Everywhere"}
                  </div>
                  <p className="text-xs text-slate-200/85 mt-0.5">
                    {isAr
                      ? "أضف ملاحظاتك مباشرة على أي متطلب أو خطوة مسار عمل أو سؤال قرار بدون مقاطعة العرض."
                      : "Attach notes directly to any requirement, workflow step, or decision question without interrupting the presentation."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/15 text-[11px] text-slate-200/80">
            Tatweer MEA · Fazaa Unified System — Interactive Meeting Workspace
          </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-[1440px] w-full mx-auto text-center text-[11px] text-slate-200/80 drop-shadow-[0_1px_6px_rgba(4,12,31,0.95)]">
        © 2026 Tatweer AI &amp; Digital Transformation · Smart Infrastructure &amp; Digital Solutions
      </div>
    </div>
  );
}
