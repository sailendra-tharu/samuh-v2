import { Bell, CircleHelp, Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { routes } from '@/config/routes'

type HeaderProps = {
  onOpenMobileMenu: () => void
}

const pageTitles: Record<string, string> = {
  [routes.dashboard]: 'Dashboard',
  [routes.members]: 'Members',
  [routes.savings]: 'Savings',
  [routes.loans]: 'Loans',
  [routes.investment]: 'Investment',
  [routes.profitAndLoss]: 'Profit & Loss',
}

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const location = useLocation()
  const activeItem = pageTitles[location.pathname] ?? 'Dashboard'

  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-samuh-border bg-white/70 px-4 shadow-[0_1px_10px_rgba(23,70,46,.04)] backdrop-blur-md sm:px-7">
      <div className="flex items-center gap-3">
        <button
          className="grid size-10 place-items-center rounded-xl border border-white/70 bg-white/60 text-samuh-dark-green shadow-sm hover:bg-white lg:hidden"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </button>
        <div>
          <p className="text-xs text-samuh-muted">Overview</p>
          <h1 className="text-lg font-bold text-samuh-navy">{activeItem}</h1>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          className="grid size-10 place-items-center rounded-xl border border-white/70 bg-white/60 text-samuh-muted shadow-sm hover:bg-white"
          aria-label="Help"
        >
          <CircleHelp className="size-5" />
        </button>
        <button
          className="relative grid size-10 place-items-center rounded-xl border border-white/70 bg-white/60 text-samuh-muted shadow-sm hover:bg-white"
          aria-label="Notifications"
        >
          <Bell className="size-5" />
          <span className="absolute top-2 right-2 size-2 rounded-full bg-samuh-green-light" />
        </button>
        <div className="hidden items-center gap-2 rounded-xl border border-white/70 bg-white/60 px-2 py-1.5 shadow-sm sm:flex">
          <div className="grid size-9 place-items-center rounded-full bg-samuh-green-pale text-sm font-bold text-samuh-green">AS</div>
          <div className="leading-tight">
            <strong className="block text-sm text-samuh-dark-green">Admin Samuh</strong>
            <span className="text-xs text-samuh-muted">Administrator</span>
          </div>
        </div>
      </div>
    </header>
  )
}
