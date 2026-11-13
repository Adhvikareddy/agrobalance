import React, { use } from 'react'
import DashboardLayout from '@/components/layout/DashboardLayout'

export default function DashLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  return <DashboardLayout locale={locale}>{children}</DashboardLayout>
}
