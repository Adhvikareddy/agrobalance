import React from 'react'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import AudioButton from '@/components/ui/AudioButton'

export default async function WhereMyCropWentPage({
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

  // Find deliveries originating from this farmer's harvest lots
  const lots = farmer
    ? await prisma.harvestLot.findMany({
        where: { farmerId: farmer.id },
        include: {
          crop: true,
          deliveries: {
            include: {
              society: true,
            },
          },
        },
      })
    : []

  // Group deliveries by society
  const societyMap: { [key: string]: { society: any; totalKg: number; deliveriesCount: number; crops: Set<string> } } = {}

  lots.forEach((lot) => {
    lot.deliveries.forEach((d) => {
      const socId = d.societyId
      if (!societyMap[socId]) {
        societyMap[socId] = {
          society: d.society,
          totalKg: 0,
          deliveriesCount: 0,
          crops: new Set(),
        }
      }
      societyMap[socId].totalKg += d.quantityKg
      societyMap[socId].deliveriesCount += 1
      societyMap[socId].crops.add(locale === 'te' ? lot.crop.nameTe : lot.crop.nameEn)
    })
  })

  const societiesList = Object.values(societyMap)

  const audioSummary =
    locale === 'te'
      ? `మీ పంట చేరిన సమాచారం. మీ వ్యవసాయ క్షేత్రం నుండి మొత్తం ${societiesList.length} గేటెడ్ కమ్యూనిటీలకు తాజా కూరగాయలు నేరుగా డెలివరీ చేయబడ్డాయి.`
      : `Where your crop went. Produce from your farm reached ${societiesList.length} apartment societies directly without middlemen.`

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {locale === 'te' ? 'నా పంట ఎక్కడికి వెళ్లింది (Where My Crop Went)' : 'Where My Crop Went'}
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'te'
              ? 'మధ్యవర్తులు లేకుండా మీ పొలం నుండి నేరుగా కూరగాయలు అందుకున్న గేటెడ్ సొసైటీలు'
              : 'Gated communities and high-rise apartments directly supplied by your farm'}
          </p>
        </div>

        <AudioButton
          textToSpeak={audioSummary}
          lang={locale as 'te' | 'en'}
          label={locale === 'te' ? 'వినండి' : 'Listen'}
        />
      </div>

      {societiesList.length === 0 ? (
        <div className="card text-center py-12 text-gray-500 text-lg">
          {locale === 'te'
            ? 'ఇంకా డెలివరీలు నమోదు కాలేదు. మీ పంట కోత తర్వాత సొసైటీలకు పంపబడినప్పుడు ఇక్కడ కనిపిస్తాయి.'
            : 'No deliveries recorded yet. When your harvested lots are delivered to societies, they will appear here.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {societiesList.map((item, idx) => (
            <div key={idx} className="card border-2 hover:border-green-400 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{item.society.name}</h2>
                  <span className="inline-block bg-blue-50 text-blue-800 text-xs font-bold px-2 py-0.5 rounded mt-1 border border-blue-200">
                    📍 {item.society.area}
                  </span>
                </div>
                <span className="text-3xl">🏢</span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-center bg-gray-50 p-3 rounded-xl border border-gray-100">
                <div>
                  <span className="text-xs text-gray-500 font-semibold block">
                    {locale === 'te' ? 'మొత్తం చేరిన పంట' : 'Total Delivered'}
                  </span>
                  <span className="text-2xl font-black text-green-800">
                    {item.totalKg} kg
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 font-semibold block">
                    {locale === 'te' ? 'డెలివరీ ట్రిప్పులు' : 'Deliveries'}
                  </span>
                  <span className="text-2xl font-black text-gray-800">
                    {item.deliveriesCount}
                  </span>
                </div>
              </div>

              <div className="text-xs space-y-1">
                <span className="font-bold text-gray-600 block">
                  {locale === 'te' ? 'అందించిన కూరగాయలు' : 'Supplied Crops'}:
                </span>
                <div className="flex flex-wrap gap-1">
                  {Array.from(item.crops).map((cropName, i) => (
                    <span
                      key={i}
                      className="bg-white border text-green-900 font-semibold px-2 py-0.5 rounded shadow-2xs"
                    >
                      {cropName}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

