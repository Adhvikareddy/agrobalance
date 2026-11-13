import React from 'react'
import prisma from '@/lib/prisma'
import NewCropAwarenessClient from './NewCropAwarenessClient'

export default async function NewCropAwarenessPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const crops = await prisma.crop.findMany({
    where: { isActive: true },
    orderBy: { nameEn: 'asc' },
  })

  const formattedCrops = crops.map((c) => ({
    id: c.id,
    name: locale === 'te' ? `${c.nameTe} (${c.nameEn})` : `${c.nameEn} (${c.nameTe})`,
  }))

  return <NewCropAwarenessClient crops={formattedCrops} locale={locale} />
}

