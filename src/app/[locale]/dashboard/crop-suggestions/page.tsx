import React from 'react'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import StatusBadge from '@/components/ui/StatusBadge'
import AudioButton from '@/components/ui/AudioButton'

export default async function CropSuggestionsListPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const session = await getSession()
  const user = session!.user

  const whereClause: any = {}
  if (user.role === 'FARMER') {
    // Only approved suggestions visible to farmer per specification:
    // "A reviewer must approve them before a farmer sees them."
    whereClause.reviewStatus = 'APPROVED'
    const farmerRecord = await prisma.farmer.findUnique({ where: { userId: user.id } })
    if (farmerRecord) {
      whereClause.farmerId = farmerRecord.id
    }
  }

  const suggestions = await prisma.cropSuggestion.findMany({
    where: whereClause,
    orderBy: { createdAt: 'desc' },
    include: {
      farmer: { include: { user: true, cluster: true } },
      season: true,
      intern: { include: { user: true } },
      reviewer: { include: { user: true } },
      feedback: true,
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            {locale === 'te' ? 'పంట సూచనలు & సిఫార్సులు' : 'Crop Suggestions & Shortlists'}
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'te'
              ? 'వ్యవసాయ విద్యార్థులచే ప్రతిపాదించబడి, నిపుణులచే ఆమోదించబడిన పంట సిఫార్సులు'
              : 'Proposed by ag university interns, reviewed by officers/faculty, finalized by farmers'}
          </p>
        </div>

        {(user.role === 'INTERN' || user.role === 'ADMIN' || user.role === 'COORDINATOR') && (
          <Link
            href={`/${locale}/dashboard/crop-suggestions/new`}
            className="btn-primary"
          >
            <span>💡</span> {locale === 'te' ? 'కొత్త పంట సూచన ప్రతిపాదించండి' : 'Propose Suggestion'}
          </Link>
        )}
      </div>

      {/* Process Transparency Alert */}
      <div className="card bg-blue-50 border border-blue-200 p-4">
        <p className="text-sm text-blue-900 leading-relaxed font-medium">
          {locale === 'te'
            ? 'ప్రక్రియ: 1. క్లస్టర్ సరఫరా vs డిమాండ్ తనిఖీ 2. నేల & నీటి ఆధారంగా ఇంటర్న్స్ ర్యాంక్ చేసిన ప్రత్యామ్నాయాలను ప్రతిపాదిస్తారు 3. సమీక్షకుడు ఆమోదించిన తర్వాతే రైతుకు కనిపిస్తుంది 4. రైతు ఎల్లప్పుడూ తుది నిర్ణయం తీసుకుంటారు.'
            : 'Rule: 1. Compare supply vs demand indicator 2. Interns propose ranked shortlist with reasons and benefits 3. Reviewer must approve before farmer sees them 4. Farmer always makes final decision.'}
        </p>
      </div>

      {/* Suggestions List */}
      <div className="space-y-4">
        {suggestions.length === 0 ? (
          <div className="card text-center py-12 text-gray-500 text-lg">
            {locale === 'te' ? 'పంట సూచనలు ఏవీ అందుబాటులో లేవు.' : 'No crop suggestions available at this stage.'}
          </div>
        ) : (
          suggestions.map((s) => {
            const suggestedList = Array.isArray(s.suggestedCrops)
              ? (s.suggestedCrops as any[])
              : []

            const audioSummary =
              locale === 'te'
                ? `రైతు ${s.farmer.user.name} కోసం ${suggestedList.length} పంటలు సూచించబడ్డాయి. సమీక్ష స్థితి: ${s.reviewStatus}.`
                : `Suggestion for farmer ${s.farmer.user.name}. Contains ${suggestedList.length} ranked alternatives. Status is ${s.reviewStatus}.`

            return (
              <div key={s.id} className="card space-y-4 border-2 hover:border-green-300 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">🌱</span>
                      <h2 className="text-xl font-bold text-gray-900">
                        {locale === 'te' ? 'రైతు' : 'Farmer'}: {s.farmer.user.name} ({s.farmer.cluster.name})
                      </h2>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      {locale === 'te' ? 'సీజన్' : 'Season'}: {s.season.name} • {locale === 'te' ? 'ఇంటర్న్' : 'Intern'}:{' '}
                      {s.intern.user.name} ({s.intern.university})
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <AudioButton
                      textToSpeak={audioSummary}
                      lang={locale as 'te' | 'en'}
                      label={locale === 'te' ? 'వినండి' : 'Listen'}
                    />
                    <StatusBadge status={s.reviewStatus} />
                  </div>
                </div>

                {/* Ranked Shortlist Preview */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                    {locale === 'te' ? 'ర్యాంక్ చేసిన ప్రత్యామ్నాయాలు' : 'Ranked Alternatives'}:
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {suggestedList.map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-gray-50 p-3 rounded-xl border border-gray-200 text-sm space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-green-800 text-base">
                            #{item.rank || idx + 1} {item.cropName || 'Crop'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 line-clamp-2">
                          <strong>{locale === 'te' ? 'కారణం' : 'Reason'}:</strong> {item.reason}
                        </p>
                        <p className="text-xs text-green-700 line-clamp-2">
                          <strong>{locale === 'te' ? 'ప్రయోజనం' : 'Benefit'}:</strong> {item.benefits}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-2 text-sm text-gray-500 border-t">
                  <span>
                    {locale === 'te' ? 'ఫీల్డ్ ఫీడ్‌బ్యాక్ నమోదులు' : 'Recorded ground feedback'}:{' '}
                    <strong>{s.feedback?.length || 0}</strong>
                  </span>
                  <Link
                    href={`/${locale}/dashboard/crop-suggestions/${s.id}`}
                    className="btn-secondary btn-sm mt-2 sm:mt-0"
                  >
                    {user.role === 'REVIEWER'
                      ? locale === 'te' ? 'సమీక్షించండి / ఆమోదించండి' : 'Review & Approve'
                      : locale === 'te' ? 'పూర్తి వివరాలు చూడండి' : 'View Full Details & Feedback'}
                  </Link>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

