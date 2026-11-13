import React from 'react'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import ConsumerNeedsClient from './ConsumerNeedsClient'

export default async function ConsumerNeedsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const session = await getSession()
  const user = session!.user

  let consumer = await prisma.consumer.findUnique({
    where: { userId: user.id },
    include: { society: true },
  })

  if (!consumer) {
    consumer = await prisma.consumer.findFirst({
      include: { society: true },
    })
  }

  const activeSeason = await prisma.season.findFirst({
    where: { status: { in: ['PLANNING', 'SOWING', 'GROWING', 'HARVESTING'] } },
    orderBy: { startDate: 'desc' },
  })

  const crops = await prisma.crop.findMany({
    where: { isActive: true },
    orderBy: { nameEn: 'asc' },
  })

  const needs = consumer && activeSeason
    ? await prisma.consumerNeed.findMany({
        where: { consumerId: consumer.id, seasonId: activeSeason.id, isActive: true },
        include: { crop: true },
        orderBy: { createdAt: 'desc' },
      })
    : []

  const formattedCrops = crops.map((c) => ({
    id: c.id,
    name: locale === 'te' ? `${c.nameTe} (${c.nameEn})` : `${c.nameEn} (${c.nameTe})`,
    category: c.category,
  }))

  const formattedNeeds = needs.map((n) => ({
    id: n.id,
    cropId: n.cropId,
    quantityKgPerWeek: n.quantityKgPerWeek,
    notes: n.notes,
    crop: {
      id: n.crop.id,
      nameEn: n.crop.nameEn,
      nameTe: n.crop.nameTe,
      category: n.crop.category,
    },
  }))

  return (
    <ConsumerNeedsClient
      initialNeeds={formattedNeeds}
      crops={formattedCrops}
      activeSeasonId={activeSeason ? activeSeason.id : ''}
      societyName={consumer?.society.name || 'Gated Community'}
      locale={locale}
    />
  )
}

