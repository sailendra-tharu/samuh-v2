import { Bell, CircleHelp, Menu } from "lucide-react";
import { useLocation } from "react-router";

import { useAuth } from "@/provider/authContext";
import Text from "@/components/text";

const pageNames: Record<string, { eyebrow: string; title: string }> = {
  "/dashboard": { eyebrow: "Overview", title: "Dashboard" },
  "/members": { eyebrow: "Members", title: "Members" },
};

interface HeaderProps {
  onOpenSidebar: () => void;
}

function Header({ onOpenSidebar }: HeaderProps) {
  const location = useLocation();
  const { user } = useAuth();
  const page = pageNames[location.pathname] ?? {
    eyebrow: "Overview",
    title: "Dashboard",
  };

  const name = typeof user?.name === "string" ? user.name.trim() : "";
  const email = typeof user?.email === "string" ? user.email.trim() : "";
  const profileName = name || email.split("@")[0] || "Admin Samuh";
  const displayName =
    profileName.charAt(0).toUpperCase() + profileName.slice(1);

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white px-4 shadow-sm sm:px-6">
      <button
        type="button"
        onClick={onOpenSidebar}
        aria-label="Open navigation menu"
        className="mr-3 grid size-10 shrink-0 place-items-center rounded-full bg-brand-accent text-white shadow-sm md:hidden"
      >
        <Menu size={20} />
      </button>

      <div className="min-w-0 flex-1 text-left md:flex-none">
        <Text size="xs" className="mb-0.5 leading-none text-slate-400">
          {page.eyebrow}
        </Text>
        <Text
          size="lg"
          weight="bold"
          className="truncate leading-tight text-slate-900"
        >
          {page.title}
        </Text>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-3">
        <button
          type="button"
          aria-label="Help"
          className="grid size-9 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <CircleHelp size={18} />
        </button>

        <button
          type="button"
          aria-label="Notifications"
          className="relative grid size-9 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <Bell size={18} />
          <span className="absolute right-1.5 top-1.5 size-2 rounded-full border-2 border-white bg-brand-bright" />
        </button>

        <div className="ml-1 flex items-center gap-2 pl-1 sm:pl-2">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-app-mint text-sm font-bold text-brand">
            {displayName.slice(0, 1).toUpperCase()}
          </span>
          <div className="hidden min-w-0 text-left sm:block">
            <Text
              size="sm"
              weight="semibold"
              className="max-w-32 truncate leading-tight text-slate-800"
            >
              {displayName}
            </Text>
            <Text size="xs" className="mt-0.5 leading-none text-slate-400">
              Administrator
            </Text>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
