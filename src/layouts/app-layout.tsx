import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import outletBackground from '../assets/background.png'
import { Sidebar } from './sidebar'
import { Header } from './header'

export function AppLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)

  return (
    <div className="min-h-svh bg-samuh-app-bg font-[Inter] text-samuh-navy">
      <Sidebar
        isMobileMenuOpen={isMobileMenuOpen}
        isCollapsed={isCollapsed}
        onMobileMenuClose={() => setIsMobileMenuOpen(false)}
        onToggleCollapse={() => setIsCollapsed((collapsed) => !collapsed)}
      />

      <div
        className={`min-h-svh bg-cover bg-top bg-no-repeat transition-[margin] duration-200 ${isCollapsed ? 'lg:ml-[84px]' : 'lg:ml-[276px]'}`}
        style={{ backgroundImage: `url(${outletBackground})` }}
      >
        <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />

        <main className="min-h-[calc(100svh-5rem)] p-4 sm:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
