import React from 'react'
import prisma from '@/lib/prisma'
import SocietiesClient from './SocietiesClient'

export default async function SocietiesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const societies = await prisma.apartmentSociety.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: {
          consumers: true,
          deliveries: true,
        },
      },
    },
  })

  return <SocietiesClient initialSocieties={societies} locale={locale} />
}

