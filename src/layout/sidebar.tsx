import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  ChartNoAxesCombined,
  CircleUserRound,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  Settings,
  TrendingUp,
  UsersRound,
  Wallet,
  X,
} from "lucide-react";

import logo from "@/assets/logo.webp";
import sidebarBackground from "@/assets/sidebar.webp";
import { useAuth } from "@/provider/useAuth";
import { Button } from "@/components/button";
import Text from "@/components/text";
import { canAccess, isAdministrator, type PermissionModule } from "@/lib/permissions";

function GenerateIcon({ size = 18, strokeWidth = 2.2 }: { size?: number; strokeWidth?: number }) {
  return (
    <span
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      <RefreshCw
        className="absolute inset-0 size-full"
        strokeWidth={strokeWidth}
        aria-hidden="true"
      />
      <Settings
        className="relative size-[55%] fill-current"
        strokeWidth={strokeWidth}
        aria-hidden="true"
      />
    </span>
  );
}

const navigationItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard", module: "dashboard" },
  { label: "Members", icon: UsersRound, path: "/members", module: "members" },
  { label: "Savings", icon: Wallet, path: "/savings", module: "savings" },
  { label: "Loans", icon: CreditCard, path: "/loans", module: "loans" },
  { label: "Investment", icon: TrendingUp, path: "/investment", module: "investment" },
  { label: "Profit & Loss", icon: ChartNoAxesCombined, path: "/profit-loss", module: "profit-loss" },
  { label: "Account", icon: CircleUserRound, path: "/account", module: "account" },
  { label: "Generate", icon: GenerateIcon, path: "/generate", module: "generate" },
];

interface SidebarProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

