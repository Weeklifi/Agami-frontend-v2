import { NavLink } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";

// বটম ট্যাব-এর জন্য ছোট লেবেল (sidebar-এর পুরো লেবেল যেমন "Batches & Classes" এখানে বড় হয়ে যায়)
const SHORT = {
  "/teacher": { en: "Home", bn: "হোম" },
  "/teacher/batches": { en: "Batches", bn: "ব্যাচ" },
  "/teacher/sms": { en: "SMS", bn: "এসএমএস" },
  "/teacher/subscription": { en: "Billing", bn: "বিলিং" },
  "/teacher/profile": { en: "Settings", bn: "সেটিংস" },
  "/student": { en: "Home", bn: "হোম" },
  "/student/batches": { en: "Batches", bn: "ব্যাচ" },
  "/student/payments": { en: "Fees", bn: "ফি" },
};

export default function BottomNav({ items = [] }) {
  const { lang } = useLanguage();

  // শুধু routed (to আছে) এমন item — onClick-only item বটম বারে দেখাবে না
  const tabs = items.filter((it) => it.to && SHORT[it.to]);
  if (tabs.length === 0) return null;

  return (
    <nav className="bottom-nav fixed inset-x-0 bottom-0 z-20 flex items-stretch border-t border-line bg-surface/95 backdrop-blur lg:hidden">
      {tabs.map((item) => {
        const label = SHORT[item.to]?.[lang] ?? "";
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className="relative flex flex-1 flex-col items-center justify-center gap-1 py-2"
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute top-0 h-0.5 w-8 rounded-full bg-brand-600" />
                )}
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                    isActive ? "bg-brand-50 text-brand-600" : "text-ink-400"
                  }`}
                >
                  <item.icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.4 : 2} />
                </span>
                <span
                  className={`max-w-full truncate px-1 text-[10px] font-semibold ${
                    isActive ? "text-brand-600" : "text-ink-400"
                  }`}
                >
                  {label}
                </span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
