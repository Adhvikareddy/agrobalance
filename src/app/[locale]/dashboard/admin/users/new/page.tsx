import React from 'react'
import prisma from '@/lib/prisma'
import UserFormClient from './UserFormClient'

export default async function NewUserPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const [clusters, coordinators, societies] = await Promise.all([
    prisma.villageCluster.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, mandal: true },
    }),
    prisma.coordinator.findMany({
      include: { user: true, cluster: true },
    }),
    prisma.apartmentSociety.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, area: true },
    }),
  ])

  const clusterOptions = clusters.map((c) => ({
    value: c.id,
    label: `${c.name} (${c.mandal})`,
  }))

  const coordinatorOptions = coordinators.map((c) => ({
    value: c.id,
    label: `${c.user.name} - ${c.cluster.name}`,
  }))

  const societyOptions = societies.map((s) => ({
    value: s.id,
    label: `${s.name} (${s.area})`,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">
          {locale === 'te' ? 'కొత్త వినియోగదారుడిని జోడించండి' : 'Register New User'}
        </h1>
        <p className="text-gray-600 mt-1">
          {locale === 'te'
            ? 'రైతు, సమన్వయకర్త, వినియోగదారుడు, ఇంటర్న్ లేదా సమీక్షకుడిని సిస్టమ్‌లో నమోదు చేయండి'
            : 'Register a Farmer, Coordinator, Consumer, Intern, Reviewer, or Government Partner'}
        </p>
      </div>

      <UserFormClient
        locale={locale}
        clusters={clusterOptions}
        coordinators={coordinatorOptions}
        societies={societyOptions}
      />
    </div>
  )
}

