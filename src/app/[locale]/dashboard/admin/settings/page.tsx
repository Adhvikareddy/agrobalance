import React from 'react'
import prisma from '@/lib/prisma'
import SettingsClient from './SettingsClient'

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const [systemSettings, areaSettings, clusters, societies] = await Promise.all([
    prisma.systemSetting.findMany({ orderBy: { key: 'asc' } }),
    prisma.areaSetting.findMany({ orderBy: { key: 'asc' } }),
    prisma.villageCluster.findMany({ select: { id: true, name: true } }),
    prisma.apartmentSociety.findMany({ select: { id: true, name: true, area: true } }),
  ])

  return (
    <SettingsClient
      initialSystemSettings={systemSettings}
      initialAreaSettings={areaSettings}
      clusters={clusters}
      societies={societies}
      locale={locale}
    />
  )
}

