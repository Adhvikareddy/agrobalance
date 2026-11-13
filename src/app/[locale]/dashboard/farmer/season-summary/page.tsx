import React from 'react'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import AudioButton from '@/components/ui/AudioButton'

export default async function SeasonSummaryPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const session = await getSession()
  const user = session!.user

  let farmer = await prisma.farmer.findUnique({
    where: { userId: user.id },
    include: { cluster: true },
  })

  if (!farmer) {
    farmer = await prisma.farmer.findFirst({
      include: { cluster: true },
    })
  }

  const activeSeason = await prisma.season.findFirst({
    where: { status: { in: ['PLANNING', 'SOWING', 'GROWING', 'HARVESTING'] } },
    orderBy: { startDate: 'desc' },
  })

  const [cropPlans, harvestLots, receipts] = farmer
    ? await Promise.all([
        prisma.farmerCropPlan.findMany({
          where: { farmerId: farmer.id },
          include: { crop: true },
        }),
        prisma.harvestLot.findMany({
          where: { farmerId: farmer.id },
          include: { crop: true, deliveries: { include: { society: true } } },
        }),
        prisma.consumerReceipt.findMany({
          where: {
            delivery: {
              harvestLot: { farmerId: farmer.id },
            },
          },
        }),
      ])
    : [[], [], []]

  const totalAcres = cropPlans.reduce((sum, p) => sum + p.acres, 0)
  const totalHarvestedKg = harvestLots.reduce((sum, l) => sum + l.quantityKg, 0)

  // Unique societies reached
  const reachedSocieties = new Set<string>()
  harvestLots.forEach((l) => {
    l.deliveries.forEach((d) => reachedSocieties.add(d.society.name))
  })

  // Unique households reached
  const uniqueHouseholds = new Set(receipts.map((r) => r.consumerId)).size

  const audioText =
    locale === 'te'
      ? `మీ సీజన్ సారాంశ నివేదిక. మొత్తం సాగు చేసిన భూమి: ${totalAcres} ఎకరాలు. ${cropPlans.length} పంటలు పండించారు. మొత్తం ${harvestLots.length} లాట్‌లలో ${Math.round(totalHarvestedKg)} కేజీల కూరగాయలు పండించారు. ${reachedSocieties.size} గేటెడ్ సొసైటీలలో ${uniqueHouseholds} కుటుంబాలకు మీ పంట చేరింది.`
      : `Your seasonal farm summary. Total land under crop plans: ${totalAcres} acres across ${cropPlans.length} crops. Total harvested: ${Math.round(totalHarvestedKg)} kg across ${harvestLots.length} lots. Directly reached ${reachedSocieties.size} communities and ${uniqueHouseholds} households.`

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {locale === 'te' ? 'సీజన్ సారాంశం (Season Summary)' : 'Farm Season Summary'}
          </h1>
          <p className="text-gray-600 mt-1">
            {activeSeason?.name || 'Current Pilot Season'} •{' '}
            <strong className="text-green-800">{farmer?.cluster.name}</strong>
          </p>
        </div>

        <AudioButton
          textToSpeak={audioText}
          lang={locale as 'te' | 'en'}
          label={locale === 'te' ? 'సారాంశం వినండి' : 'Listen Aloud'}
        />
      </div>

      {/* Big Visual Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="stat-card border-2 border-green-200">
          <span className="text-4xl block mb-1">🌱</span>
          <p className="stat-value">{totalAcres} ac</p>
          <p className="stat-label font-bold text-gray-800">{locale === 'te' ? 'సాగు చేసిన భూమి' : 'Planted Acres'}</p>
        </div>

        <div className="stat-card border-2 border-green-200">
          <span className="text-4xl block mb-1">🧺</span>
          <p className="stat-value">{Math.round(totalHarvestedKg)} kg</p>
          <p className="stat-label font-bold text-gray-800">{locale === 'te' ? 'మొత్తం పండిన పంట' : 'Harvested Yield'}</p>
        </div>

        <div className="stat-card border-2 border-blue-200">
          <span className="text-4xl block mb-1">🏢</span>
          <p className="stat-value">{reachedSocieties.size}</p>
          <p className="stat-label font-bold text-gray-800">{locale === 'te' ? 'చేరిన సొసైటీలు' : 'Societies Reached'}</p>
        </div>

        <div className="stat-card border-2 border-blue-200">
          <span className="text-4xl block mb-1">👨‍👩‍👧‍👦</span>
          <p className="stat-value">{uniqueHouseholds}</p>
          <p className="stat-label font-bold text-gray-800">{locale === 'te' ? 'చేరిన కుటుంబాలు' : 'Families Reached'}</p>
        </div>
      </div>

      {/* Crops Grown breakdown */}
      <div className="card space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">
          {locale === 'te' ? 'ఈ సీజన్‌లో పండించిన పంటల వివరాలు' : 'Crops Grown this Season'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {cropPlans.map((p) => (
            <div key={p.id} className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-green-950 text-xl">
                  {locale === 'te' ? p.crop.nameTe : p.crop.nameEn}
                </span>
                <span className="badge badge-green font-bold text-xs">{p.status}</span>
              </div>
              <p className="text-sm text-gray-600">
                <strong>Acres:</strong> {p.acres} ac •{' '}
                <strong>Yield:</strong> {p.expectedYieldKg ? `${p.expectedYieldKg} kg` : '-'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

