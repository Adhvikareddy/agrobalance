import React from 'react'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import CropAwarenessClient from './CropAwarenessClient'

export default async function CropAwarenessPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const session = await getSession()
  const user = session!.user

  const whereClause: any = {}
  // Consumers and farmers strictly only see APPROVED content
  if (user.role === 'CONSUMER' || user.role === 'FARMER') {
    whereClause.reviewStatus = 'APPROVED'
  }

  const [cropInfos, crops] = await Promise.all([
    prisma.cropInfo.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        crop: true,
        season: true,
        enteredBy: { select: { id: true, name: true, role: true } },
        reviewer: { select: { id: true, name: true, role: true } },
      },
    }),
    prisma.crop.findMany({
      where: { isActive: true },
      orderBy: { nameEn: 'asc' },
      select: { id: true, nameEn: true, nameTe: true, category: true },
    }),
  ])

  return (
    <CropAwarenessClient
      initialCropInfos={cropInfos as any}
      availableCrops={crops}
      currentRole={user.role}
      locale={locale}
    />
  )
}
