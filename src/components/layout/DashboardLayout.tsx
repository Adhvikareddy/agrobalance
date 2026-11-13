import React from 'react'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import DashboardLayoutClient from './DashboardLayoutClient'

interface DashboardLayoutProps {
  locale: string
  children: React.ReactNode
}

export default async function DashboardLayout({
  locale,
  children,
}: DashboardLayoutProps) {
  const session = await getSession()

  if (!session?.user) {
    redirect(`/${locale}/auth/login`)
  }

  return (
    <DashboardLayoutClient user={session.user} locale={locale}>
      {children}
    </DashboardLayoutClient>
  )
}

