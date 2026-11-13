import React from 'react'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import StatusBadge from '@/components/ui/StatusBadge'
import AudioButton from '@/components/ui/AudioButton'

export default async function FarmerCropPlansPage({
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

  const plans = farmer
    ? await prisma.farmerCropPlan.findMany({
        where: { farmerId: farmer.id },
        include: {
          crop: true,
          season: true,
        },
        orderBy: { createdAt: 'desc' },
      })
    : []

  const audioSummary =
    locale === 'te'
      ? `మీ పేరు మీద మొత్తం ${plans.length} పంట ప్లాన్లు నమోదయ్యాయి. మీ సమన్వయకర్త నమోదు చేసిన వివరాలు మరియు పంట కోత సమయం ఇక్కడ చూడవచ్చు.`
      : `You have ${plans.length} crop plans recorded. Track your sowing dates and expected harvest timelines.`

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {locale === 'te' ? 'నా పంట ప్రణాళికలు (My Crop Plans)' : 'My Crop Plans'}
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'te'
              ? 'కోఆర్డినేటర్ నమోదు చేసిన పంటలు, పెరుగుదల దశలు మరియు ఆశించే పంట కోత తేదీలు'
              : 'Registered planting stages and harvest timelines entered on your behalf'}
          </p>
        </div>

        <AudioButton
          textToSpeak={audioSummary}
          lang={locale as 'te' | 'en'}
          label={locale === 'te' ? 'వినండి' : 'Listen'}
        />
      </div>

      {plans.length === 0 ? (
        <div className="card text-center py-12 text-gray-500 text-lg">
          {locale === 'te'
            ? 'మీ పేరు మీద ఇంకా పంట ప్రణాళికలు నమోదు కాలేదు. వివరాల నమోదు కోసం మీ సమన్వయకర్తను సంప్రదించండి.'
            : 'No crop plans recorded yet. Contact your coordinator to register your planting intentions.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {plans.map((p) => {
            const cropTitle = locale === 'te' ? p.crop.nameTe : p.crop.nameEn
            const audioCard =
              locale === 'te'
                ? `పంట: ${p.crop.nameTe}. ఎకరాలు: ${p.acres}. స్థితి: ${p.status}. ఆశించే కోత తేదీ: ${p.expectedHarvestDate ? new Date(p.expectedHarvestDate).toLocaleDateString() : 'నిర్ణయించబడుతుంది'}.`
                : `Crop: ${p.crop.nameEn}. Acres: ${p.acres}. Stage: ${p.status}. Expected harvest: ${p.expectedHarvestDate ? new Date(p.expectedHarvestDate).toLocaleDateString() : 'TBD'}.`

            return (
              <div key={p.id} className="card border-2 hover:border-green-400 space-y-4">
                <div className="flex items-start justify-between border-b pb-3">
                  <div>
                    <h2 className="text-2xl font-black text-green-950">{cropTitle}</h2>
                    <p className="text-xs text-gray-400 font-semibold">{p.season.name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <AudioButton
                      textToSpeak={audioCard}
                      lang={locale as 'te' | 'en'}
                      label={locale === 'te' ? 'వినండి' : 'Listen'}
                    />
                    <StatusBadge status={p.status} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-gray-50 p-3 rounded-xl">
                    <span className="text-xs text-gray-500 font-semibold block">{locale === 'te' ? 'భూమి' : 'Planted Land'}</span>
                    <span className="text-xl font-bold text-gray-900">{p.acres} acres</span>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-xl">
                    <span className="text-xs text-gray-500 font-semibold block">{locale === 'te' ? 'దిగుబడి అంచనా' : 'Expected Yield'}</span>
                    <span className="text-xl font-bold text-green-800">
                      {p.expectedYieldKg ? `${Math.round(p.expectedYieldKg)} kg` : '-'}
                    </span>
                  </div>
                </div>

                <div className="space-y-1 text-sm bg-green-50 p-3 rounded-xl border border-green-200">
                  <p>
                    <strong>{locale === 'te' ? 'విత్తిన తేదీ' : 'Sowing Date'}:</strong>{' '}
                    {p.plantedAt ? new Date(p.plantedAt).toLocaleDateString() : 'Pending'}
                  </p>
                  <p>
                    <strong>{locale === 'te' ? 'ఆశించే పంట కోత తేదీ' : 'Expected Harvest'}:</strong>{' '}
                    <span className="text-green-900 font-bold">
                      {p.expectedHarvestDate
                        ? new Date(p.expectedHarvestDate).toLocaleDateString()
                        : 'Calculated at planting'}
                    </span>
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

