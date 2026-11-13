import React from 'react'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import AudioButton from '@/components/ui/AudioButton'

export default async function FarmerSchemesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const session = await getSession()
  const user = session!.user

  let farmer = await prisma.farmer.findUnique({
    where: { userId: user.id },
    include: { cluster: true, coordinator: { include: { user: true } } },
  })

  if (!farmer) {
    farmer = await prisma.farmer.findFirst({
      include: { cluster: true, coordinator: { include: { user: true } } },
    })
  }

  const matches = farmer
    ? await prisma.farmerSchemeMatch.findMany({
        where: { farmerId: farmer.id },
        include: { scheme: true },
        orderBy: { createdAt: 'desc' },
      })
    : []

  const audioText =
    locale === 'te'
      ? `మీ వ్యవసాయ వివరాల ఆధారంగా మీరు మొత్తం ${matches.length} ప్రభుత్వ పథకాలకు అర్హులుగా గుర్తించబడ్డారు. వివరాలు కింద ఇవ్వబడ్డాయి. నమోదు కోసం మీ గ్రామ సమన్వయకర్తను సంప్రదించండి.`
      : `Based on your farm profile, you appear eligible for ${matches.length} government agriculture schemes. Details are listed below. Contact your coordinator to enroll.`

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <span>🏛️</span>
            <span>
              {locale === 'te' ? 'నాకు సరిపోలిన ప్రభుత్వ పథకాలు' : 'My Matched Government Schemes'}
            </span>
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'te'
              ? `మీ భూమి (${farmer?.totalLandAcres || 0} ఎకరాలు), నేల మరియు నీటి ఆధారంగా సిస్టమ్ స్వయంచాలకంగా గుర్తించిన ప్రభుత్వ పథకాలు`
              : `Schemes you appear eligible for based on your land (${farmer?.totalLandAcres || 0} acres), soil, and water resources`}
          </p>
        </div>

        <AudioButton
          textToSpeak={audioText}
          lang={locale as 'te' | 'en'}
          label={locale === 'te' ? 'అన్నీ వినండి' : 'Listen All'}
        />
      </div>

      {farmer && (
        <div className="bg-gradient-to-r from-green-800 to-green-700 text-white rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider bg-green-900 bg-opacity-60 px-3 py-1 rounded-full text-green-200">
              {locale === 'te' ? 'రైతు ప్రొఫైల్ ఆధారిత అర్హత' : 'Eligibility Profile'}
            </span>
            <h2 className="text-xl font-bold mt-2">
              {farmer.village}, {farmer.mandal} • {farmer.totalLandAcres} {locale === 'te' ? 'ఎకరాలు' : 'acres'}
            </h2>
            <p className="text-sm text-green-100 mt-0.5">
              {locale === 'te' ? 'నేల రకం:' : 'Soil:'} <strong>{farmer.soilType || 'N/A'}</strong> |{' '}
              {locale === 'te' ? 'నీటి సౌకర్యం:' : 'Water:'} <strong>{farmer.waterAvailability || 'N/A'}</strong>
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-xs p-3.5 rounded-xl border border-white/20 text-right">
            <span className="text-2xl font-black">{matches.length}</span>
            <p className="text-xs text-green-100">
              {locale === 'te' ? 'అర్హత పథకాలు గుర్తించబడ్డాయి' : 'Schemes Matched'}
            </p>
          </div>
        </div>
      )}

      {matches.length === 0 ? (
        <div className="card text-center py-12 text-gray-500 text-lg">
          {locale === 'te'
            ? 'ప్రస్తుతం మీ ప్రొఫైల్‌కు సరిపోలిన పథకాలు ఏవీ లేవు. కొత్త ప్రభుత్వ నోటిఫికేషన్లు వచ్చినప్పుడు మీకు సమాచారం అందుతుంది.'
            : 'No scheme eligibility matches recorded yet. When new government schemes are added, you will receive an alert.'}
        </div>
      ) : (
        <div className="space-y-5">
          {matches.map((m) => {
            const meta = (m.scheme.eligibilityRules as any) || {}
            const categoryLabel =
              (locale === 'te' && meta.categoryTe) ? meta.categoryTe : (meta.category || 'Government Scheme')
            const benefitText =
              (locale === 'te' && meta.benefitSummaryTe) ? meta.benefitSummaryTe : meta.benefitSummary
            const conditionsList: string[] =
              (locale === 'te' && Array.isArray(meta.conditionsTe) && meta.conditionsTe.length > 0)
                ? meta.conditionsTe
                : (Array.isArray(meta.conditions) ? meta.conditions : [])
            const dataFieldsList: string[] =
              (locale === 'te' && Array.isArray(meta.dataFieldsTe) && meta.dataFieldsTe.length > 0)
                ? meta.dataFieldsTe
                : (Array.isArray(m.scheme.dataFields) ? m.scheme.dataFields : [])
            const howToApplyText =
              (locale === 'te' && meta.howToApplyTe) ? meta.howToApplyTe : meta.howToApply

            const audioScheme = `${m.scheme.name}. ${benefitText ? benefitText : ''}. ${m.scheme.description}`

            return (
              <div key={m.id} className="card border-2 hover:border-green-400 space-y-4 shadow-sm transition-all">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-gray-100 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="inline-block bg-green-100 text-green-900 text-xs font-bold px-2.5 py-0.5 rounded-full">
                        {categoryLabel}
                      </span>
                      {meta.department && (
                        <span className="inline-block bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-0.5 rounded-full">
                          {meta.department}
                        </span>
                      )}
                      <span className="badge badge-green text-xs font-bold">
                        {m.matchStatus === 'APPEARS_ELIGIBLE'
                          ? locale === 'te' ? '✓ మీరు అర్హులు' : '✓ You Appear Eligible'
                          : m.matchStatus}
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">{m.scheme.name}</h2>
                  </div>

                  <AudioButton
                    textToSpeak={audioScheme}
                    lang={locale as 'te' | 'en'}
                    label={locale === 'te' ? 'వివరణ వినండి' : 'Listen'}
                  />
                </div>

                {benefitText && (
                  <div className="bg-amber-50 border-l-4 border-amber-500 p-3.5 rounded-r-xl">
                    <p className="text-amber-950 font-bold text-base flex items-center gap-2">
                      <span>💰</span>
                      <span>{locale === 'te' ? 'మీకు లభించే సహాయం / ప్రయోజనం' : 'Financial Benefit & Support'}:</span>
                    </p>
                    <p className="text-amber-900 text-sm mt-0.5 font-semibold">{benefitText}</p>
                  </div>
                )}

                <p className="text-gray-700 text-base leading-relaxed">{m.scheme.description}</p>

                {/* Eligibility Criteria & Required Documents */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  {conditionsList.length > 0 && (
                    <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-200">
                      <h4 className="text-xs uppercase tracking-wider font-bold text-gray-700 mb-2 flex items-center gap-1.5">
                        <span>📋</span>
                        <span>{locale === 'te' ? 'అర్హత నిబంధనలు (మీరు సరిపోలారు)' : 'Why You Are Eligible'}</span>
                      </h4>
                      <ul className="space-y-1.5 text-sm text-gray-700">
                        {conditionsList.map((cond, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-green-600 font-bold">✓</span>
                            <span>{cond}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {dataFieldsList.length > 0 && (
                    <div className="bg-blue-50 rounded-xl p-3.5 border border-blue-200">
                      <h4 className="text-xs uppercase tracking-wider font-bold text-blue-900 mb-2 flex items-center gap-1.5">
                        <span>📑</span>
                        <span>{locale === 'te' ? 'నమోదుకు సమర్పించాల్సిన పత్రాలు' : 'Documents Needed to Enroll'}</span>
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {dataFieldsList.map((doc, idx) => (
                          <span
                            key={idx}
                            className="inline-block bg-white text-blue-900 border border-blue-300 text-xs font-semibold px-2.5 py-1 rounded-lg"
                          >
                            {doc}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Enrollment Action Box */}
                <div className="bg-green-50/70 border border-green-200 p-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
                  <div>
                    <span className="text-gray-500 text-xs">
                      {locale === 'te' ? 'హెచ్చరిక అందిన తేదీ:' : 'Alert Date:'}{' '}
                      <strong>{m.notifiedAt ? new Date(m.notifiedAt).toLocaleDateString() : 'Active'}</strong>
                    </span>
                    {howToApplyText && (
                      <p className="text-xs text-gray-700 mt-1">
                        <strong>{locale === 'te' ? 'నమోదు విధానం:' : 'Next Step:'}</strong> {howToApplyText}
                      </p>
                    )}
                  </div>

                  <div className="whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 bg-green-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs shadow-xs">
                      <span>📞</span>
                      <span>
                        {locale === 'te'
                          ? `సమన్వయకర్తను సంప్రదించండి ${farmer?.coordinator?.user?.phone ? `(${farmer.coordinator.user.phone})` : ''}`
                          : `Contact Coordinator ${farmer?.coordinator?.user?.phone ? `(${farmer.coordinator.user.phone})` : ''}`}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
