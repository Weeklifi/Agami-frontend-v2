import { useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import BottomNav from "./BottomNav";

export default function AppShell({ navItems, sidebarItems, sidebarActiveKey, title, subtitle, actions, fullBleed = false, children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  // fullBleed পেজ (chat/fee) নিজের বটম UI চালায় — সেখানে বটম ট্যাব বার দেখাব না
  const showBottomNav = !fullBleed;

  return (
    <div className="flex h-dvh overflow-hidden bg-page">
      <Sidebar
        items={sidebarItems ?? navItems}
        activeKey={sidebarActiveKey}
        mobileOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar title={title} subtitle={subtitle} actions={actions} onMenuClick={() => setDrawerOpen(true)} />
        <main
          className={
            fullBleed
              ? "min-h-0 flex-1 overflow-hidden"
              : "page-enter flex-1 overflow-y-auto overflow-x-hidden px-4 py-5 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:px-6 lg:pb-5"
          }
        >
          {children}
        </main>
      </div>

      {showBottomNav && <BottomNav items={navItems} />}
    </div>
  );
}
