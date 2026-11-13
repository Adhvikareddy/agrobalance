'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'

interface HeaderProps {
  user: {
    id: string
    name: string
    role: string
    language: string
  }
  locale: string
  onToggleSidebar: () => void
  unreadCount?: number
}

export default function Header({
  user,
  locale,
  onToggleSidebar,
  unreadCount = 0,
}: HeaderProps) {
  const pathname = usePathname()
  const tRoles = useTranslations('roles')
  const tCommon = useTranslations('common')

  const otherLocale = locale === 'en' ? 'te' : 'en'

  // Replace current locale prefix with otherLocale in current path
  const targetPath = pathname.replace(`/${locale}`, `/${otherLocale}`)

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30 px-4 sm:px-6 py-3.5 flex items-center justify-between shadow-xs">
      {/* Left: Mobile hamburger & breadcrumbs */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500"
          aria-label="Toggle navigation"
        >
          <span className="text-2xl">☰</span>
        </button>

        <div className="hidden sm:block">
          <span className="text-sm font-semibold uppercase tracking-wider text-green-800 bg-green-50 px-2.5 py-1 rounded-md border border-green-200">
            {tRoles(user.role as any)}
          </span>
        </div>
      </div>

      {/* Right: Notification Bell, Language Toggle, User Name */}
      <div className="flex items-center gap-3 sm:gap-5">
        {/* Language switcher */}
        <Link
          href={targetPath}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-base font-bold border-2 border-gray-300 hover:border-green-600 bg-gray-50 text-gray-800 transition-colors"
          title="Switch Language / భాషను మార్చండి"
        >
          <span>🌐</span>
          <span>{locale === 'en' ? 'తెలుగు' : 'English'}</span>
        </Link>

        {/* User Info */}
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-green-700 text-white flex items-center justify-center font-bold text-lg">
            {user.name ? user.name[0].toUpperCase() : 'U'}
          </div>
          <div className="hidden md:block text-left">
            <p className="text-base font-bold text-gray-900 leading-tight">{user.name}</p>
            <p className="text-xs text-gray-500">{tRoles(user.role as any)}</p>
          </div>
        </div>
      </div>
    </header>
  )
}

