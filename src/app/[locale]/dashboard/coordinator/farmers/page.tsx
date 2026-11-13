import React from 'react'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import AudioButton from '@/components/ui/AudioButton'

export default async function CoordinatorFarmersPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const session = await getSession()
  const user = session!.user

  // Find coordinator record
  const coordinator = await prisma.coordinator.findUnique({
    where: { userId: user.id },
    include: { cluster: true },
  })

  // If coordinator, only show their cluster's farmers; if admin, show all
  const whereClause = coordinator ? { coordinatorId: coordinator.id } : {}

  const farmers = await prisma.farmer.findMany({
    where: whereClause,
    orderBy: { createdAt: 'desc' },
    include: {
      user: true,
      cluster: true,
      cropPlans: { include: { crop: true } },
    },
  })

  const audioSummary =
    locale === 'te'
      ? `మీ క్లస్టర్‌లో మొత్తం ${farmers.length} మంది రైతులు నమోదయ్యారు. మీరు రైతుల తరపున వివరాలు నమోదు చేయవచ్చు మరియు వారి సమ్మతిని నిర్వహించవచ్చు.`
      : `You have ${farmers.length} farmers registered in your cluster. You can enter details on their behalf and update recorded consent.`

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {locale === 'te' ? 'నా పరిధిలోని రైతులు' : 'My Assigned Farmers'}
          </h1>
          <p className="text-gray-600 mt-1">
            {coordinator ? (
              <span>
                {locale === 'te' ? 'క్లస్టర్' : 'Cluster'}:{' '}
                <strong className="text-green-800">{coordinator.cluster.name}</strong> (
                {coordinator.cluster.mandal})
              </span>
            ) : (
              locale === 'te' ? 'రైతు ప్రొఫైళ్లు & రికార్డు సమ్మతి' : 'Farmer profiles and recorded consent'
            )}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <AudioButton
            textToSpeak={audioSummary}
            lang={locale as 'te' | 'en'}
            label={locale === 'te' ? 'సారాంశం వినండి' : 'Listen'}
          />
          <Link
            href={`/${locale}/dashboard/coordinator/farmers/new`}
            className="btn-primary"
          >
            <span>➕</span> {locale === 'te' ? 'రైతును నమోదు చేయండి' : 'Register Farmer'}
          </Link>
        </div>
      </div>

      {/* Info on coordinator role and low digital literacy assistance */}
      <div className="card bg-green-50 border border-green-200 p-4">
        <p className="text-sm text-green-900 leading-relaxed font-medium">
          {locale === 'te'
            ? 'గమనిక: రైతుల తరపున సమన్వయకర్త నేల, నీరు, భూమి మరియు పంట వివరాలను నమోదు చేస్తారు. రైతు అనుమతి పొందిన తర్వాత మాత్రమే వారి పేరు, ఫోటో లేదా ఖచ్చితమైన స్థానం వినియోగదారుల వైపు చూపబడుతుంది.'
            : 'Rule: Coordinators enter farmer data on their behalf for low digital literacy. A farmer’s name, photo or exact location is shown to consumers only with their recorded consent, which can be withdrawn at any time.'}
        </p>
      </div>

      {/* Farmers Table */}
      <div className="table-container">
        <table className="min-w-full divide-y-2 divide-gray-200 text-left text-base">
          <thead className="bg-gray-100 text-gray-800">
            <tr>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'రైతు పేరు' : 'Farmer Name'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'ఫోన్' : 'Phone'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'గ్రామం' : 'Village'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'భూమి (ఎకరాలు)' : 'Land (Acres)'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'నేల / నీరు' : 'Soil / Water'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'రికార్డు సమ్మతి' : 'Recorded Consent'}</th>
              <th className="px-6 py-4 font-bold">{locale === 'te' ? 'చర్యలు' : 'Action'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {farmers.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-gray-500 text-lg">
                  {locale === 'te'
                    ? 'ఈ క్లస్టర్‌లో రైతులు ఎవరూ నమోదు కాలేదు. పై బటన్ నొక్కి కొత్త రైతును నమోదు చేయండి.'
                    : 'No farmers registered yet. Click "Register Farmer" above to add one on their behalf.'}
                </td>
              </tr>
            ) : (
              farmers.map((f) => (
                <tr key={f.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-bold text-gray-900">{f.user.name}</td>
                  <td className="px-6 py-4 text-gray-700">{f.user.phone}</td>
                  <td className="px-6 py-4 text-gray-700">{f.village || f.cluster.name}</td>
                  <td className="px-6 py-4 font-semibold text-green-800">{f.totalLandAcres} ac</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    <div>{f.soilType || 'Soil not set'}</div>
                    <div className="text-xs text-gray-400">{f.waterAvailability || 'Water not set'}</div>
                  </td>
                  <td className="px-6 py-4 text-xs font-semibold">
                    <div className="flex flex-col gap-1">
                      <span className={f.consentName ? 'text-green-700' : 'text-gray-400'}>
                        {f.consentName ? '✓ Name Allowed' : '✗ Name Private'}
                      </span>
                      <span className={f.consentPhoto ? 'text-green-700' : 'text-gray-400'}>
                        {f.consentPhoto ? '✓ Photo Allowed' : '✗ Photo Private'}
                      </span>
                      <span className={f.consentLocation ? 'text-green-700' : 'text-gray-400'}>
                        {f.consentLocation ? '✓ Location Allowed' : '✗ Location Private'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Link
                      href={`/${locale}/dashboard/coordinator/farmers/${f.id}`}
                      className="btn-secondary btn-sm text-sm"
                    >
                      {locale === 'te' ? 'సవరించు' : 'Edit / Consent'}
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