function Sidebar({ isOpen, onOpenChange }: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [activeItem, setActiveItem] = useState("Dashboard");
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [accountExpanded, setAccountExpanded] = useState(() =>
    location.pathname.startsWith("/account"),
  );

  const name = typeof user?.name === "string" ? user.name.trim() : "";
  const email = typeof user?.email === "string" ? user.email.trim() : "";
  const profileName = name || email.split("@")[0] || "Admin";
  const adminName = profileName.charAt(0).toUpperCase() + profileName.slice(1);

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <Button
          type="button"
          variant="ghost"
          aria-label="Close navigation menu"
          onClick={() => onOpenChange(false)}
          className="fixed inset-0 z-30 h-full w-full rounded-none p-0 text-transparent md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          backgroundImage: `url(${sidebarBackground})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
        className={`fixed inset-y-0 left-0 z-40 flex h-svh w-[248px] max-w-[calc(100vw-48px)] flex-col overflow-hidden rounded-none px-3 py-4 text-white duration-300 md:sticky md:top-0 md:z-40 md:max-w-none md:shrink-0 md:translate-x-0 md:overflow-visible md:shadow-none ${
          isCollapsed ? "md:w-[76px]" : "md:w-[248px]"
        } ${
          isOpen ? "visible translate-x-0" : "invisible -translate-x-full pointer-events-none"
        } md:pointer-events-auto md:visible md:translate-x-0`}
      >
        {/* Collapse / Expand Button */}
        <Button
          type="button"
          variant="ghost"
          onClick={() => setIsCollapsed((collapsed) => !collapsed)}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!isCollapsed}
          className={`absolute -right-4 top-5 z-[60] hidden h-8 w-8 items-center justify-center rounded-full bg-white p-0 leading-none text-emerald-800 shadow-lg hover:bg-emerald-50 xl:flex ${
            isOpen ? "!hidden" : ""
          }`}
          style={{ borderRadius: "9999px" }}
        >
          {isCollapsed ? (
            <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={2.5} />
          ) : (
            <ChevronLeft aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={2.5} />
          )}
        </Button>

        {/* Logo and Brand */}
        <div
          className={`flex items-center gap-3 px-2 pb-8 pt-1 ${
            isCollapsed ? "md:justify-center md:px-0" : ""
          }`}
        >
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-white shadow-sm">
            <img
              className="size-9 object-contain"
              src={logo}
              alt="Hamro Samuh logo"
              width={36}
              height={36}
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </div>

          <div className={`min-w-0 ${isCollapsed ? "md:hidden" : ""}`}>
            <Text size="sm" weight="bold" className="truncate tracking-wide">
              HAMRO SAMUH
            </Text>
            <Text size="xs" className="text-left text-emerald-100">
              Together we grow
            </Text>
          </div>

          {/* Mobile Close Button */}
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
            aria-label="Close navigation menu"
            className="ml-auto size-8 rounded-full p-0 text-white/80 hover:bg-white/10 md:hidden"
          >
            <X size={18} />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex flex-1 flex-col gap-1" aria-label="Main navigation">
          {navigationItems
            .filter(({ module }) => canAccess(user, module as PermissionModule, "view"))
            .map(({ label, icon: Icon, path }) => {
            const isAccountItem = label === "Account";
            const isAccountActive = location.pathname.startsWith("/account");
            const isActive = path
              ? location.pathname === path ||
                (path === "/members" && location.pathname.startsWith("/members/")) ||
                (path === "/savings" && location.pathname.startsWith("/savings/")) ||
                (path === "/loans" && location.pathname.startsWith("/loans/")) ||
                (isAccountItem && isAccountActive)
              : activeItem === label;

            return (
              <div key={label}>
                <Button
                  type="button"
                  variant="ghost"
                  title={isCollapsed ? label : undefined}
                  onClick={() => {
                    setActiveItem(label);
                    if (isAccountItem) {
                      setAccountExpanded((expanded) => !expanded);
                      navigate("/account");
                    } else if (path) {
                      navigate(path);
                    }
                    onOpenChange(false);
                  }}
                  aria-current={isActive ? "page" : undefined}
                  aria-expanded={isAccountItem ? accountExpanded : undefined}
                  className={`min-h-11 w-full justify-start gap-3 rounded-xl px-3 text-sm font-medium transition ${
                    isCollapsed ? "md:justify-center md:px-0" : ""
                  } ${
                    isActive
                      ? "!bg-emerald-500 !text-white shadow-md"
                      : "text-emerald-50/85 hover:!bg-white/10"
                  }`}
                >
                  <Icon size={18} strokeWidth={2.2} />

                  <Text size="sm" weight="medium" className={isCollapsed ? "md:hidden" : ""}>
                    {label}
                  </Text>
                  {isAccountItem && !isCollapsed && (
                    accountExpanded ? (
                      <ChevronDown className="ml-auto size-4" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="ml-auto size-4" aria-hidden="true" />
                    )
                  )}
                </Button>
                {isAccountItem && !isCollapsed && accountExpanded && (
                  <div className="ml-7 mt-1 flex flex-col gap-1 border-l border-white/20 pl-3">
                    {[
                      { label: "My Account", path: "/account" },
                      { label: "Samuh Account", path: "/account/samuh" },
                      ...(isAdministrator(user)
                        ? [{ label: "Settings", path: "/account/settings" }]
                        : []),
                    ].map((item) => {
                      const childIsActive = location.pathname === item.path;
                      return (
                        <Button
                          key={item.path}
                          type="button"
                          variant="ghost"
                          onClick={() => {
                            setAccountExpanded(true);
                            navigate(item.path);
                            onOpenChange(false);
                          }}
                          aria-current={childIsActive ? "page" : undefined}
                          className={`min-h-9 justify-start rounded-lg px-3 text-xs font-medium ${
                            childIsActive
                              ? "!bg-white/15 !text-white"
                              : "text-emerald-50/80 hover:!bg-white/10"
                          }`}
                        >
                          {item.label}
                        </Button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
            })}
        </nav>

        {/* User Profile and Logout */}
        <div className="mt-auto border-t border-white/15 pt-4">
          <div
            className={`flex items-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 ${
              isCollapsed ? "md:justify-center md:px-0" : ""
            }`}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-emerald-700">
              <Text size="sm" weight="bold">
                {adminName.slice(0, 1).toUpperCase()}
              </Text>
            </span>

            <span className={`min-w-0 flex-1 text-left ${isCollapsed ? "md:hidden" : ""}`}>
              <Text size="sm" weight="semibold" className="truncate">
                {adminName}
              </Text>
            </span>
          </div>

          {/* Logout */}
          <Button
            type="button"
            variant="ghost"
            onClick={logout}
            title={isCollapsed ? "Log out" : undefined}
            className={`mt-2 min-h-10 w-full justify-start gap-3 rounded-lg px-3 text-sm !bg-red-600 text-white hover:!bg-red-700 ${
              isCollapsed ? "md:justify-center md:px-0" : ""
            }`}
          >
            <LogOut size={17} />

            <Text size="sm" className={isCollapsed ? "md:hidden" : ""}>
              Log out
            </Text>
          </Button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
