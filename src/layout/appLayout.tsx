import { useState } from "react";
import { Outlet } from "react-router";

import Header from "@/components/header";
import Sidebar from "@/layout/sidebar";

function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-svh w-full bg-app-bg">
      <Sidebar isOpen={isSidebarOpen} onOpenChange={setIsSidebarOpen} />
      <div className="min-w-0 flex-1">
        <Header onOpenSidebar={() => setIsSidebarOpen(true)} />
        <main className="min-h-[calc(100svh-4rem)] bg-white">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
