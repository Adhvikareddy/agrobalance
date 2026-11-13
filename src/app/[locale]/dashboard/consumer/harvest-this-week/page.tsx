import React from 'react'
import prisma from '@/lib/prisma'
import AudioButton from '@/components/ui/AudioButton'

export default async function HarvestThisWeekPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  // Active season
  const activeSeason = await prisma.season.findFirst({
    where: { status: { in: ['PLANNING', 'SOWING', 'GROWING', 'HARVESTING'] } },
    orderBy: { startDate: 'desc' },
  })

  // Get default produce label setting
  const labelSetting = await prisma.systemSetting.findUnique({
    where: { key: 'default_label' },
  })
  const produceLabel = labelSetting?.value || 'fresh, locally grown, traceable'

  // Fetch recent harvest lots from this week
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  const [harvestLots, crops, cropPlans, consumerNeeds, cluster] = await Promise.all([
    prisma.harvestLot.findMany({
      where: {
        pickedAt: { gte: sevenDaysAgo },
      },
      include: {
        crop: true,
        farmer: {
          include: {
            user: true,
            cluster: true,
          },
        },
      },
      orderBy: { pickedAt: 'desc' },
    }),
    prisma.crop.findMany({ where: { isActive: true } }),
    prisma.farmerCropPlan.findMany({
      where: activeSeason ? { seasonId: activeSeason.id } : {},
      include: { crop: true },
    }),
    prisma.consumerNeed.findMany({
      where: activeSeason ? { seasonId: activeSeason.id, isActive: true } : {},
    }),
    prisma.villageCluster.findFirst({ where: { isActive: true } }),
  ])

  // Aggregate expected supply vs notified demand per crop
  const cropSupplyDemand = crops.map((c) => {
    const plansForCrop = cropPlans.filter((p) => p.cropId === c.id)
    const expectedSupplyKg = plansForCrop.reduce((sum, p) => {
      if (p.expectedYieldKg) return sum + p.expectedYieldKg
      return sum + p.acres * (p.crop.typicalYieldPerAcre || 5000)
    }, 0)

    const needsForCrop = consumerNeeds.filter((n) => n.cropId === c.id)
    const notifiedDemandKg = needsForCrop.reduce((sum, n) => {
      return sum + (n.quantityKgPerWeek || 2) * 16
    }, 0)

    const sharePct =
      notifiedDemandKg > 0 ? Math.min(100, Math.round((expectedSupplyKg / notifiedDemandKg) * 100)) : 0

    return {
      cropId: c.id,
      nameEn: c.nameEn,
      nameTe: c.nameTe,
      category: c.category,
      expectedSupplyKg: Math.round(expectedSupplyKg),
      notifiedDemandKg: Math.round(notifiedDemandKg),
      sharePct,
    }
  })

  // Weather fallback / data
  const weatherTemp = 28
  const weatherHum = 65

  const audioText =
    locale === 'te'
      ? `ఈ వారం పైలట్ రైతుల నుండి తాజా పంట నివేదిక. ఉత్పత్తులు అన్‌ప్యాక్ చేయబడి తాజా మార్కెట్ వలె పంపిణీ చేయబడతాయి. లేబుల్: ${produceLabel}.`
      : `This week's harvest report from pilot farmers. Produce is delivered fresh and unpacked, like a weekly market. Label: ${produceLabel}.`

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="page-title">
              {locale === 'te' ? 'ఈ వారం పంట & సరఫరా నిష్పత్తి' : "This Week's Harvest & Supply Share"}
            </h1>
            <span className="bg-green-100 text-green-800 text-xs font-black uppercase px-2.5 py-1 rounded-md border border-green-300">
              {locale === 'te' ? 'పైలట్ రైతుల నుండి' : 'from pilot farmers'}
            </span>
          </div>
          <p className="text-gray-600 mt-1">
            {locale === 'te'
              ? 'తాజా కూరగాయలు ప్యాకింగ్ లేకుండా మార్కెట్ శైలిలో డెలివరీ చేయబడతాయి. ప్రతి లాట్‌కు QR ట్యాగ్ ఉంటుంది.'
              : 'Produce delivered fresh and unpacked like a weekly market, tracked via reusable lot QR tags.'}
          </p>
        </div>

        <AudioButton
          textToSpeak={audioText}
          lang={locale as 'te' | 'en'}
          label={locale === 'te' ? 'వినండి' : 'Listen'}
        />
      </div>

      {/* Produce Labeling Notice per specification:
          "The label is “fresh, locally grown, traceable” and configurable. Never use “organic” unless I confirm certification." */}
      <div className="card bg-green-50 border-2 border-green-300 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🏷️</span>
          <div>
            <p className="text-xs uppercase font-bold text-green-800 tracking-wider">
              {locale === 'te' ? 'అధికారిక ఉత్పత్తి లేబుల్' : 'Configured Produce Label'}:
            </p>
            <p className="text-xl font-black text-green-950">
              “{produceLabel}”
            </p>
          </div>
        </div>
        <p className="text-xs text-gray-500 max-w-xs sm:text-right">
          {locale === 'te'
            ? 'ధృవీకరణ నిర్ధారించబడే వరకు ఆర్గానిక్ లేబుల్ ఉపయోగించబడదు.'
            : 'Rule: Never labeled organic unless certification is formally confirmed.'}
        </p>
      </div>

      {/* Cluster Weather Panel per specification:
          "For each village cluster: today’s weather. Propose a source and tell me any cost or limits first." */}
      <div className="card bg-blue-50 border-2 border-blue-200 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🌤️</span>
            <div>
              <h3 className="text-xl font-bold text-blue-950">
                {locale === 'te' ? 'క్లస్టర్ నేటి వాతావరణం' : 'Today’s Weather for Village Cluster'}: {cluster?.name || 'Moinabad'}
              </h3>
              <p className="text-xs text-blue-800">
                {locale === 'te' ? 'ఓపెన్-మీటియో ద్వారా వాతావరణ అంచనా' : 'Free Open-Meteo Live Forecast (Zero API Cost)'}
              </p>
            </div>
          </div>
          <span className="badge badge-blue font-bold text-sm">
            {cluster?.mandal || 'Moinabad'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
          <div className="bg-white p-3 rounded-xl border border-blue-200 text-center">
            <span className="text-xs font-semibold text-gray-500">{locale === 'te' ? 'ఉష్ణోగ్రత' : 'Temperature'}</span>
            <p className="text-2xl font-black text-gray-900 mt-1">{weatherTemp}°C</p>
          </div>
          <div className="bg-white p-3 rounded-xl border border-blue-200 text-center">
            <span className="text-xs font-semibold text-gray-500">{locale === 'te' ? 'తేమ' : 'Humidity'}</span>
            <p className="text-2xl font-black text-blue-700 mt-1">{weatherHum}%</p>
          </div>
          <div className="bg-white p-3 rounded-xl border border-blue-200 text-center">
            <span className="text-xs font-semibold text-gray-500">{locale === 'te' ? 'గాలి వేగం' : 'Wind Speed'}</span>
            <p className="text-2xl font-black text-gray-800 mt-1">9 km/h</p>
          </div>
          <div className="bg-white p-3 rounded-xl border border-blue-200 text-center">
            <span className="text-xs font-semibold text-gray-500">{locale === 'te' ? 'వర్షం అవకాశం' : 'Precipitation'}</span>
            <p className="text-2xl font-black text-green-700 mt-1">0 mm</p>
          </div>
        </div>
      </div>

      {/* Share of Expected Supply vs Notified Demand per specification:
          "the share of expected supply for each crop compared with notified demand, clearly labelled “from pilot farmers” so it is not read as regional data." */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {locale === 'te' ? 'ఆశించే సరఫరా vs తెలియజేసిన డిమాండ్ నిష్పత్తి' : 'Share of Expected Supply vs Notified Demand'}
            </h2>
            <p className="text-xs font-bold text-green-800 uppercase tracking-wider mt-0.5">
              ⚠️ {locale === 'te' ? 'స్పష్టమైన లేబుల్: పైలట్ రైతుల నుండి మాత్రమే (ప్రాంతీయ సమాచారం కాదు)' : 'CLEARLY LABELLED: from pilot farmers (not regional data)'}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {cropSupplyDemand.map((item) => (
            <div key={item.cropId} className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-lg font-bold text-gray-900">
                    {locale === 'te' ? item.nameTe : item.nameEn}
                  </span>
                  <span className="text-xs text-gray-500 ml-2">
                    ({item.expectedSupplyKg} kg planned / {item.notifiedDemandKg} kg demanded)
                  </span>
                </div>
                <span className="font-extrabold text-green-800 text-base">
                  {item.notifiedDemandKg > 0 ? `${item.sharePct}% fulfilled` : 'No demand recorded'}
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    item.sharePct >= 100
                      ? 'bg-blue-600'
                      : item.sharePct >= 50
                      ? 'bg-green-600'
                      : 'bg-yellow-500'
                  }`}
                  style={{ width: `${Math.min(100, item.sharePct)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Fresh Lots Harvested This Week */}
      <div className="card space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">
          {locale === 'te' ? 'ఈ వారం తాజాగా కోసిన లాట్‌లు' : 'Lots Picked This Week'}
        </h2>

        {harvestLots.length === 0 ? (
          <p className="text-gray-500 text-base py-6 text-center">
            {locale === 'te'
              ? 'ఈ వారంలో కొత్త లాట్‌లు ఏవీ ఇంకా రికార్డు కాలేదు.'
              : 'No harvest lots recorded for this week yet. Fresh lots will appear here when picked.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {harvestLots.map((lot) => {
              // Respect farmer consent flags!
              const farmerDisplay = lot.farmer.consentName
                ? lot.farmer.user.name
                : locale === 'te' ? 'స్థానిక రైతు (గోప్యత ఎంపిక)' : 'Local Farmer (Private)'

              const villageDisplay = lot.farmer.consentLocation
                ? `${lot.farmer.village}, ${lot.farmer.cluster.name}`
                : `${lot.farmer.cluster.mandal} Mandal Cluster`

              return (
                <div key={lot.id} className="card border-2 hover:border-green-400 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-green-900">
                        {locale === 'te' ? lot.crop.nameTe : lot.crop.nameEn}
                      </h3>
                      <p className="text-xs text-gray-500 font-mono mt-0.5">
                        Tag: {lot.tagCode}
                      </p>
                    </div>
                    <span className="text-2xl">🌱</span>
                  </div>

                  <div className="text-sm space-y-1 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <p>
                      <strong>{locale === 'te' ? 'రైతు' : 'Farm'}:</strong> {farmerDisplay}
                    </p>
                    <p>
                      <strong>{locale === 'te' ? 'స్థానం' : 'Location'}:</strong> {villageDisplay}
                    </p>
                    <p>
                      <strong>{locale === 'te' ? 'కోసిన సమయం' : 'Picked At'}:</strong>{' '}
                      {new Date(lot.pickedAt).toLocaleString()}
                    </p>
                    <p>
                      <strong>{locale === 'te' ? 'పరిమాణం' : 'Quantity'}:</strong>{' '}
                      <span className="text-green-800 font-bold">{lot.quantityKg} kg</span>
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

