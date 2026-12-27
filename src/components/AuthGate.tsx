"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Globe,
  KeyRound,
  LogIn,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";
import type { Lang, PublicUser } from "@/types/meeting";
import { ROLE_META } from "@/lib/i18n";

interface AuthGateProps {
  lang: Lang;
  onToggleLang: () => void;
  onAuthenticated: (user: PublicUser, joinedMeetingId?: string) => void;
  inviteToken?: string;
  inviteTitle?: string;
}

const DEMO_ACCOUNTS = [
  {
    email: "admin@tatweer.example",
    labelEn: "Administrator",
    labelAr: "مدير النظام",
    descEn: "Master Library + All Meetings + User Roles",
    descAr: "المكتبة المركزية + كل الاجتماعات + إدارة المستخدمين",
    role: "admin" as const,
  },
  {
    email: "host@tatweer.example",
    labelEn: "Presenter / Host",
    labelAr: "المُقدِّم / المضيف",
    descEn: "Agenda Builder + Live Presentation + Decisions",
    descAr: "تصميم الأجندة + التحكم بالعرض + تسجيل القرارات",
    role: "presenter" as const,
  },
  {
    email: "ahmed@fazaa.example",
    labelEn: "Participant (Ahmed)",
    labelAr: "مشارك (أحمد)",
    descEn: "Scoped Agenda + Follow Presenter + Personal/Shared Notes",
    descAr: "أجندة الاجتماع فقط + متابعة العرض + ملاحظات سياقية",
    role: "participant" as const,
  },
  {
    email: "sara@fazaa.example",
    labelEn: "Participant (Sara)",
    labelAr: "مشاركة (سارة)",
    descEn: "Independent Navigation + Contextual Notes",
    descAr: "تصفّح مستقل + ملاحظات سياقية خاصة ومشتركة",
    role: "participant" as const,
  },
];

