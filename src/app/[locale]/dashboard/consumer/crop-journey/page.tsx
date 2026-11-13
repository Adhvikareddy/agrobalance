import React from 'react'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import StatusBadge from '@/components/ui/StatusBadge'
import AudioButton from '@/components/ui/AudioButton'

export default async function CropJourneyPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const session = await getSession()
  const user = session!.user

  let consumer = await prisma.consumer.findUnique({
    where: { userId: user.id },
    include: { society: true },
  })

  if (!consumer) {
    consumer = await prisma.consumer.findFirst({
      include: { society: true },
    })
  }

  const society = consumer?.society

  // Find linked clusters
  const links = society
    ? await prisma.clusterSocietyLink.findMany({
        where: { societyId: society.id },
        select: { clusterId: true },
      })
    : []

  const clusterIds = links.map((l) => l.clusterId)

  // Find active crop plans from linked clusters
  const plans = await prisma.farmerCropPlan.findMany({
    where: {
      farmer: { clusterId: { in: clusterIds } },
    },
    include: {
      crop: true,
      season: true,
      farmer: {
        include: {
          user: true,
          cluster: true,
        },
      },
    },
    orderBy: { plantedAt: 'desc' },
  })

  // Fetch approved crop facts for the crops in these plans
  const cropIds = Array.from(new Set(plans.map((p) => p.cropId)))
  const approvedCropFacts = await prisma.cropInfo.findMany({
    where: {
      cropId: { in: cropIds },
      category: 'CROP_FACT',
      reviewStatus: 'APPROVED',
    },
  })

  const audioText =
    locale === 'te'
      ? `మీ కమ్యూనిటీ కోసం పండిస్తున్న పంటల ప్రయాణం. విత్తిన తేదీ, ప్రస్తుత పెరుగుదల దశ మరియు పంట కోత సమయాన్ని ఇక్కడ పరిశీలించవచ్చు.`
      : `Crop journey for your community. Track sowing dates, growth stages, and expected harvest dates.`

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {locale === 'te' ? 'పంట ప్రయాణం (Crop Journey)' : 'Produce Crop Journey'}
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'te'
              ? 'విత్తనం నుండి పంట కోత వరకు మీ కూరగాయల పెరుగుదల దశలను ట్రాక్ చేయండి'
              : 'Track sowing date, current growth stage, and expected harvest for your community'}
          </p>
        </div>

        <AudioButton
          textToSpeak={audioText}
          lang={locale as 'te' | 'en'}
          label={locale === 'te' ? 'వినండి' : 'Listen'}
        />
      </div>

      {plans.length === 0 ? (
        <div className="card text-center py-12 text-gray-500 text-lg">
          {locale === 'te'
            ? 'ఈ సొసైటీకి సరఫరా చేస్తున్న క్లస్టర్లలో పంట ప్రణాళికలు ఏవీ నమోదు కాలేదు.'
            : 'No crop plans recorded yet from clusters linked to your society.'}
        </div>
      ) : (
        <div className="space-y-4">
          {plans.map((p) => {
            const farmerName = p.farmer.consentName
              ? p.farmer.user.name
              : locale === 'te' ? 'స్థానిక రైతు' : 'Local Farmer'

            const locationName = p.farmer.consentLocation
              ? `${p.farmer.village}, ${p.farmer.cluster.name}`
              : `${p.farmer.cluster.name}`

            // Stage progress percentage
            let stageProgress = 25
            if (p.status === 'PLANTED') stageProgress = 40
            if (p.status === 'GROWING') stageProgress = 75
            if (p.status === 'HARVESTED') stageProgress = 100

            return (
              <div key={p.id} className="card border-2 hover:border-green-300 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3">
                  <div>
                    <h2 className="text-2xl font-bold text-green-950">
                      {locale === 'te' ? p.crop.nameTe : p.crop.nameEn}
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {locale === 'te' ? 'రైతు' : 'Farm'}: {farmerName} • {locationName} • {p.acres} ac
                    </p>
                  </div>
                  <StatusBadge status={p.status} />
                </div>

                {/* Progress bar representing Growth Stage */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-gray-600">
                    <span className={stageProgress >= 25 ? 'text-green-800' : ''}>Proposed</span>
                    <span className={stageProgress >= 40 ? 'text-green-800' : ''}>Sown / Planted</span>
                    <span className={stageProgress >= 75 ? 'text-green-800' : ''}>Growing</span>
                    <span className={stageProgress >= 100 ? 'text-green-800' : ''}>Harvested</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-green-600 h-full transition-all duration-500"
                      style={{ width: `${stageProgress}%` }}
                    />
                  </div>
                </div>

                {/* Dates grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-gray-50 p-3.5 rounded-xl border text-sm">
                  <div>
                    <span className="text-xs text-gray-500 block font-semibold">
                      {locale === 'te' ? 'విత్తిన తేదీ' : 'Sowing Date'}:
                    </span>
                    <span className="font-bold text-gray-900">
                      {p.plantedAt ? new Date(p.plantedAt).toLocaleDateString() : 'Pending'}
                    </span>
                  </div>

                  <div>
                    <span className="text-xs text-gray-500 block font-semibold">
                      {locale === 'te' ? 'ఆశించే పంట కోత తేదీ' : 'Expected Harvest'}:
                    </span>
                    <span className="font-bold text-green-800">
                      {p.expectedHarvestDate
                        ? new Date(p.expectedHarvestDate).toLocaleDateString()
                        : 'Calculated at planting'}
                    </span>
                  </div>

                  <div>
                    <span className="text-xs text-gray-500 block font-semibold">
                      {locale === 'te' ? 'వాస్తవ కోత తేదీ' : 'Actual Harvest'}:
                    </span>
                    <span className="font-bold text-gray-900">
                      {p.harvestedAt ? new Date(p.harvestedAt).toLocaleDateString() : 'In field'}
                    </span>
                  </div>
                </div>

                {/* Approved Crop Fact (short, large text, easy to read on mobile) */}
                {(() => {
                  const fact = approvedCropFacts.find((f) => f.cropId === p.cropId)
                  if (!fact) return null
                  const factTitle = (locale === 'te' && fact.titleTe) ? fact.titleTe : fact.title
                  const factBody = (locale === 'te' && fact.bodyTe) ? fact.bodyTe : (fact.body || fact.title)
                  return (
                    <div className="bg-amber-50 border-l-4 border-amber-500 p-3.5 rounded-r-xl mt-3 space-y-1">
                      <p className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                        <span>💡</span>
                        <span>{locale === 'te' ? 'పంట వాస్తవం (Crop Fact)' : 'Crop Fact'}</span>
                      </p>
                      <p className="text-lg font-bold text-gray-900 leading-snug">
                        {factBody}
                      </p>
                      {fact.sourceName && (
                        <p className="text-xs text-gray-500">
                          {locale === 'te' ? 'అధికారిక మూలం:' : 'Official Source:'} {fact.sourceName}
                        </p>
                      )}
                    </div>
                  )
                })()}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

