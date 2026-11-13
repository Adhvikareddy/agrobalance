import React from 'react'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import CropPlanNewClient from './CropPlanNewClient'

export default async function NewCropPlanPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const session = await getSession()
  const user = session!.user

  // Find coordinator
  const coordinator = await prisma.coordinator.findUnique({
    where: { userId: user.id },
  })

  const whereClause = coordinator ? { coordinatorId: coordinator.id } : {}

  const [farmers, crops, seasons] = await Promise.all([
    prisma.farmer.findMany({
      where: whereClause,
      include: { user: true, cluster: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.crop.findMany({
      where: { isActive: true },
      orderBy: { nameEn: 'asc' },
    }),
    prisma.season.findMany({
      where: { status: { in: ['PLANNING', 'SOWING', 'GROWING'] } },
      orderBy: { startDate: 'desc' },
    }),
  ])

  const formattedFarmers = farmers.map((f) => ({
    id: f.id,
    name: f.user.name,
    clusterId: f.clusterId,
    clusterName: f.cluster.name,
    totalLandAcres: f.totalLandAcres,
  }))

  const formattedCrops = crops.map((c) => ({
    id: c.id,
    name: locale === 'te' ? `${c.nameTe} (${c.nameEn})` : `${c.nameEn} (${c.nameTe})`,
    typicalYieldPerAcre: c.typicalYieldPerAcre,
    typicalGrowingDays: c.typicalGrowingDays,
  }))

  const formattedSeasons = seasons.map((s) => ({
    id: s.id,
    name: s.name,
  }))

  return (
    <CropPlanNewClient
      locale={locale}
      farmers={formattedFarmers}
      crops={formattedCrops}
      seasons={formattedSeasons}
    />
  )
}

