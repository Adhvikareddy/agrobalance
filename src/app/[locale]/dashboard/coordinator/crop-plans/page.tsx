import React from 'react'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import CropPlansListClient from './CropPlansListClient'

export default async function CropPlansPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const session = await getSession()
  const user = session!.user

  const coordinator = await prisma.coordinator.findUnique({
    where: { userId: user.id },
  })

  const whereClause = coordinator ? { farmer: { coordinatorId: coordinator.id } } : {}

  const plans = await prisma.farmerCropPlan.findMany({
    where: whereClause,
    orderBy: { createdAt: 'desc' },
    include: {
      farmer: { include: { user: true, cluster: true } },
      crop: true,
      season: true,
    },
  })

  const formatted = plans.map((p) => ({
    id: p.id,
    acres: p.acres,
    expectedYieldKg: p.expectedYieldKg,
    actualYieldKg: p.actualYieldKg,
    status: p.status,
    plantedAt: p.plantedAt ? p.plantedAt.toISOString() : null,
    expectedHarvestDate: p.expectedHarvestDate ? p.expectedHarvestDate.toISOString() : null,
    harvestedAt: p.harvestedAt ? p.harvestedAt.toISOString() : null,
    wasSuggested: p.wasSuggested,
    followedSuggestion: p.followedSuggestion,
    farmer: {
      user: { name: p.farmer.user.name, phone: p.farmer.user.phone },
      cluster: { name: p.farmer.cluster.name },
    },
    crop: {
      nameEn: p.crop.nameEn,
      nameTe: p.crop.nameTe,
    },
    season: {
      name: p.season.name,
    },
  }))

  return <CropPlansListClient initialPlans={formatted} locale={locale} />
}

