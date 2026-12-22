import { Bell, ChevronDown, Menu } from "lucide-react";
import { useLocation, useNavigate } from "react-router";

import { useAuth } from "@/provider/useAuth";
import Text from "@/components/text";
import { Button } from "@/components/button";

const pageContent: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": {
    title: "Dashboard",
    subtitle: "Manage and monitor your group’s financial activity with ease.",
  },
  "/members": {
    title: "Members",
    subtitle: "View and manage your group members.",
  },
  "/savings": {
    title: "Savings",
    subtitle: "Track member contributions and savings balances.",
  },
  "/loans": {
    title: "Loans",
    subtitle: "Manage loan records, repayments, and outstanding balances.",
  },
  "/investment": {
    title: "Investments",
    subtitle: "Monitor investments and their returns.",
  },
  "/profit-loss": {
    title: "Profit & Loss",
    subtitle: "Review your group’s income, expenses, and financial results.",
  },
  "/generate": {
    title: "Generate",
    subtitle: "Create reports and documents for your group.",
  },
  "/account": {
    title: "Account",
    subtitle: "Manage your profile and account information.",
  },
};

interface HeaderProps {
  onOpenSidebar: () => void;
}

function Header({ onOpenSidebar }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const page =
    pageContent[location.pathname] ??
    (location.pathname.startsWith("/members/")
      ? { title: "Member Details", subtitle: "View member profile and group information." }
      : location.pathname.startsWith("/savings/")
        ? { title: "Saving Details", subtitle: "View and manage this savings record." }
        : location.pathname.startsWith("/loans/")
          ? { title: "Loan Details", subtitle: "View member loans and repayment history." }
          : {
              title: "Dashboard",
              subtitle: "Manage and monitor your group’s financial activity with ease.",
            });

  const name = typeof user?.name === "string" ? user.name.trim() : "";
  const email = typeof user?.email === "string" ? user.email.trim() : "";
  const profileName = name || email.split("@")[0] || "Admin Samuh";
  const displayName = profileName.charAt(0).toUpperCase() + profileName.slice(1);

  return (
    <header className="sticky top-0 z-10 flex h-20 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white px-4 shadow-[0_1px_0_rgba(15,23,42,0.04)] sm:px-6">
      <Button
        type="button"
        variant="primary"
        size="sm"
        onClick={onOpenSidebar}
        aria-label="Open navigation menu"
        className="mr-3 size-10 shrink-0 rounded-full bg-brand-accent p-0 text-white shadow-sm hover:bg-brand-accent md:hidden"
      >
        <Menu size={20} />
      </Button>

      <div className="min-w-0 flex-1 text-left">
        <Text size="xl" weight="bold" className="truncate leading-tight text-slate-900">
          {page.title}
        </Text>
        <Text size="xs" className="mt-1 truncate leading-tight text-slate-500 sm:text-sm">
          {page.subtitle}
        </Text>
      </div>

      <div className="flex shrink-0 items-center self-stretch">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label="Notifications"
          className="relative mr-3 size-12 rounded-lg p-0 text-slate-600 hover:bg-slate-100"
        >
          <Bell size={19} />
          <Text
            as="span"
            size="xs"
            weight="bold"
            className="absolute right-2.5 top-2.5 grid size-4 place-items-center rounded-full border-2 border-white bg-red-500 !text-[8px] leading-none text-white"
          >
            9
          </Text>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label="Open profile menu"
          onClick={() => navigate("/account")}
          className="flex h-10 items-center gap-3 rounded-none border-l border-slate-200 p-0 pl-4 text-left hover:bg-slate-50 sm:min-w-52 sm:pl-6"
        >
          <Text
            as="span"
            size="sm"
            weight="bold"
            className="grid size-10 shrink-0 place-items-center rounded-lg bg-app-mint text-brand"
          >
            {displayName.slice(0, 1).toUpperCase()}
          </Text>
          <div className="hidden min-w-0 text-left sm:block">
            <Text
              size="sm"
              weight="semibold"
              className="max-w-32 truncate leading-tight text-slate-800"
            >
              {displayName}
            </Text>
            <Text size="xs" className="mt-1 truncate leading-none text-slate-400">
              {email || "No email added"}
            </Text>
          </div>
          <ChevronDown
            aria-hidden="true"
            size={16}
            className="hidden shrink-0 text-slate-400 sm:block"
          />
        </Button>
      </div>
    </header>
  );
}

export default Header;
