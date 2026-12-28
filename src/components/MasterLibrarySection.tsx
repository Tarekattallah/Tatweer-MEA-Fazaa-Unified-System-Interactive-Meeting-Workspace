"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Database,
  Layers,
  Pencil,
  Plus,
  Shield,
  Trash2,
  Users,
} from "lucide-react";
import type {
  ConfigLists,
  Lang,
  MasterModule,
  MasterRequirement,
  MasterTopic,
  PublicUser,
  UserRole,
} from "@/types/meeting";
import { pickText, ROLE_META, UI_TEXT } from "@/lib/i18n";
import { RequirementEditorModal } from "@/components/RequirementEditorModal";

interface MasterLibrarySectionProps {
  currentUser: PublicUser;
  configLists: ConfigLists;
  lang: Lang;
  onRefreshWorkspace: () => Promise<void>;
}

export default function MasterLibrarySection({
  currentUser,
  configLists,
  lang,
  onRefreshWorkspace,
}: MasterLibrarySectionProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === "ar";
  const isAdmin = currentUser.role === "admin";

  const [tab, setTab] = useState<"requirements" | "topics" | "modules" | "users">("requirements");
  const [modules, setModules] = useState<MasterModule[]>([]);
  const [topics, setTopics] = useState<MasterTopic[]>([]);
  const [requirements, setRequirements] = useState<MasterRequirement[]>([]);
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Full Requirement Editor Modal state
  const [reqModalOpen, setReqModalOpen] = useState(false);
  const [editingReq, setEditingReq] = useState<MasterRequirement | null>(null);

  // Module add/edit form
  const [editingModId, setEditingModId] = useState<string | null>(null);
  const [modCode, setModCode] = useState("");
  const [modTitleEn, setModTitleEn] = useState("");
  const [modTitleAr, setModTitleAr] = useState("");
  const [modDescEn, setModDescEn] = useState("");
  const [modDescAr, setModDescAr] = useState("");

  // Topic add/edit form
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [tpModuleId, setTpModuleId] = useState("mod-m01");
  const [tpTitleEn, setTpTitleEn] = useState("");
  const [tpTitleAr, setTpTitleAr] = useState("");
  const [tpSubEn, setTpSubEn] = useState("");
  const [tpSubAr, setTpSubAr] = useState("");

  // Admin user creation form
  const [usrName, setUsrName] = useState("");
  const [usrEmail, setUsrEmail] = useState("");
  const [usrRole, setUsrRole] = useState<UserRole>("participant");

  const loadAll = async () => {
    const [libRes, usrRes] = await Promise.all([fetch("/api/master"), fetch("/api/users")]);
    if (libRes.ok) {
      const lib = await libRes.json();
      setModules(lib.modules || []);
      setTopics(lib.topics || []);
      setRequirements(lib.requirements || []);
      if (lib.modules?.[0]?.id && !editingTopicId) {
        setTpModuleId((prev) => prev || lib.modules[0].id);
      }
    }
    if (usrRes.ok) {
      const u = await usrRes.json();
      setUsers(u.users || []);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flash = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 2800);
  };

  const handleSaveModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modCode.trim() || !modTitleEn.trim()) return;
    const existing = editingModId ? modules.find((m) => m.id === editingModId) : undefined;
    const res = await fetch("/api/master/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(existing || {}),
        id: editingModId || undefined,
        code: modCode.trim(),
        title: { en: modTitleEn.trim(), ar: modTitleAr.trim() || modTitleEn.trim() },
        description: { en: modDescEn.trim(), ar: modDescAr.trim() || modDescEn.trim() },
        order: existing?.order ?? modules.length + 1,
      }),
    });
    if (res.ok) {
      setEditingModId(null);
      setModCode("");
      setModTitleEn("");
      setModTitleAr("");
      setModDescEn("");
      setModDescAr("");
      await loadAll();
      await onRefreshWorkspace();
      flash(isAr ? "تم حفظ الوحدة بنجاح" : "Master module saved");
    }
  };

  const handleSaveTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tpTitleEn.trim() || !tpModuleId) return;
    const existing = editingTopicId ? topics.find((x) => x.id === editingTopicId) : undefined;
    const mod = modules.find((m) => m.id === tpModuleId);
    const res = await fetch("/api/master/topics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(existing || {}),
        id: editingTopicId || undefined,
        moduleId: tpModuleId,
        moduleTag: mod ? `${mod.code} · ${mod.title.en}` : existing?.moduleTag || "Module",
        title: { en: tpTitleEn.trim(), ar: tpTitleAr.trim() || tpTitleEn.trim() },
        subtitle: { en: tpSubEn.trim(), ar: tpSubAr.trim() || tpSubEn.trim() },
        order: existing?.order ?? topics.length + 1,
      }),
    });
    if (res.ok) {
      setEditingTopicId(null);
      setTpTitleEn("");
      setTpTitleAr("");
      setTpSubEn("");
      setTpSubAr("");
      await loadAll();
      await onRefreshWorkspace();
      flash(isAr ? "تم حفظ المحور بنجاح" : "Master topic saved");
    }
  };

  const handleSaveMasterReq = async (reqObj: MasterRequirement) => {
    const res = await fetch("/api/master/requirements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reqObj),
    });
    if (res.ok) {
      setReqModalOpen(false);
      setEditingReq(null);
      await loadAll();
      await onRefreshWorkspace();
      flash(isAr ? "تم حفظ المتطلب ومسار العمل بنجاح" : "Master requirement & workflow saved!");
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usrName.trim() || !usrEmail.trim()) return;
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: usrName.trim(), email: usrEmail.trim(), role: usrRole }),
    });
    if (res.ok) {
      setUsrName("");
      setUsrEmail("");
      await loadAll();
      flash(isAr ? "تم إنشاء المستخدم بنجاح" : "User created");
    }
  };

  const handleRoleChange = async (userId: string, role: UserRole) => {
    const res = await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: userId, role }),
    });
    if (res.ok) {
      await loadAll();
      flash(isAr ? "تم تحديث صلاحية المستخدم" : "User role updated");
    }
  };

  const nextReqCode = `REQ-${String(requirements.length + 1).padStart(2, "0")}`;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B6CD6]">
            {isAr ? "المكتبة المركزية للمحتوى (تحكم ديناميكي كامل)" : "CENTRAL MASTER CONTENT LIBRARY"}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0A2558] mt-0.5">
            {t.nav.library}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isAr
              ? "أضف أو عدّل أو احذف أي وحدة أو محور أو متطلب أو مسار عمل أو مقارنة قبل/بعد بالعربي والإنجليزي."
              : "Add, edit, or delete any module, topic, requirement, animated workflow, or Before/After comparison in English & Arabic."}
          </p>
        </div>
        {isAdmin ? (
          <button
            type="button"
            onClick={() => {
              setEditingReq(null);
              setReqModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A2558] hover:bg-[#0052CC] text-white text-xs font-bold shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            {t.addRequirement}
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
            <Shield className="w-3.5 h-3.5" />
            {isAr ? "تصفّح فقط (التعديل لمدير النظام)" : "Read-Only Browse (Admin to Edit)"}
          </span>
        )}
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            id: "requirements",
            label: `${t.requirementsCount} (${requirements.length})`,
            icon: <BookOpen className="w-3.5 h-3.5" />,
          },
          {
            id: "topics",
            label: `${t.topicsCount} (${topics.length})`,
            icon: <Layers className="w-3.5 h-3.5" />,
          },
          {
            id: "modules",
            label: `${isAr ? "الوحدات" : "Modules"} (${modules.length})`,
            icon: <Database className="w-3.5 h-3.5" />,
          },
          ...(isAdmin
            ? [
                {
                  id: "users",
                  label: `${isAr ? "المستخدمون والأدوار" : "Users & Roles"} (${users.length})`,
                  icon: <Users className="w-3.5 h-3.5" />,
                },
              ]
            : []),
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              tab === item.id
                ? "bg-[#0A2558] text-white border-[#0A2558]"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      {/* Requirements Tab */}
      {tab === "requirements" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {requirements.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-50 text-[#0F3E8C]">
                    {r.code} · v{r.version}
                  </span>
                  <div className="flex items-center gap-1.5 text-[10px]">
                    {r.showWorkflow && r.workflow.length > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-sky-50 text-sky-800 font-bold">
                        Workflow ({r.workflow.length})
                      </span>
                    )}
                    {r.showBeforeAfter && r.beforeAfter.length > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold">
                        Before/After ({r.beforeAfter.length})
                      </span>
                    )}
                  </div>
                </div>
                <h4 className="text-sm font-bold text-[#0A2558] mt-1.5">
                  {pickText(r.title, lang)}
                </h4>
                <div className="text-[11px] text-slate-500 mt-1">
                  {(r.sources || [r.source]).join(" · ")} · {t.requestedBy}:{" "}
                  <strong>{pickText(r.requestedBy, lang)}</strong>
                </div>
              </div>
              {isAdmin && (
                <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingReq(r);
                      setReqModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0052CC] hover:underline"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    {isAr ? "تعديل كامل (المحتوى + المسار)" : "Full Edit"}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!confirm(t.confirmDelete)) return;
                      await fetch(`/api/master/requirements?id=${encodeURIComponent(r.id)}`, {
                        method: "DELETE",
                      });
                      await loadAll();
                      await onRefreshWorkspace();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {t.deleteRequirement}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Topics Tab */}
      {tab === "topics" && (
        <div className="space-y-4">
          {isAdmin && (
            <form
              onSubmit={handleSaveTopic}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#0A2558]">
                  {editingTopicId
                    ? isAr
                      ? "تعديل المحور"
                      : "Edit Master Topic"
                    : isAr
                    ? "إضافة محور جديد"
                    : "Add Master Topic"}
                </h3>
                {editingTopicId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTopicId(null);
                      setTpTitleEn("");
                      setTpTitleAr("");
                      setTpSubEn("");
                      setTpSubAr("");
                    }}
                    className="text-xs text-slate-500 hover:underline"
                  >
                    {t.cancel}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                <select
                  value={tpModuleId}
                  onChange={(e) => setTpModuleId(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  {modules.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.code} · {pickText(m.title, lang)}
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder={isAr ? "عنوان المحور (EN)" : "Topic Title (EN)"}
                  value={tpTitleEn}
                  onChange={(e) => setTpTitleEn(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  dir="rtl"
                  placeholder="عنوان المحور (AR)"
                  value={tpTitleAr}
                  onChange={(e) => setTpTitleAr(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  placeholder={isAr ? "العنوان الفرعي (EN)" : "Subtitle (EN)"}
                  value={tpSubEn}
                  onChange={(e) => setTpSubEn(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  dir="rtl"
                  placeholder="الوصف المختصر (AR)"
                  value={tpSubAr}
                  onChange={(e) => setTpSubAr(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0A2558] text-white text-xs font-bold"
                >
                  {editingTopicId ? t.save : `+ ${t.addTopic}`}
                </button>
              </div>
            </form>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {topics.map((tp) => (
              <div
                key={tp.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase text-[#1B6CD6]">
                    {tp.moduleTag}
                  </span>
                  <h4 className="text-sm font-bold text-[#0A2558] mt-0.5">
                    {pickText(tp.title, lang)}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">{pickText(tp.subtitle, lang)}</p>
                </div>
                {isAdmin && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTopicId(tp.id);
                        setTpModuleId(tp.moduleId);
                        setTpTitleEn(tp.title.en);
                        setTpTitleAr(tp.title.ar);
                        setTpSubEn(tp.subtitle.en);
                        setTpSubAr(tp.subtitle.ar);
                      }}
                      className="p-1.5 text-[#0052CC] hover:bg-blue-50 rounded-lg"
                      title={t.editTopic}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!confirm(t.confirmDelete)) return;
                        await fetch(`/api/master/topics?id=${encodeURIComponent(tp.id)}`, {
                          method: "DELETE",
                        });
                        await loadAll();
                        await onRefreshWorkspace();
                      }}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modules Tab */}
      {tab === "modules" && (
        <div className="space-y-4">
          {isAdmin && (
            <form
              onSubmit={handleSaveModule}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#0A2558]">
                  {editingModId
                    ? isAr
                      ? "تعديل الوحدة"
                      : "Edit Master Module"
                    : isAr
                    ? "إضافة وحدة جديدة"
                    : "Add Master Module"}
                </h3>
                {editingModId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingModId(null);
                      setModCode("");
                      setModTitleEn("");
                      setModTitleAr("");
                      setModDescEn("");
                      setModDescAr("");
                    }}
                    className="text-xs text-slate-500 hover:underline"
                  >
                    {t.cancel}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                <input
                  required
                  placeholder={isAr ? "الكود (مثال: M07)" : "Code (e.g. M07)"}
                  value={modCode}
                  onChange={(e) => setModCode(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  required
                  placeholder={isAr ? "اسم الوحدة (EN)" : "Module Name (EN)"}
                  value={modTitleEn}
                  onChange={(e) => setModTitleEn(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  dir="rtl"
                  placeholder="اسم الوحدة (AR)"
                  value={modTitleAr}
                  onChange={(e) => setModTitleAr(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  placeholder={isAr ? "الوصف (EN)" : "Description (EN)"}
                  value={modDescEn}
                  onChange={(e) => setModDescEn(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  dir="rtl"
                  placeholder="الوصف (AR)"
                  value={modDescAr}
                  onChange={(e) => setModDescAr(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0A2558] text-white text-xs font-bold"
                >
                  {editingModId ? t.save : `+ ${isAr ? "إضافة وحدة" : "Add Module"}`}
                </button>
              </div>
            </form>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {modules.map((m) => (
              <div
                key={m.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-start justify-between gap-2"
              >
                <div>
                  <span className="font-mono text-xs font-bold text-[#1B6CD6]">{m.code}</span>
                  <h4 className="text-sm font-bold text-[#0A2558] mt-0.5">
                    {pickText(m.title, lang)}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">{pickText(m.description, lang)}</p>
                </div>
                {isAdmin && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingModId(m.id);
                        setModCode(m.code);
                        setModTitleEn(m.title.en);
                        setModTitleAr(m.title.ar);
                        setModDescEn(m.description.en);
                        setModDescAr(m.description.ar);
                      }}
                      className="p-1.5 text-[#0052CC] hover:bg-blue-50 rounded-lg"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!confirm(t.confirmDelete)) return;
                        await fetch(`/api/master/modules?id=${encodeURIComponent(m.id)}`, {
                          method: "DELETE",
                        });
                        await loadAll();
                        await onRefreshWorkspace();
                      }}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Admin Users & Roles Tab */}
      {tab === "users" && isAdmin && (
        <div className="space-y-4">
          <form
            onSubmit={handleCreateUser}
            className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-2.5"
          >
            <input
              required
              placeholder={isAr ? "الاسم الكامل" : "Full Name"}
              value={usrName}
              onChange={(e) => setUsrName(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              required
              type="email"
              placeholder={isAr ? "البريد الإلكتروني" : "Email Address"}
              value={usrEmail}
              onChange={(e) => setUsrEmail(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <select
              value={usrRole}
              onChange={(e) => setUsrRole(e.target.value as UserRole)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              <option value="participant">{ROLE_META.participant[lang]}</option>
              <option value="presenter">{ROLE_META.presenter[lang]}</option>
              <option value="admin">{ROLE_META.admin[lang]}</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#0A2558] text-white text-xs font-semibold"
            >
              + {isAr ? "إضافة مستخدم" : "Create User"}
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 text-start">{isAr ? "المستخدم" : "User"}</th>
                  <th className="py-2 text-start">{isAr ? "البريد الإلكتروني" : "Email"}</th>
                  <th className="py-2 text-start">{isAr ? "الدور" : "Role"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 font-semibold text-slate-900">{u.fullName}</td>
                    <td className="py-2.5 font-mono text-slate-600">{u.email}</td>
                    <td className="py-2.5">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white"
                      >
                        <option value="participant">{ROLE_META.participant[lang]}</option>
                        <option value="presenter">{ROLE_META.presenter[lang]}</option>
                        <option value="admin">{ROLE_META.admin[lang]}</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Full Requirement + Workflow + Before/After Editor Modal */}
      {reqModalOpen && (
        <RequirementEditorModal
          initial={editingReq}
          topics={topics}
          nextCode={nextReqCode}
          configLists={configLists}
          lang={lang}
          onSave={handleSaveMasterReq}
          onClose={() => {
            setReqModalOpen(false);
            setEditingReq(null);
          }}
        />
      )}
    </div>
  );
}
