import React from 'react'
import { redirect } from 'next/navigation'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import CoordinatorFarmerForm from './CoordinatorFarmerForm'

export default async function NewFarmerPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const session = await getSession()
  const user = session!.user

  // Find coordinator record or first coordinator if admin
  let coordinator = await prisma.coordinator.findUnique({
    where: { userId: user.id },
    include: { cluster: true },
  })

  if (!coordinator) {
    // If admin is viewing, use first coordinator
    coordinator = await prisma.coordinator.findFirst({
      include: { cluster: true },
    })
  }

  if (!coordinator) {
    redirect(`/${locale}/dashboard/admin/users/new`)
  }

  const crops = await prisma.crop.findMany({
    where: { isActive: true },
    select: { id: true, nameEn: true, nameTe: true },
    orderBy: { nameEn: 'asc' },
  })

  const formattedCrops = crops.map((c) => ({
    id: c.id,
    name: locale === 'te' ? `${c.nameTe} (${c.nameEn})` : `${c.nameEn} (${c.nameTe})`,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">
          {locale === 'te' ? 'రైతు తరపున నమోదు (కోఆర్డినేటర్)' : 'Register Farmer on their Behalf'}
        </h1>
        <p className="text-gray-600 mt-1">
          {locale === 'te'
            ? 'డిజిటల్ పరిజ్ఞానం తక్కువగా ఉన్న రైతుల కోసం సమన్వయకర్త నేరుగా వివరాలు మరియు సమ్మతిని నమోదు చేస్తారు'
            : 'Coordinator enters land, soil, water, and recorded consent for farmers'}
        </p>
      </div>

      <CoordinatorFarmerForm
        locale={locale}
        clusterId={coordinator.clusterId}
        clusterName={coordinator.cluster.name}
        coordinatorId={coordinator.id}
        crops={formattedCrops}
      />
    </div>
  )
}

