import React from 'react'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import { getTranslations } from 'next-intl/server'
import StatusBadge from '@/components/ui/StatusBadge'

export default async function UsersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ role?: string }>
}) {
  const { locale } = await params
  const resolvedSearchParams = await searchParams
  const t = await getTranslations('nav')
  const tRoles = await getTranslations('roles')
  const tCommon = await getTranslations('common')

  const roleFilter = resolvedSearchParams?.role

  const users = await prisma.user.findMany({
    where: roleFilter ? { role: roleFilter as any } : undefined,
    orderBy: { createdAt: 'desc' },
    include: {
      farmer: { include: { cluster: true } },
      consumer: { include: { society: true } },
      coordinator: { include: { cluster: true } },
    },
  })

  const roles = [
    'ADMIN',
    'FARMER',
    'CONSUMER',
    'COORDINATOR',
    'INTERN',
    'REVIEWER',
    'GOVERNMENT_PARTNER',
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">{t('users')}</h1>
          <p className="text-gray-600 mt-1">
            {locale === 'te'
              ? 'సిస్టమ్‌లోని వినియోగదారులందరినీ నిర్వహించండి'
              : 'Manage all accounts across all 7 platform roles'}
          </p>
        </div>
        <Link
          href={`/${locale}/dashboard/admin/users/new`}
          className="btn-primary self-start sm:self-auto"
        >
          <span>➕</span> {locale === 'te' ? 'కొత్త యూజర్‌ను జోడించండి' : 'Add New User'}
        </Link>
      </div>

      {/* Role filter pills */}
      <div className="flex flex-wrap gap-2 pt-2">
        <Link
          href={`/${locale}/dashboard/admin/users`}
          className={`px-4 py-2 rounded-full text-base font-semibold border transition-colors ${
            !roleFilter
              ? 'bg-green-700 text-white border-green-700'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
          }`}
        >
          {tCommon('viewAll')} ({users.length})
        </Link>
        {roles.map((r) => (
          <Link
            key={r}
            href={`/${locale}/dashboard/admin/users?role=${r}`}
            className={`px-4 py-2 rounded-full text-base font-semibold border transition-colors ${
              roleFilter === r
                ? 'bg-green-700 text-white border-green-700'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
            }`}
          >
            {tRoles(r as any)}
          </Link>
        ))}
      </div>

      {/* Users table */}
      <div className="table-container">
        <table className="min-w-full divide-y-2 divide-gray-200 text-left text-base">
          <thead className="bg-gray-100 text-gray-800">
            <tr>
              <th className="px-6 py-4 font-bold">{tCommon('name')}</th>
              <th className="px-6 py-4 font-bold">{tCommon('phone')}</th>
              <th className="px-6 py-4 font-bold">{tCommon('status')}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'పాత్ర' : 'Role'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'వివరాలు' : 'Assignment'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {users.map((u) => {
              let assignment = '-'
              if (u.farmer) {
                assignment = `${u.farmer.cluster?.name || ''} (${u.farmer.totalLandAcres} ac)`
              } else if (u.consumer) {
                assignment = `${u.consumer.society?.name || ''} ${u.consumer.unitNumber ? `(${u.consumer.unitNumber})` : ''}`
              } else if (u.coordinator) {
                assignment = `${u.coordinator.cluster?.name || ''}`
              }

              return (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-bold text-gray-900">{u.name}</td>
                  <td className="px-6 py-4 text-gray-700">{u.phone}</td>
                  <td className="px-6 py-4">
                    <StatusBadge
                      status={u.isActive ? 'APPROVED' : 'FAILED'}
                      label={u.isActive ? tCommon('active') : tCommon('inactive')}
                    />
                  </td>
                  <td className="px-6 py-4">
                    <span className="badge badge-green font-semibold">
                      {tRoles(u.role as any)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{assignment}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

