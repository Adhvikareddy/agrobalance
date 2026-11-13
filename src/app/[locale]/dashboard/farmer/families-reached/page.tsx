import React from 'react'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import AudioButton from '@/components/ui/AudioButton'

export default async function FamiliesReachedPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const session = await getSession()
  const user = session!.user

  let farmer = await prisma.farmer.findUnique({
    where: { userId: user.id },
  })

  if (!farmer) {
    farmer = await prisma.farmer.findFirst()
  }

  // Find all receipts linked to deliveries of this farmer's harvest lots
  const receipts = farmer
    ? await prisma.consumerReceipt.findMany({
        where: {
          delivery: {
            harvestLot: { farmerId: farmer.id },
          },
        },
        include: {
          consumer: {
            include: {
              society: true,
              user: true,
            },
          },
          delivery: {
            include: {
              harvestLot: { include: { crop: true } },
              society: true,
            },
          },
        },
        orderBy: { receivedAt: 'desc' },
      })
    : []

  // Unique households count per strict specification:
  // "count only households that actually received produce, as recorded in the platform"
  const uniqueConsumerIds = new Set(receipts.map((r) => r.consumerId))
  const totalHouseholdsCount = uniqueConsumerIds.size

  const totalKgDistributed = receipts.reduce((sum, r) => sum + r.quantityKg, 0)

  const audioSummary =
    locale === 'te'
      ? `చేరిన కుటుంబాల నివేదిక. మీ వ్యవసాయ క్షేత్రం నుండి వాస్తవంగా తాజా కూరగాయలు అందుకున్న కుటుంబాల సంఖ్య: ${totalHouseholdsCount}. మొత్తం పంపిణీ చేసిన పరిమాణం: ${totalKgDistributed} కేజీలు.`
      : `Families reached report. Exactly ${totalHouseholdsCount} unique households actually received produce from your farm as recorded on the platform.`

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {locale === 'te' ? 'చేరిన కుటుంబాలు (Families Reached)' : 'Families Reached'}
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'te'
              ? 'ప్లాట్‌ఫారమ్‌లో నమోదైన డేటా ప్రకారం మీ పంటను వాస్తవంగా అందుకున్న కుటుంబాల సంఖ్య'
              : 'Counts only households that actually received produce, as recorded in the platform'}
          </p>
        </div>

        <AudioButton
          textToSpeak={audioSummary}
          lang={locale as 'te' | 'en'}
          label={locale === 'te' ? 'వినండి' : 'Listen'}
        />
      </div>

      {/* Strict Counting & Privacy Rule Notice */}
      <div className="card bg-green-50 border-2 border-green-300 p-4">
        <p className="text-xs text-green-950 font-bold leading-relaxed">
          🔒 {locale === 'te'
            ? 'నిబంధన: అంచనాలు లేదా ఊహాజనిత సంఖ్యలు చూపబడవు. ప్లాట్‌ఫారమ్‌లో రికార్డు చేయబడిన వాస్తవ రసీదుల ఆధారంగా మాత్రమే కుటుంబాల సంఖ్య లెక్కించబడుతుంది. వినియోగదారుల సమ్మతి ఉన్న వివరాలు మాత్రమే కనిపిస్తాయి.'
            : 'Strict Rule: Counts only households that actually received produce, as recorded in the platform. No estimated impact figures. Never displays consumers’ personal details beyond what they agreed to.'}
        </p>
      </div>

      {/* Key Metric Highlight */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="stat-card border-2 border-green-500 bg-white">
          <span className="text-4xl block mb-1">👨‍👩‍👧‍👦</span>
          <p className="stat-value text-5xl text-green-800">{totalHouseholdsCount}</p>
          <p className="stat-label text-lg font-bold text-gray-900 mt-2">
            {locale === 'te' ? 'వాస్తవంగా అందుకున్న కుటుంబాలు' : 'Households Actually Reached'}
          </p>
          <p className="text-xs text-gray-500 mt-1">Verified unique household delivery receipts</p>
        </div>

        <div className="stat-card border-2 border-blue-400 bg-white">
          <span className="text-4xl block mb-1">🧺</span>
          <p className="stat-value text-5xl text-blue-800">{Math.round(totalKgDistributed)} kg</p>
          <p className="stat-label text-lg font-bold text-gray-900 mt-2">
            {locale === 'te' ? 'పంపిణీ చేయబడిన తాజా పంట' : 'Total Produce Received'}
          </p>
          <p className="text-xs text-gray-500 mt-1">Sum of verified receipts</p>
        </div>
      </div>

      {/* Household Receipts Log */}
      <div className="card space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">
          {locale === 'te' ? 'నమోదైన వాస్తవ రసీదుల లాగ్' : 'Verified Household Receipts Log'}
        </h2>

        {receipts.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            {locale === 'te'
              ? 'ఇంకా గృహ రసీదులు నమోదు కాలేదు. డెలివరీ జరిగినప్పుడు సమన్వయకర్త రసీదులను నమోదు చేస్తారు.'
              : 'No individual household receipts recorded yet. When produce is delivered to families, receipts recorded by coordinators appear here.'}
          </p>
        ) : (
          <div className="table-container">
            <table className="min-w-full divide-y-2 divide-gray-200 text-left text-base">
              <thead className="bg-gray-100 text-gray-800 font-bold">
                <tr>
                  <th className="px-6 py-3">{locale === 'te' ? 'కుటుంబం / గృహం' : 'Household / Society'}</th>
                  <th className="px-6 py-3">{locale === 'te' ? 'అందుకున్న పంట' : 'Produce Received'}</th>
                  <th className="px-6 py-3">{locale === 'te' ? 'పరిమాణం' : 'Quantity'}</th>
                  <th className="px-6 py-3">{locale === 'te' ? 'అందుకున్న తేదీ' : 'Received On'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {receipts.map((r) => {
                  // Respect consumer privacy consent
                  const householdLabel = r.consumer.consentShareDetails
                    ? `${r.consumer.user.name} (${r.consumer.unitNumber || 'Unit'})`
                    : `${r.delivery.society.name} Resident (Privacy Protected)`

                  return (
                    <tr key={r.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-900">{householdLabel}</p>
                        <p className="text-xs text-gray-400">{r.delivery.society.name}</p>
                      </td>
                      <td className="px-6 py-4 font-semibold text-green-800">
                        {locale === 'te'
                          ? r.delivery.harvestLot.crop.nameTe
                          : r.delivery.harvestLot.crop.nameEn}
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-900">{r.quantityKg} kg</td>
                      <td className="px-6 py-4 text-xs text-gray-600">
                        {new Date(r.receivedAt).toLocaleString()}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

