import React from 'react'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import AudioButton from '@/components/ui/AudioButton'

export default async function MyFarmsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const session = await getSession()
  const user = session!.user

  // Find consumer's society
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

  // Find clusters linked to this society
  const links = society
    ? await prisma.clusterSocietyLink.findMany({
        where: { societyId: society.id },
        include: {
          cluster: {
            include: {
              farmers: {
                include: {
                  user: true,
                  cropPlans: { include: { crop: true } },
                },
              },
            },
          },
        },
      })
    : []

  const audioText =
    locale === 'te'
      ? `మీ గేటెడ్ సొసైటీకి సరఫరా చేస్తున్న స్థానిక రైతుల వివరాలు. రైతుల గోప్యత సమ్మతిని గౌరవిస్తూ వారి అనుమతి ఉన్న వివరాలు మాత్రమే ఇక్కడ చూపబడుతున్నాయి.`
      : `Farms and clusters supplying your society this season. Details are displayed in accordance with each farmer’s recorded consent.`

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {locale === 'te' ? 'నా వ్యవసాయ క్షేత్రాలు (My Farms)' : 'My Supplying Farms & Clusters'}
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'te' ? 'మీ గేటెడ్ సొసైటీ' : 'Gated Society'}:{' '}
            <strong className="text-green-800">{society?.name || 'Community'}</strong> (
            {society?.area || 'Tech Corridor'})
          </p>
        </div>

        <AudioButton
          textToSpeak={audioText}
          lang={locale as 'te' | 'en'}
          label={locale === 'te' ? 'వినండి' : 'Listen'}
        />
      </div>

      {/* Privacy Consent Compliance Notice per specification:
          "Show a farmer’s name, photo or exact location only with their recorded consent, and let them withdraw it." */}
      <div className="card bg-green-50 border border-green-200 p-4">
        <p className="text-xs text-green-900 leading-relaxed font-semibold">
          🔒 {locale === 'te'
            ? 'రైతు గోప్యతా రక్షణ: రైతు రికార్డు చేసిన సమ్మతి ప్రకారం మాత్రమే వారి పేరు, ఫోటో లేదా ఖచ్చితమైన ప్రదేశం చూపబడుతుంది.'
            : 'Farmer Privacy Protection: A farmer’s name, photo, or exact location is displayed only with their explicit recorded consent.'}
        </p>
      </div>

      {links.length === 0 ? (
        <div className="card text-center py-12 text-gray-500 text-lg">
          {locale === 'te'
            ? 'ఈ సొసైటీకి ఇంకా గ్రామ క్లస్టర్ లింక్ చేయబడలేదు.'
            : 'No village clusters linked to your society for this season yet.'}
        </div>
      ) : (
        links.map((link) => (
          <div key={link.id} className="card space-y-5 border-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🏡</span>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{link.cluster.name}</h2>
                  <p className="text-sm font-semibold text-green-800">
                    {locale === 'te' ? 'మండలం' : 'Mandal'}: {link.cluster.mandal} • {link.cluster.villages.join(', ')}
                  </p>
                </div>
              </div>
              <span className="badge badge-green font-bold text-sm">
                {link.cluster.farmers.length} {locale === 'te' ? 'రైతులు' : 'Registered Farmers'}
              </span>
            </div>

            {/* Farmers in this cluster */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {link.cluster.farmers.map((farmer) => {
                // Apply strict consent rules
                const displayName = farmer.consentName
                  ? farmer.user.name
                  : locale === 'te' ? 'స్థానిక రైతు (గోప్యత)' : 'Local Smallholder Farmer'

                const displayLocation = farmer.consentLocation
                  ? `${farmer.village}, ${farmer.mandal}`
                  : `${farmer.mandal} Mandal Cluster`

                return (
                  <div
                    key={farmer.id}
                    className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg">{displayName}</h3>
                        <p className="text-xs text-gray-500 font-semibold">{displayLocation}</p>
                      </div>
                      <span className="text-2xl">👨‍🌾</span>
                    </div>

                    <div className="text-sm text-gray-700 space-y-1">
                      <p>
                        <strong>{locale === 'te' ? 'మొత్తం భూమి' : 'Land'}:</strong> {farmer.totalLandAcres} ac
                      </p>
                      <p>
                        <strong>{locale === 'te' ? 'నేల / నీరు' : 'Soil / Water'}:</strong>{' '}
                        {farmer.soilType || 'Local Soil'} • {farmer.waterAvailability || 'Local Water'}
                      </p>
                    </div>

                    {farmer.cropPlans.length > 0 && (
                      <div className="border-t border-gray-200 pt-2 text-xs">
                        <span className="font-bold text-gray-600 block mb-1">
                          {locale === 'te' ? 'ప్రస్తుత పంటలు' : 'Crops Growing'}:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {farmer.cropPlans.map((p) => (
                            <span
                              key={p.id}
                              className="bg-white border text-green-800 font-semibold px-2 py-0.5 rounded"
                            >
                              {locale === 'te' ? p.crop.nameTe : p.crop.nameEn}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))
      )}
    </div>
  )
}

