import { NavLink, useNavigate } from 'react-router-dom'
import {
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  HandCoins,
  LayoutDashboard,
  LogOut,
  TrendingUp,
  Users,
  WalletCards,
  X,
  type LucideIcon,
} from 'lucide-react'
import hamroSamuhLogo from '@/assets/hamro-samuh-logo.svg'
import sidebarBackground from '@/assets/size.png'
import { routes } from '@/config/routes'
import { useAuth } from '@/providers/auth-provider'
import { Text } from '@/components/ui/text'

type NavItem = {
  label: string
  icon: LucideIcon
  path: string
}

const navigation: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, path: routes.dashboard },
  { label: 'Members', icon: Users, path: routes.members },
  { label: 'Savings', icon: WalletCards, path: routes.savings },
  { label: 'Loans', icon: HandCoins, path: routes.loans },
  { label: 'Investment', icon: TrendingUp, path: routes.investment },
  { label: 'Profit & Loss', icon: ChartNoAxesCombined, path: routes.profitAndLoss },
]

type SidebarProps = {
  isMobileMenuOpen: boolean
  isCollapsed: boolean
  onMobileMenuClose: () => void
  onToggleCollapse: () => void
}

export function Sidebar({
  isMobileMenuOpen,
  isCollapsed,
  onMobileMenuClose,
  onToggleCollapse,
}: SidebarProps) {
  const navigate = useNavigate()
  const { signOut } = useAuth()

  return (
    <>
      {isMobileMenuOpen && (
        <button
          className="fixed inset-0 z-30 bg-samuh-sidebar-navy/40 lg:hidden"
          aria-label="Close navigation menu"
          onClick={onMobileMenuClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-svh w-[276px] flex-col overflow-visible rounded-r-2xl bg-samuh-teal text-white shadow-[5px_0_18px_rgba(0,70,40,.12)] transition-[transform,width] duration-200 lg:translate-x-0 ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isCollapsed ? 'lg:w-[84px]' : 'lg:w-[276px]'}`}
      >
        <img
          src={sidebarBackground}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full rounded-r-2xl object-cover"
        />
        <div className={`relative z-10 flex h-[92px] items-center px-5 ${isCollapsed ? 'lg:justify-center lg:px-3' : ''}`}>
          <div className={`grid size-12 shrink-0 place-items-center rounded-2xl bg-white shadow-sm ${isCollapsed ? 'lg:size-10' : ''}`}>
            <img src={hamroSamuhLogo} alt="Hamro Samuh" className={`${isCollapsed ? 'lg:size-8' : 'size-9'} object-contain`} />
          </div>
          <div className={`ml-3 overflow-hidden whitespace-nowrap transition-[opacity,margin,width] ${isCollapsed ? 'lg:ml-0 lg:w-0 lg:opacity-0' : 'opacity-100'}`}>
            <Text as="strong" size="base" weight="extrabold" leading="tight" className="block tracking-tight text-white">HAMRO SAMUH</Text>
            <Text size="xs" weight="regular" className="text-white/80">Together we grow</Text>
          </div>
          <button className="ml-auto text-white lg:hidden" onClick={onMobileMenuClose} aria-label="Close menu">
            <X className="size-5" />
          </button>
        </div>

        <nav className="relative z-10 flex-1 space-y-2 px-3 py-4" aria-label="Main navigation">
          {navigation.map(({ label, icon: Icon, path }) => (
            <NavLink
              key={path}
              to={path}
              title={isCollapsed ? label : undefined}
              onClick={onMobileMenuClose}
              className={({ isActive }) =>
                `flex h-11 w-full items-center rounded-xl px-3 text-left text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-samuh-green-light text-white shadow-[0_7px_14px_rgba(0,30,14,.2)]'
                    : 'text-samuh-green-pale hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="size-5 shrink-0" />
              <Text as="span" size="sm" weight="semibold" className={`ml-3 whitespace-nowrap transition-opacity ${isCollapsed ? 'lg:opacity-0' : 'opacity-100'}`}>{label}</Text>
            </NavLink>
          ))}
        </nav>

        <div className="relative z-10 mt-auto p-3">
          <button className="mb-2 flex h-[52px] w-full items-center rounded-xl bg-samuh-green px-3 text-left text-sm hover:bg-samuh-green-light" title={isCollapsed ? 'Admin profile' : undefined}>
            <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-lg font-bold text-samuh-green">●</div>
            <span className={`ml-3 whitespace-nowrap transition-opacity ${isCollapsed ? 'lg:opacity-0' : 'opacity-100'}`}>
              <Text as="span" size="sm" weight="regular" className={`ml-3 whitespace-nowrap transition-opacity ${isCollapsed ? 'lg:opacity-0' : 'opacity-100'}`}>
                <Text as="strong" size="sm" weight="bold" leading="tight" className="block">Admin</Text>
                <Text as="small" size="xs" weight="regular" className="block text-white/75">Administrator</Text>
              </Text>
            </span>
            {!isCollapsed && <ChevronRight className="ml-auto size-4 rotate-90" />}
          </button>
          <button
            className="flex h-10 w-full items-center rounded-lg px-3 text-sm font-semibold text-white/90 hover:bg-white/10"
            title={isCollapsed ? 'Logout' : undefined}
            onClick={async () => {
              await signOut()
              navigate(routes.login, { replace: true })
            }}
          >
            <LogOut className="size-5 shrink-0" />
            <Text as="span" size="sm" weight="semibold" className={`ml-3 whitespace-nowrap transition-opacity ${isCollapsed ? 'lg:opacity-0' : 'opacity-100'}`}>Logout</Text>
          </button>
        </div>

        <button
          className="absolute top-6 -right-3 z-20 hidden size-8 place-items-center rounded-full border border-samuh-border bg-white text-samuh-muted shadow-md lg:grid"
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
        </button>
      </aside>
    </>
  )
}
