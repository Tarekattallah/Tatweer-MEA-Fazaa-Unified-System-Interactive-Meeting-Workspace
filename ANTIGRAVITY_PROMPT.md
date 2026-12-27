# Antigravity implementation prompt

انسخ النص التالي إلى Antigravity من جذر المشروع:

```text
أنت تعمل على مشروع Fazaa Meeting Workspace داخل مستودع Next.js 15 + React 19 + TypeScript + MongoDB/local JSON.

الهدف: راجع المشروع كاملًا ثم حسّنه بأمان، مع الحفاظ على التصميم الحالي ثنائي اللغة عربي/إنجليزي، RTL/LTR، ومسارات الاجتماعات الحالية. لا تمسح أي بيانات موجودة ولا تعمل reset للـ seed ولا تغيّر الـ API contract إلا عند الضرورة.

نفّذ التالي:

1) ابدأ بجرد كامل للمشروع
- راجع package.json وREADME وtsconfig وnext.config وكل ملفات src.
- حدّد مشاكل الأمان، الصلاحيات، صحة البيانات، الأداء، accessibility، responsive UI، وإدارة الأخطاء.
- راجع كل route تحت src/app/api وكل mutation في src/lib/v2Store.ts.

2) أمّن المصادقة والجلسات
- لا تستخدم SESSION_SECRET ثابتًا أو ضعيفًا في production؛ ارفض تشغيل المصادقة production إذا كان السر ناقصًا أو أقل من 32 حرفًا.
- لا تسمح بـ default admin credentials في production.
- اجعل session cookie HttpOnly وSameSite=Lax وSecure في production.
- ارفض session tokens غير الصحيحة أو التي تحتوي أجزاء إضافية، وتحقق من انتهاء الصلاحية.
- لا تُرجع passwordHash أو أسرارًا إلى العميل.

3) أصلح عزل الاجتماعات والصلاحيات
- المستخدم الضيف بدون invitation ينضم لاجتماع live واحد فقط، وليس كل الاجتماعات scheduled/in_progress.
- invitation token غير الصحيح يرفض قبل إنشاء المستخدم.
- لا تسمح بتغيير id أو inviteToken أو hostUserId أو createdAt أو updatedAt من PATCH meeting.
- الاجتماعات completed/archived تكون read-only على كل mutations: agenda, notes, actions, participants, decisions, presentation.
- امنع إزالة meeting host.
- تأكد أن كل GET/POST/PATCH/DELETE يتحقق من access على meeting نفسه.

4) ثبّت صحة الـ API والبيانات
- أضف validation server-side للـ enum values، النصوص، أطوال المحتوى، agenda items، estimatedMinutes، note category/visibility، وmeeting status.
- لا تثق في createdByUserId أو timestamps المرسلة من العميل؛ استخدم المستخدم الحالي ووقت الخادم.
- لا تسمح بإنشاء مستخدم إداري بدون password صريح قوي (8 أحرف على الأقل).
- قرارات pending لا تسجّل decidedBy/decidedAt كأنها قرار نهائي.
- عند حذف meeting، احذف كل السجلات التابعة بما فيها activity history.

5) حسّن الجودة وقابلية التشغيل
- أضف ESLint flat config متوافقًا مع Next.js/TypeScript.
- اجعل scripts تحتوي على lint وtypecheck وbuild بدون prompts تفاعلية.
- أصلح كل lint errors وunused variables وReact hook warnings الحقيقية.
- لا تستخدم any أو ts-ignore إلا مع سبب موثق.
- أضف error handling واضحًا للـ fetch failures، ورسائل مناسبة بالعربي والإنجليزي.

6) حسّن الواجهة بدون إعادة تصميم عشوائية
- حافظ على Tatweer/Fazaa visual language الحالية.
- راجع كل الأزرار والحقول: labels، aria-label، keyboard navigation، focus states، disabled/loading states.
- راجع responsive layouts من 320px إلى 2560px، خصوصًا الجداول، modals، notes drawer، agenda builder، وpresenter mode.
- احترم prefers-reduced-motion.
- لا تكسر deep links أو invite flow أو local JSON fallback.

7) التحقق النهائي
- شغّل: npm run lint
- شغّل: npm run typecheck
- شغّل: npm run build
- راجع git diff وgit status.
- لا تعتبر المهمة مكتملة إذا فشل أي check؛ أصلح السبب أو اذكر القيد البيئي بدقة.

في النهاية اطبع:
- ملخص المشاكل التي وجدتها.
- قائمة الملفات التي عدلتها.
- ما تم إصلاحه فعليًا.
- أوامر التحقق ونتيجتها.
- أي نقاط متبقية تحتاج قرارًا مني.
```
