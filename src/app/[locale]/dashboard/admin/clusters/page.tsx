import React from 'react'
import prisma from '@/lib/prisma'
import ClustersClient from './ClustersClient'

export default async function ClustersPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const clusters = await prisma.villageCluster.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: {
          farmers: true,
          coordinators: true,
        },
      },
    },
  })

  return <ClustersClient initialClusters={clusters} locale={locale} />
}

