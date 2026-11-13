import React from 'react'
import prisma from '@/lib/prisma'
import SeasonsClient from './SeasonsClient'

export default async function SeasonsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const seasons = await prisma.season.findMany({
    orderBy: { startDate: 'desc' },
    include: {
      _count: {
        select: {
          cropPlans: true,
          needs: true,
          harvestLots: true,
        },
      },
    },
  })

  const formatted = seasons.map((s) => ({
    id: s.id,
    name: s.name,
    startDate: s.startDate.toISOString(),
    endDate: s.endDate.toISOString(),
    status: s.status,
    _count: s._count,
  }))

  return <SeasonsClient initialSeasons={formatted} locale={locale} />
}