export default function AuthGate({
  lang,
  onToggleLang,
  onAuthenticated,
  inviteToken,
  inviteTitle,
}: AuthGateProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("host@tatweer.example");
  const [password, setPassword] = useState("Fazaa@2026!");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAr = lang === "ar";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { fullName, email, password, inviteToken };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || (isAr ? "فشل تسجيل الدخول" : "Authentication failed"));
        return;
      }

      let joinedMeetingId: string | undefined = data.joinedMeetingId;
      if (mode === "login" && inviteToken) {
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

  const quickLogin = async (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword("Fazaa@2026!");
    setMode("login");
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: "Fazaa@2026!" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign-in failed");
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
      className="min-h-screen bg-[#071936] text-white flex flex-col justify-between p-4 sm:p-8"
      style={{
        backgroundImage:
          "radial-gradient(circle at 12% 18%, rgba(27, 108, 214, 0.34), transparent 46%), radial-gradient(circle at 86% 82%, rgba(229, 185, 75, 0.16), transparent 45%)",
      }}
    >
      {/* Top Bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1B6CD6] to-[#00A8E8] flex items-center justify-center font-extrabold text-lg shadow-lg shadow-blue-900/40">
            T
          </div>
          <div>
            <div className="text-xs font-extrabold tracking-[0.22em] text-[#E5B94B]">
              TATWEER
            </div>
            <div className="text-xs text-blue-200/80">
              {isAr ? "مساحة اجتماعات نظام فزعة الموحّد" : "FAZAA UNIFIED SYSTEM · MEETING WORKSPACE"}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleLang}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold transition"
        >
          <Globe className="w-3.5 h-3.5" />
          {isAr ? "English" : "العربية"}
        </button>
      </div>

      {/* Main Card */}
      <div className="max-w-5xl w-full mx-auto my-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Form */}
        <div className="lg:col-span-6 bg-white text-slate-900 rounded-2xl shadow-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            {inviteTitle && (
              <div className="mb-5 p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900">
                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                  {isAr ? "دعوة للانضمام إلى اجتماع" : "Meeting Invitation"}
                </div>
                <div className="text-sm font-bold mt-0.5">{inviteTitle}</div>
              </div>
            )}

            <div className="flex items-center gap-2 mb-5 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition ${
                  mode === "login"
                    ? "bg-[#0A2558] text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <LogIn className="w-4 h-4" />
                {isAr ? "تسجيل الدخول" : "Sign In"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setEmail("");
                  setPassword("");
                  setError(null);
                }}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition ${
                  mode === "register"
                    ? "bg-[#0A2558] text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <UserPlus className="w-4 h-4" />
                {isAr ? "حساب مشارك جديد" : "Join as Participant"}
              </button>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-[#0A2558]">
              {mode === "login"
                ? isAr
                  ? "الدخول إلى مساحة الاجتماع التفاعلية"
                  : "Sign in to Fazaa Meeting Workspace"
                : isAr
                ? "إنشاء حساب مشارك"
                : "Create a Participant Account"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
              {isAr
                ? "ترتبط جميع الملاحظات والقرارات بهويتك الموثّقة وبصلاحيات دورك داخل الاجتماع."
                : "All contextual notes, visibility controls, and decisions are bound to your authenticated identity."}
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === "register" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isAr ? "الاسم الكامل" : "Full Name"}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={isAr ? "مثال: أحمد المنصوري" : "e.g. Ahmed Al-Mansoori"}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B6CD6]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isAr ? "البريد الإلكتروني" : "Email Address"}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B6CD6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isAr ? "كلمة المرور" : "Password"}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B6CD6]"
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
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#0A2558] hover:bg-[#0F3E8C] text-white font-semibold text-sm shadow-md transition disabled:opacity-60"
              >
                {busy
                  ? isAr
                    ? "جاري التحقق..."
                    : "Authenticating..."
                  : mode === "login"
                  ? isAr
                    ? "دخول إلى مساحة العمل"
                    : "Enter Workspace"
                  : isAr
                  ? "إنشاء الحساب والانضمام"
                  : "Create Account & Join"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {isAr
                ? "جلسات موقّعة ومحمية بصلاحيات الأدوار وعزل بيانات كل اجتماع."
                : "Signed HttpOnly sessions with server-enforced RBAC and meeting-level isolation."}
            </span>
          </div>
        </div>

        {/* Right Quick Role Demo Panel */}
        <div className="lg:col-span-6 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E5B94B]/20 border border-[#E5B94B]/40 text-[#E5B94B] text-[11px] font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              {isAr ? "تجربة الأدوار مباشرة (V2)" : "QUICK ROLE ACCESS (DEMO ACCOUNTS)"}
            </div>
            <h2 className="text-lg sm:text-xl font-bold mt-3 text-white">
              {isAr
                ? "جرّب مساحة الاجتماع بصلاحيات مختلفة"
                : "Test Role-Based Access & Live Collaboration"}
            </h2>
            <p className="text-xs sm:text-sm text-blue-100/80 mt-1">
              {isAr
                ? "اضغط على أي دور للدخول الفوري (كلمة المرور الموحّدة للتجربة: Fazaa@2026!)."
                : "Click any role below for one-click sign-in (demo password: Fazaa@2026!)."}
            </p>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DEMO_ACCOUNTS.map((acc) => {
                const roleMeta = ROLE_META[acc.role];
                return (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={busy}
                    onClick={() => quickLogin(acc.email)}
                    className="text-start p-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 transition group disabled:opacity-60"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${roleMeta.badgeClass}`}
                      >
                        {isAr ? acc.labelAr : acc.labelEn}
                      </span>
                      <KeyRound className="w-3.5 h-3.5 text-blue-200/70 group-hover:text-[#E5B94B] transition" />
                    </div>
                    <div className="text-xs font-mono text-white/90 mt-2 truncate">
                      {acc.email}
                    </div>
                    <div className="text-[11px] text-blue-100/75 mt-1 leading-relaxed">
                      {isAr ? acc.descAr : acc.descEn}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-2.5 text-xs text-blue-100/80">
            <Users className="w-4 h-4 text-[#00A8E8] shrink-0" />
            <span>
              {isAr
                ? "يمكنك فتح نافذتين بحساب المضيف وحساب مشارك لاختبار المزامنة الحية والملاحظات السياقية."
                : "Tip: Open two browser windows (Host + Participant) to test live presenter sync and note visibility."}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl w-full mx-auto text-center text-[11px] text-blue-200/60">
        Tatweer MEA · Fazaa Unified System — Collaborative Meeting Workspace V2
      </div>
    </div>
  );
}
