import { Wallet, Clock3, Activity, ArrowLeft } from "lucide-react";

export const adminNavItems = [
  { to: "/admin", labelKey: "nav.adminSubscriptions", icon: Wallet, end: true },
  { to: "/admin/payments", label: "Pending Payments", icon: Clock3 },
  { to: "/admin/health", label: "Server Health", icon: Activity },
  { to: "/teacher", labelKey: "nav.adminBackToApp", icon: ArrowLeft },
];
