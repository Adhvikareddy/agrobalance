import React from 'react'
import prisma from '@/lib/prisma'
import NewSuggestionClient from './NewSuggestionClient'

export default async function NewSuggestionPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const [farmers, crops, seasons] = await Promise.all([
    prisma.farmer.findMany({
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
    soilType: f.soilType || 'Red Soil',
    waterAvailability: f.waterAvailability || 'Borewell',
    lastSeasonCrop: f.lastSeasonCropId || '',
  }))

  const formattedCrops = crops.map((c) => ({
    id: c.id,
    name: locale === 'te' ? `${c.nameTe} (${c.nameEn})` : `${c.nameEn} (${c.nameTe})`,
  }))

  const formattedSeasons = seasons.map((s) => ({
    id: s.id,
    name: s.name,
  }))

  return (
    <NewSuggestionClient
      locale={locale}
      farmers={formattedFarmers}
      crops={formattedCrops}
      seasons={formattedSeasons}
    />
  )
}

