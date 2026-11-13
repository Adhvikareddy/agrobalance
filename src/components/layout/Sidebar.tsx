'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'

interface SidebarProps {
  role: string
  locale: string
  isOpen: boolean
  onClose: () => void
}

interface NavItem {
  href: string
  labelKey: string
  icon: string
}

export default function Sidebar({ role, locale, isOpen, onClose }: SidebarProps) {
  const pathname = usePathname()
  const t = useTranslations('nav')
  const tCommon = useTranslations('common')

  const base = `/${locale}/dashboard`

  const getNavItems = (): NavItem[] => {
    switch (role) {
      case 'ADMIN':
        return [
          { href: base, labelKey: 'dashboard', icon: '📊' },
          { href: `${base}/admin/users`, labelKey: 'users', icon: '👥' },
          { href: `${base}/admin/seasons`, labelKey: 'seasons', icon: '📅' },
          { href: `${base}/admin/crops`, labelKey: 'crops', icon: '🌱' },
          { href: `${base}/admin/clusters`, labelKey: 'clusters', icon: '🏡' },
          { href: `${base}/admin/societies`, labelKey: 'societies', icon: '🏢' },
          { href: `${base}/admin/schemes`, labelKey: 'schemes', icon: '📜' },
          { href: `${base}/crop-suggestions`, labelKey: 'cropSuggestions', icon: '💡' },
          { href: `${base}/crop-awareness`, labelKey: 'cropAwareness', icon: '📖' },
          { href: `${base}/deliveries`, labelKey: 'deliveries', icon: '🏷️' },
          { href: `${base}/admin/settings`, labelKey: 'settings', icon: '⚙️' },
          { href: `${base}/pilot-report`, labelKey: 'pilotReport', icon: '📈' },
        ]

      case 'COORDINATOR':
        return [
          { href: base, labelKey: 'dashboard', icon: '📊' },
          { href: `${base}/coordinator/farmers`, labelKey: 'myFarmers', icon: '👨‍🌾' },
          { href: `${base}/coordinator/crop-plans`, labelKey: 'cropPlans', icon: '📋' },
          { href: `${base}/crop-suggestions`, labelKey: 'cropSuggestions', icon: '💡' },
          { href: `${base}/deliveries`, labelKey: 'deliveries', icon: '🏷️' },
          { href: `${base}/pilot-report`, labelKey: 'pilotReport', icon: '📈' },
        ]

      case 'FARMER':
        return [
          { href: base, labelKey: 'dashboard', icon: '📊' },
          { href: `${base}/farmer/crop-plans`, labelKey: 'cropPlans', icon: '🌱' },
          { href: `${base}/farmer/where-my-crop-went`, labelKey: 'whereMyCropWent', icon: '🏢' },
          { href: `${base}/farmer/families-reached`, labelKey: 'familiesReached', icon: '🤝' },
          { href: `${base}/farmer/season-summary`, labelKey: 'seasonSummary', icon: '📜' },
          { href: `${base}/farmer/schemes`, labelKey: 'schemes', icon: '🏛️' },
        ]

      case 'CONSUMER':
        return [
          { href: base, labelKey: 'dashboard', icon: '📊' },
          { href: `${base}/consumer/needs`, labelKey: 'demandRequests', icon: '🛒' },
          { href: `${base}/consumer/harvest-this-week`, labelKey: 'harvestThisWeek', icon: '🧺' },
          { href: `${base}/consumer/my-farms`, labelKey: 'myFarms', icon: '🏡' },
          { href: `${base}/consumer/crop-journey`, labelKey: 'cropJourney', icon: '🌱' },
          { href: `${base}/consumer/harvest-alerts`, labelKey: 'harvestAlerts', icon: '🔔' },
          { href: `${base}/crop-awareness`, labelKey: 'cropAwareness', icon: '📖' },
        ]

      case 'INTERN':
        return [
          { href: base, labelKey: 'dashboard', icon: '📊' },
          { href: `${base}/crop-suggestions`, labelKey: 'cropSuggestions', icon: '💡' },
          { href: `${base}/crop-awareness`, labelKey: 'cropAwareness', icon: '📖' },
        ]

      case 'REVIEWER':
        return [
          { href: base, labelKey: 'dashboard', icon: '📊' },
          { href: `${base}/crop-suggestions`, labelKey: 'cropSuggestions', icon: '✅' },
          { href: `${base}/crop-awareness`, labelKey: 'cropAwareness', icon: '📖' },
        ]

      case 'GOVERNMENT_PARTNER':
        return [
          { href: base, labelKey: 'dashboard', icon: '📊' },
          { href: `${base}/admin/clusters`, labelKey: 'clusters', icon: '🏡' },
          { href: `${base}/admin/schemes`, labelKey: 'schemes', icon: '📜' },
          { href: `${base}/pilot-report`, labelKey: 'pilotReport', icon: '📈' },
        ]

      default:
        return [{ href: base, labelKey: 'dashboard', icon: '📊' }]
    }
  }

  const navItems = getNavItems()

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      window.location.href = `/${locale}/auth/login`
    } catch {
      window.location.href = `/${locale}/auth/login`
    }
  }

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-green-900 text-white flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-6 border-b border-green-800 flex items-center justify-between">
          <Link href={base} className="flex items-center gap-3">
            <span className="text-3xl">🌾</span>
            <div>
              <h1 className="text-2xl font-black tracking-wide text-white">AgroBalance</h1>
              <p className="text-xs text-green-200">
                {locale === 'te' ? 'సమతుల్య వ్యవసాయం' : 'Balanced Agriculture'}
              </p>
            </div>
          </Link>
          <button
            type="button"
            className="lg:hidden text-white text-2xl p-1"
            onClick={onClose}
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-lg font-medium transition-colors ${
                  isActive
                    ? 'bg-green-700 text-white shadow-sm'
                    : 'text-green-100 hover:bg-green-800 hover:text-white'
                }`}
              >
                <span className="text-2xl">{item.icon}</span>
                <span>{t(item.labelKey as any)}</span>
              </Link>
            )
          })}
        </nav>

        {/* Bottom logout */}
        <div className="p-4 border-t border-green-800">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-lg font-semibold bg-green-950 hover:bg-red-800 text-white transition-colors"
          >
            <span>🚪</span>
            <span>{tCommon('logout')}</span>
          </button>
        </div>
      </aside>
    </>
  )
}

