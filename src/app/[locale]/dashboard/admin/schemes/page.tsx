import React from 'react'
import prisma from '@/lib/prisma'
import SchemesClient from './SchemesClient'

export default async function SchemesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const schemes = await prisma.governmentScheme.findMany({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' },
    include: {
      matches: {
        include: {
          farmer: {
            include: {
              user: true,
              cluster: true,
            },
          },
        },
      },
    },
  })

  return <SchemesClient initialSchemes={schemes as any} locale={locale} />
}

