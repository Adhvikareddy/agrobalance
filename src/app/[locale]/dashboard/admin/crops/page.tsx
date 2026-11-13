import React from 'react'
import prisma from '@/lib/prisma'
import CropsClient from './CropsClient'

export default async function CropsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const crops = await prisma.crop.findMany({
    where: { isActive: true },
    orderBy: { nameEn: 'asc' },
    include: {
      cropInfos: {
        where: { reviewStatus: 'APPROVED' },
      },
    },
  })

  return <CropsClient initialCrops={crops as any} locale={locale} />
}

