import { useState } from "react";
import { Outlet } from "react-router";

import Header from "@/components/header";
import Sidebar from "@/layout/sidebar";

function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="app-shell flex h-dvh w-full overflow-hidden bg-app-bg">
      <Sidebar isOpen={isSidebarOpen} onOpenChange={setIsSidebarOpen} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header onOpenSidebar={() => setIsSidebarOpen(true)} />
        <main className="app-main min-h-0 flex-1 overflow-y-auto overscroll-contain bg-gray-50 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
