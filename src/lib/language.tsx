import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./auth";
import type { Locale } from "./types";

const en = {
  "brand.tagline": "Beyond the Surface", "nav.home": "Home", "nav.explore": "Explore", "nav.destinations": "Destinations",
  "nav.stories": "Stories", "nav.tours": "Guided tours", "nav.about": "About", "nav.collection": "My Collection",
  "nav.account": "My Account", "nav.admin": "Admin", "nav.signin": "Sign in", "nav.signout": "Sign out", "nav.menu": "Menu",
  "nav.search": "Search LUJJA", "nav.close": "Close", "action.explore": "Explore now", "action.read": "Read the story",
  "action.view": "Discover", "action.viewAll": "View all", "action.save": "Save", "action.saved": "Saved", "action.share": "Share",
  "action.copied": "Link copied", "action.book": "View operator & booking", "action.back": "Back", "action.learn": "Learn more",
  "home.kicker": "A cultural atlas for the curious", "home.title": "Go beyond what a place looks like.",
  "home.intro": "Discover the histories, cultures and ideas that give remarkable places their meaning — in Arabic and English.",
  "home.mapTitle": "One world. Deeper stories.", "home.mapText": "Move across an interactive atlas of heritage, architecture, nature and living culture.",
  "home.destinations": "Featured destinations", "home.landmarks": "Places worth knowing", "home.gems": "Hidden gems",
  "home.gemsText": "Lesser-known places with stories that reward a closer look.", "home.stories": "Latest stories", "home.tours": "Explore with a local guide",
  "home.toursText": "Verified external experiences. Booking and payment stay with the tour operator.",
  "explore.kicker": "The world, in context", "explore.title": "Explore the atlas", "explore.text": "Search both languages, filter the collection and follow your curiosity across the map.",
  "explore.search": "Search places, cities or countries", "explore.country": "Country", "explore.city": "City", "explore.category": "Category",
  "explore.experience": "Experience", "explore.sort": "Sort", "explore.newest": "Newest", "explore.az": "A–Z", "explore.all": "All",
  "explore.results": "places", "explore.reset": "Reset filters", "explore.empty": "No places match these filters yet.",
  "destinations.kicker": "Start with a place", "destinations.title": "Destinations with a deeper story", "destinations.text": "Countries and cities are starting points for understanding how geography, culture and history meet.",
  "destinations.relatedCities": "Cities to discover", "destinations.relatedLandmarks": "Landmarks in this destination",
  "landmark.history": "History & story", "landmark.architecture": "Architecture & culture", "landmark.significance": "Why it matters",
  "landmark.gallery": "A closer look", "landmark.visit": "Plan your visit", "landmark.hours": "Opening hours", "landmark.tickets": "Tickets",
  "landmark.duration": "Suggested duration", "landmark.accessibility": "Accessibility", "landmark.official": "Official visitor information",
  "landmark.location": "Location", "landmark.nearby": "Continue nearby", "landmark.related": "Related reading", "landmark.sources": "Sources & verification",
  "landmark.verified": "Checked", "landmark.imageCredit": "Photography", "landmark.map": "Open in interactive map",
  "stories.kicker": "Read beneath the surface", "stories.title": "Stories of places and people", "stories.text": "Historical stories and exploration articles, researched and referenced for curious readers.",
  "stories.historical": "Historical stories", "stories.exploration": "Exploration articles", "stories.by": "By", "stories.related": "Places in this story",
  "tours.kicker": "A knowledgeable companion", "tours.title": "Guided experiences", "tours.text": "LUJJA connects you with external operators. We do not process bookings or payments.",
  "tours.operator": "Operator", "tours.duration": "Duration", "tours.language": "Language", "tours.price": "Price", "tours.availability": "Availability",
  "tours.verified": "Last checked", "tours.landmark": "Related place",
  "about.kicker": "Our purpose", "about.title": "Places are more than their postcard.", "about.missionTitle": "Meaning changes the journey",
  "about.mission": "LUJJA is a bilingual cultural discovery platform for anyone who wants to understand a place, not simply visit it. We connect landmarks with the histories, cultures and identities that formed them.",
  "about.nameTitle": "Why لُجّة?", "about.name": "Lujja evokes depth: the deep sea, and by extension a place of richness and immersion. Beyond the Surface is our invitation to look longer, ask better questions and travel with context.",
  "about.valuesTitle": "Built on care", "about.value1": "Verified context", "about.value1Text": "Sources, attribution and verification dates sit alongside the story.",
  "about.value2": "Two complete languages", "about.value2Text": "Arabic and English are equal editorial experiences, with full right-to-left support.",
  "about.value3": "Culture before commerce", "about.value3Text": "External tours are useful additions; the story of a place always comes first.",
  "collection.title": "Your collection", "collection.text": "A personal reading list of places and stories to return to.", "collection.landmarks": "Saved places", "collection.stories": "Saved stories",
  "collection.empty": "Your collection is waiting. Save a place or story to see it here.",
  "account.title": "My account", "account.profile": "Personal information", "account.name": "Full name", "account.email": "Email",
  "account.language": "Preferred language", "account.privacy": "Privacy", "account.privacyText": "Keep my saved collection private.", "account.save": "Save changes",
  "account.password": "Change password", "account.currentPassword": "Current password", "account.newPassword": "New password", "account.updatePassword": "Update password",
  "account.delete": "Request account deletion", "account.deleteText": "This records a deletion request for the LUJJA team. It does not immediately erase your account.",
  "account.deleteConfirm": "Yes, request deletion", "account.requested": "Deletion request recorded",
  "auth.welcome": "Welcome to LUJJA", "auth.signin": "Sign in", "auth.signup": "Create an account", "auth.forgot": "Forgot password?",
  "auth.password": "Password", "auth.confirmPassword": "Confirm password", "auth.noAccount": "New to LUJJA?", "auth.hasAccount": "Already have an account?",
  "auth.checkEmail": "Check your email", "auth.checkEmailText": "We sent you a confirmation link. Verify your email before saving places or stories.",
  "auth.resend": "Resend confirmation email", "auth.resetText": "Enter your email and we’ll send a secure reset link.", "auth.sendReset": "Send reset link",
  "auth.resetTitle": "Choose a new password", "auth.resetAction": "Save new password", "auth.verifiedOnly": "Sign in with a verified email to use your collection.",
  "search.title": "Search beyond names", "search.placeholder": "Try ‘Diriyah’, ‘البتراء’ or ‘architecture’", "search.empty": "No results in the published collection.",
  "search.landmarks": "Landmarks", "search.destinations": "Destinations", "search.stories": "Stories", "search.tours": "Tours",
  "footer.line": "An independent cultural atlas in Arabic and English.", "footer.explore": "Explore", "footer.discover": "Discover", "footer.follow": "Go deeper",
  "common.loading": "Loading", "common.error": "Something went wrong. Please try again.", "common.empty": "Nothing here yet.", "common.notFound": "This page could not be found.",
  "admin.title": "Editorial workspace", "admin.dashboard": "Dashboard", "admin.landmarks": "Landmarks", "admin.places": "Countries & cities", "admin.categories": "Categories",
  "admin.stories": "Stories", "admin.tours": "Tours", "admin.media": "Media library", "admin.reviews": "Content reviews", "admin.users": "Users",
  "admin.team": "Admin team", "admin.logs": "Activity logs", "admin.settings": "Settings", "admin.total": "Total landmarks", "admin.published": "Published content",
  "admin.pending": "Pending review", "admin.usersCount": "Total users", "admin.recent": "Recent activity", "admin.new": "Create new", "admin.edit": "Edit",
  "admin.publish": "Publish", "admin.submit": "Submit for review", "admin.needsChanges": "Needs changes", "admin.archive": "Archive", "admin.role": "Role",
  "admin.invite": "Invite editor", "admin.inviteText": "Send a secure email invitation. The recipient accepts it after verifying their account.",
  "admin.noPermission": "This workspace is available to LUJJA editors and Super Admins.", "admin.setup": "Accept admin invitation", "admin.claim": "Accept invitation",
  "admin.settingsText": "Public bilingual site identity and publishing preferences.", "admin.saved": "Changes saved", "admin.created": "Created successfully",
};
export type CopyKey = keyof typeof en;
const ar: Record<CopyKey, string> = {
  "brand.tagline": "أبعد من السطح", "nav.home": "الرئيسية", "nav.explore": "استكشف", "nav.destinations": "الوجهات", "nav.stories": "الحكايات", "nav.tours": "الجولات المرشدة",
  "nav.about": "عن لُجّة", "nav.collection": "مجموعتي", "nav.account": "حسابي", "nav.admin": "الإدارة", "nav.signin": "تسجيل الدخول", "nav.signout": "تسجيل الخروج", "nav.menu": "القائمة",
  "nav.search": "ابحث في لُجّة", "nav.close": "إغلاق", "action.explore": "ابدأ الاستكشاف", "action.read": "اقرأ الحكاية", "action.view": "اكتشف", "action.viewAll": "عرض الكل", "action.save": "حفظ",
  "action.saved": "محفوظ", "action.share": "مشاركة", "action.copied": "تم نسخ الرابط", "action.book": "عرض مقدم الخدمة والحجز", "action.back": "رجوع", "action.learn": "اعرف المزيد",
  "home.kicker": "أطلس ثقافي للفضوليين", "home.title": "تجاوز ما تراه العين.", "home.intro": "اكتشف التواريخ والثقافات والأفكار التي تمنح الأماكن معناها — بالعربية والإنجليزية.",
  "home.mapTitle": "عالم واحد. حكايات أعمق.", "home.mapText": "تنقّل في أطلس تفاعلي للتراث والعمارة والطبيعة والثقافة الحية.", "home.destinations": "وجهات مختارة", "home.landmarks": "أماكن تستحق المعرفة",
  "home.gems": "جواهر خفية", "home.gemsText": "أماكن أقل شهرة تحمل حكايات تستحق نظرة أقرب.", "home.stories": "أحدث الحكايات", "home.tours": "استكشف برفقة مرشد",
  "home.toursText": "تجارب خارجية موثقة. يبقى الحجز والدفع لدى مقدم الجولة.", "explore.kicker": "العالم في سياقه", "explore.title": "استكشف الأطلس",
  "explore.text": "ابحث باللغتين، وصفّ المجموعة، واتبع فضولك عبر الخريطة.", "explore.search": "ابحث عن مكان أو مدينة أو دولة", "explore.country": "الدولة", "explore.city": "المدينة",
  "explore.category": "التصنيف", "explore.experience": "التجربة", "explore.sort": "الترتيب", "explore.newest": "الأحدث", "explore.az": "أ–ي", "explore.all": "الكل",
  "explore.results": "مكاناً", "explore.reset": "إعادة التصفية", "explore.empty": "لا توجد أماكن تطابق هذه الخيارات.", "destinations.kicker": "ابدأ بمكان", "destinations.title": "وجهات تحمل حكاية أعمق",
  "destinations.text": "الدول والمدن نقاط انطلاق لفهم كيف تلتقي الجغرافيا والثقافة والتاريخ.", "destinations.relatedCities": "مدن تستحق الاكتشاف", "destinations.relatedLandmarks": "معالم في هذه الوجهة",
  "landmark.history": "التاريخ والحكاية", "landmark.architecture": "العمارة والثقافة", "landmark.significance": "لماذا يهم هذا المكان؟", "landmark.gallery": "نظرة أقرب", "landmark.visit": "خطط لزيارتك",
  "landmark.hours": "ساعات العمل", "landmark.tickets": "التذاكر", "landmark.duration": "مدة الزيارة المقترحة", "landmark.accessibility": "سهولة الوصول", "landmark.official": "معلومات الزيارة الرسمية",
  "landmark.location": "الموقع", "landmark.nearby": "اكتشف ما حولك", "landmark.related": "قراءات مرتبطة", "landmark.sources": "المصادر والتحقق", "landmark.verified": "تاريخ التحقق",
  "landmark.imageCredit": "التصوير", "landmark.map": "افتح في الخريطة التفاعلية", "stories.kicker": "اقرأ ما وراء السطح", "stories.title": "حكايات الأماكن والناس",
  "stories.text": "حكايات تاريخية ومقالات استكشاف، موثقة بالمراجع للقراء الفضوليين.", "stories.historical": "حكايات تاريخية", "stories.exploration": "مقالات استكشاف", "stories.by": "بقلم",
  "stories.related": "الأماكن في هذه الحكاية", "tours.kicker": "رفيق يعرف المكان", "tours.title": "تجارب بصحبة مرشد", "tours.text": "تصلك لُجّة بمقدمي خدمات خارجيين. لا نعالج الحجوزات أو المدفوعات.",
  "tours.operator": "مقدم الخدمة", "tours.duration": "المدة", "tours.language": "اللغة", "tours.price": "السعر", "tours.availability": "التوفر", "tours.verified": "آخر تحقق", "tours.landmark": "المكان المرتبط",
  "about.kicker": "هدفنا", "about.title": "المكان أكثر من صورته.", "about.missionTitle": "المعنى يغيّر الرحلة", "about.mission": "لُجّة منصة ثنائية اللغة لاكتشاف الثقافات، لكل من يريد فهم المكان لا مجرد زيارته. نربط المعالم بالتواريخ والثقافات والهويات التي شكّلتها.",
  "about.nameTitle": "لماذا لُجّة؟", "about.name": "توحي لُجّة بالعمق: عُمق البحر، وما يحمله من ثراء وانغماس. «أبعد من السطح» دعوتنا لأن نتأمل أطول، ونسأل بشكل أفضل، ونزور الأماكن ونحن نعرف سياقها.",
  "about.valuesTitle": "بُنيت بعناية", "about.value1": "سياق موثّق", "about.value1Text": "تظهر المصادر والحقوق وتواريخ التحقق إلى جانب الحكاية.", "about.value2": "لغتان مكتملتان",
  "about.value2Text": "العربية والإنجليزية تجربتان تحريريتان متكافئتان، مع دعم كامل للاتجاهين.", "about.value3": "الثقافة قبل التجارة", "about.value3Text": "الجولات الخارجية إضافة مفيدة؛ أما حكاية المكان فتأتي أولاً.",
  "collection.title": "مجموعتك", "collection.text": "قائمة شخصية بالأماكن والحكايات التي تريد العودة إليها.", "collection.landmarks": "الأماكن المحفوظة", "collection.stories": "الحكايات المحفوظة",
  "collection.empty": "مجموعتك بانتظارك. احفظ مكاناً أو حكاية لتظهر هنا.", "account.title": "حسابي", "account.profile": "المعلومات الشخصية", "account.name": "الاسم الكامل", "account.email": "البريد الإلكتروني",
  "account.language": "اللغة المفضلة", "account.privacy": "الخصوصية", "account.privacyText": "إبقاء مجموعتي المحفوظة خاصة.", "account.save": "حفظ التغييرات", "account.password": "تغيير كلمة المرور",
  "account.currentPassword": "كلمة المرور الحالية", "account.newPassword": "كلمة المرور الجديدة", "account.updatePassword": "تحديث كلمة المرور", "account.delete": "طلب حذف الحساب",
  "account.deleteText": "يسجل هذا طلب حذف لدى فريق لُجّة، ولا يمحو حسابك فوراً.", "account.deleteConfirm": "نعم، أرسل طلب الحذف", "account.requested": "تم تسجيل طلب الحذف",
  "auth.welcome": "مرحباً بك في لُجّة", "auth.signin": "تسجيل الدخول", "auth.signup": "إنشاء حساب", "auth.forgot": "نسيت كلمة المرور؟", "auth.password": "كلمة المرور", "auth.confirmPassword": "تأكيد كلمة المرور",
  "auth.noAccount": "جديد في لُجّة؟", "auth.hasAccount": "لديك حساب بالفعل؟", "auth.checkEmail": "تحقق من بريدك", "auth.checkEmailText": "أرسلنا رابط تأكيد. تحقق من بريدك قبل حفظ الأماكن أو الحكايات.",
  "auth.resend": "إعادة إرسال رسالة التأكيد", "auth.resetText": "أدخل بريدك لنرسل رابط إعادة تعيين آمناً.", "auth.sendReset": "إرسال رابط إعادة التعيين", "auth.resetTitle": "اختر كلمة مرور جديدة",
  "auth.resetAction": "حفظ كلمة المرور الجديدة", "auth.verifiedOnly": "سجّل الدخول ببريد موثّق لاستخدام مجموعتك.", "search.title": "ابحث بما يتجاوز الأسماء", "search.placeholder": "جرّب «الدرعية» أو ‘Petra’ أو «العمارة»",
  "search.empty": "لا توجد نتائج في المجموعة المنشورة.", "search.landmarks": "المعالم", "search.destinations": "الوجهات", "search.stories": "الحكايات", "search.tours": "الجولات",
  "footer.line": "أطلس ثقافي مستقل بالعربية والإنجليزية.", "footer.explore": "استكشف", "footer.discover": "اكتشف", "footer.follow": "تعمّق أكثر", "common.loading": "جارٍ التحميل", "common.error": "حدث خطأ. حاول مرة أخرى.",
  "common.empty": "لا يوجد شيء هنا بعد.", "common.notFound": "تعذر العثور على هذه الصفحة.", "admin.title": "مساحة التحرير", "admin.dashboard": "لوحة المعلومات", "admin.landmarks": "المعالم",
  "admin.places": "الدول والمدن", "admin.categories": "التصنيفات", "admin.stories": "الحكايات", "admin.tours": "الجولات", "admin.media": "مكتبة الوسائط", "admin.reviews": "مراجعة المحتوى",
  "admin.users": "المستخدمون", "admin.team": "فريق الإدارة", "admin.logs": "سجل النشاط", "admin.settings": "الإعدادات", "admin.total": "إجمالي المعالم", "admin.published": "المحتوى المنشور",
  "admin.pending": "بانتظار المراجعة", "admin.usersCount": "إجمالي المستخدمين", "admin.recent": "النشاط الأخير", "admin.new": "إنشاء جديد", "admin.edit": "تحرير", "admin.publish": "نشر",
  "admin.submit": "إرسال للمراجعة", "admin.needsChanges": "يحتاج تعديلات", "admin.archive": "أرشفة", "admin.role": "الدور", "admin.invite": "دعوة محرر",
  "admin.inviteText": "أرسل دعوة آمنة بالبريد. يقبلها المستلم بعد توثيق حسابه.", "admin.noPermission": "هذه المساحة متاحة لمحرري لُجّة والمشرف الأعلى.", "admin.setup": "قبول دعوة الإدارة", "admin.claim": "قبول الدعوة",
  "admin.settingsText": "هوية الموقع العامة باللغتين وتفضيلات النشر.", "admin.saved": "تم حفظ التغييرات", "admin.created": "تم الإنشاء بنجاح",
};
interface LanguageValue { locale: Locale; dir: "ltr" | "rtl"; setLocale: (locale: Locale) => void; t: (key: CopyKey) => string }
const LanguageContext = createContext<LanguageValue | null>(null);
export function LanguageProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [locale, setLocaleState] = useState<Locale>("en");
  useEffect(() => {
    const stored = window.localStorage.getItem("lujja-language");
    if (stored === "ar" || stored === "en") setLocaleState(stored);
  }, []);
  useEffect(() => {
    if (!user) return;
    void supabase.from("profiles").select("preferred_language").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (data?.preferred_language === "ar" || data?.preferred_language === "en") setLocaleState(data.preferred_language);
    });
  }, [user]);
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    window.localStorage.setItem("lujja-language", locale);
  }, [locale]);
  const setLocale = (next: Locale) => {
    setLocaleState(next);
    if (user) void supabase.from("profiles").update({ preferred_language: next, updated_at: new Date().toISOString() }).eq("id", user.id);
  };
  const value = useMemo(() => ({ locale, dir: locale === "ar" ? "rtl" as const : "ltr" as const, setLocale, t: (key: CopyKey) => locale === "ar" ? ar[key] : en[key] }), [locale, user]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
export function useLanguage() { const value = useContext(LanguageContext); if (!value) throw new Error("useLanguage must be used within LanguageProvider"); return value; }
