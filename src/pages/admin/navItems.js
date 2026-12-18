import { Wallet, Clock3, ArrowLeft } from "lucide-react";

export const adminNavItems = [
  { to: "/admin", labelKey: "nav.adminSubscriptions", icon: Wallet, end: true },
  { to: "/admin/payments", label: "Pending Payments", icon: Clock3 },
  { to: "/teacher", labelKey: "nav.adminBackToApp", icon: ArrowLeft },
];
