import React from 'react'
import prisma from '@/lib/prisma'
import NewLotClient from './NewLotClient'

export default async function NewLotPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const [farmers, crops, seasons, societies] = await Promise.all([
    prisma.farmer.findMany({
      include: { user: true, cluster: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.crop.findMany({
      where: { isActive: true },
      orderBy: { nameEn: 'asc' },
    }),
    prisma.season.findMany({
      where: { status: { in: ['PLANNING', 'SOWING', 'GROWING', 'HARVESTING'] } },
      orderBy: { startDate: 'desc' },
    }),
    prisma.apartmentSociety.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    }),
  ])

  const formattedFarmers = farmers.map((f) => ({
    id: f.id,
    name: `${f.user.name} (${f.cluster.name})`,
  }))

  const formattedCrops = crops.map((c) => ({
    id: c.id,
    name: locale === 'te' ? `${c.nameTe} (${c.nameEn})` : `${c.nameEn} (${c.nameTe})`,
  }))

  const formattedSeasons = seasons.map((s) => ({
    id: s.id,
    name: s.name,
  }))

  const formattedSocieties = societies.map((s) => ({
    id: s.id,
    name: `${s.name} (${s.area})`,
  }))

  return (
    <NewLotClient
      farmers={formattedFarmers}
      crops={formattedCrops}
      seasons={formattedSeasons}
      societies={formattedSocieties}
      locale={locale}
    />
  )
}

