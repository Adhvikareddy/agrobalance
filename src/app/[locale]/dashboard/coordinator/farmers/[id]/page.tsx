import React from 'react'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import FarmerEditClient from './FarmerEditClient'

export default async function FarmerDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>
}) {
  const { locale, id } = await params
  const farmer = await prisma.farmer.findUnique({
    where: { id },
    include: {
      user: true,
      cluster: true,
    },
  })

  if (!farmer) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">
          {locale === 'te' ? 'రైతు వివరాలు & సమ్మతి నిర్వహణ' : 'Farmer Details & Consent Management'}
        </h1>
        <p className="text-gray-600 mt-1">
          {locale === 'te'
            ? 'రైతు భూమి, నేల, నీటి వివరాలు మరియు వినియోగదారులకు చూపించే అనుమతులను నిర్వహించండి'
            : 'Update landholding, soil, irrigation, and consent preferences for this farmer'}
        </p>
      </div>

      <FarmerEditClient farmer={farmer} locale={locale} />
    </div>
  )
}

