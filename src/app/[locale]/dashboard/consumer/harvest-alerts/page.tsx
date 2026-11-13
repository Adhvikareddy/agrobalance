import React from 'react'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import AudioButton from '@/components/ui/AudioButton'

export default async function HarvestAlertsPage({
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

  const links = society
    ? await prisma.clusterSocietyLink.findMany({
        where: { societyId: society.id },
        select: { clusterId: true },
      })
    : []

  const clusterIds = links.map((l) => l.clusterId)

  // Find recent harvest lots from linked clusters
  const lots = await prisma.harvestLot.findMany({
    where: {
      farmer: { clusterId: { in: clusterIds } },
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
    take: 20,
  })

  const audioText =
    locale === 'te'
      ? `మీ కమ్యూనిటీ కోసం పండించిన తాజా పంట కోత హెచ్చరికలు. పంట కోసిన సమయం మరియు పొలం వివరాలు నేరుగా QR ట్యాగ్‌తో ధృవీకరించబడతాయి.`
      : `Real-time harvest alerts for your community. Produce picking time and farm source are verified via reusable QR tags.`

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {locale === 'te' ? 'పంట కోత హెచ్చరికలు (Harvest Alerts)' : 'Community Harvest Alerts'}
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'te'
              ? 'మీ సొసైటీ కోసం కూరగాయలు తాజాగా కోసినప్పుడు తక్షణ హెచ్చరికలు మరియు QR ట్యాగ్‌లు'
              : 'Notifications when fresh lots are picked, linked to their traceable lot QR tag'}
          </p>
        </div>

        <AudioButton
          textToSpeak={audioText}
          lang={locale as 'te' | 'en'}
          label={locale === 'te' ? 'వినండి' : 'Listen'}
        />
      </div>

      {lots.length === 0 ? (
        <div className="card text-center py-12 text-gray-500 text-lg">
          {locale === 'te'
            ? 'ఇటీవల కొత్త పంట కోత హెచ్చరికలు ఏవీ నమోదు కాలేదు.'
            : 'No fresh harvest alerts recorded for your community yet.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {lots.map((lot) => {
            const farmName = lot.farmer.consentName
              ? lot.farmer.user.name
              : locale === 'te' ? 'స్థానిక రైతు (గోప్యత ఎంపిక)' : 'Local Smallholder Farmer'

            const location = lot.farmer.consentLocation
              ? `${lot.farmer.village}, ${lot.farmer.cluster.name}`
              : `${lot.farmer.cluster.mandal} Mandal Cluster`

            return (
              <div key={lot.id} className="card border-2 hover:border-green-400 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🔔</span>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        {locale === 'te' ? lot.crop.nameTe : lot.crop.nameEn}
                      </h3>
                      <span className="badge badge-green text-xs font-bold">
                        Fresh Picked
                      </span>
                    </div>
                  </div>
                  <span className="text-xl font-mono text-gray-400">#tag</span>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg text-sm space-y-1 border border-gray-100">
                  <p>
                    <strong>{locale === 'te' ? 'పొలం / రైతు' : 'Origin Farm'}:</strong> {farmName}
                  </p>
                  <p>
                    <strong>{locale === 'te' ? 'ప్రాంతం' : 'Cluster'}:</strong> {location}
                  </p>
                  <p>
                    <strong>{locale === 'te' ? 'కోసిన తేదీ & సమయం' : 'Picked At'}:</strong>{' '}
                    <span className="text-green-800 font-bold">
                      {new Date(lot.pickedAt).toLocaleString()}
                    </span>
                  </p>
                  <p>
                    <strong>{locale === 'te' ? 'పరిమాణం' : 'Harvested Lot'}:</strong> {lot.quantityKg} kg
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="font-mono text-xs text-gray-500 font-bold">
                    QR: {lot.tagCode}
                  </span>
                  <Link
                    href={`/${locale}/dashboard/deliveries/verify?code=${lot.tagCode}`}
                    className="btn-secondary btn-sm text-xs font-bold"
                  >
                    🔍 {locale === 'te' ? 'ట్యాగ్ ధృవీకరించు' : 'Verify QR Tag'}
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

