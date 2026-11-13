import React from 'react'
import Link from 'next/link'
import { getSession } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { getTranslations } from 'next-intl/server'
import AudioButton from '@/components/ui/AudioButton'

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const session = await getSession()
  const user = session!.user

  const t = await getTranslations('dashboard')
  const tNav = await getTranslations('nav')
  const tRoles = await getTranslations('roles')
  const tCommon = await getTranslations('common')

  // Fetch summary counts for the pilot
  const [
    totalFarmers,
    totalConsumers,
    totalCropPlans,
    activeSeason,
    clusterCount,
    societyCount,
    approvedFact,
  ] = await Promise.all([
    prisma.farmer.count(),
    prisma.consumer.count(),
    prisma.farmerCropPlan.count(),
    prisma.season.findFirst({
      where: { status: { in: ['PLANNING', 'SOWING', 'GROWING', 'HARVESTING'] } },
      orderBy: { startDate: 'desc' },
    }),
    prisma.villageCluster.count(),
    prisma.apartmentSociety.count(),
    prisma.cropInfo.findFirst({
      where: { category: 'GENERAL_FACT', reviewStatus: 'APPROVED' },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  const welcomeText =
    locale === 'te'
      ? `స్వాగతం ${user.name}. ఆగ్రోబ్యాలన్స్ డాష్‌బోర్డ్‌లో మీరు నమోదు చేసుకున్న పంటలు, రైతులు మరియు డెలివరీలను సులభంగా చూడవచ్చు.`
      : `Welcome ${user.name}. AgroBalance provides transparent data connecting local farmers and apartment communities directly.`

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-green-800 to-green-700 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-block bg-green-900 bg-opacity-60 text-green-200 text-sm font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-3">
              {tRoles(user.role as any)}
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              {t('welcome', { name: user.name })}
            </h1>
            <p className="mt-2 text-green-100 text-lg max-w-2xl">
              {locale === 'te'
                ? 'ఆగ్రోబ్యాలన్స్ సమతుల్య ప్రాంతీయ వ్యవసాయ వేదిక.'
                : 'Balanced regional agricultural network. Direct from farm to gated communities.'}
            </p>
          </div>
          <div>
            <AudioButton
              textToSpeak={welcomeText}
              lang={locale as 'te' | 'en'}
              label={locale === 'te' ? 'వినండి' : 'Listen'}
            />
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="stat-card">
          <p className="stat-value">{totalFarmers}</p>
          <p className="stat-label font-semibold">{t('totalFarmers')}</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{totalConsumers}</p>
          <p className="stat-label font-semibold">{t('totalConsumers')}</p>
        </div>
        <div className="stat-card">
          <p className="stat-value">{totalCropPlans}</p>
          <p className="stat-label font-semibold">{t('totalCropPlans')}</p>
        </div>
        <div className="stat-card">
          <p className="stat-value text-2xl text-green-800 mt-2 font-bold truncate">
            {activeSeason ? activeSeason.name : 'None'}
          </p>
          <p className="stat-label font-semibold">{t('activeSeason')}</p>
        </div>
      </div>

      {/* Quick Actions Panel */}
      <div className="card space-y-4">
        <h2 className="card-title text-2xl text-gray-900 flex items-center gap-2">
          <span>⚡</span>
          <span>{t('quickActions')}</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {user.role === 'ADMIN' && (
            <>
              <Link
                href={`/${locale}/dashboard/admin/users/new`}
                className="btn-primary text-center flex items-center justify-center gap-2 py-4"
              >
                <span>➕</span>
                <span>{t('registerFarmer')}</span>
              </Link>
              <Link
                href={`/${locale}/dashboard/admin/seasons`}
                className="btn-secondary text-center flex items-center justify-center gap-2 py-4"
              >
                <span>📅</span>
                <span>{tNav('seasons')}</span>
              </Link>
              <Link
                href={`/${locale}/dashboard/pilot-report`}
                className="btn-secondary text-center flex items-center justify-center gap-2 py-4 border-green-600 text-green-800"
              >
                <span>📈</span>
                <span>{tNav('pilotReport')}</span>
              </Link>
            </>
          )}

          {user.role === 'COORDINATOR' && (
            <>
              <Link
                href={`/${locale}/dashboard/coordinator/farmers/new`}
                className="btn-primary text-center flex items-center justify-center gap-2 py-4"
              >
                <span>👨‍🌾</span>
                <span>{t('registerFarmer')}</span>
              </Link>
              <Link
                href={`/${locale}/dashboard/coordinator/crop-plans/new`}
                className="btn-secondary text-center flex items-center justify-center gap-2 py-4"
              >
                <span>📋</span>
                <span>{t('addCropPlan')}</span>
              </Link>
              <Link
                href={`/${locale}/dashboard/deliveries`}
                className="btn-secondary text-center flex items-center justify-center gap-2 py-4"
              >
                <span>🏷️</span>
                <span>{tNav('deliveries')}</span>
              </Link>
            </>
          )}

          {user.role === 'FARMER' && (
            <>
              <Link
                href={`/${locale}/dashboard/farmer/crop-plans`}
                className="btn-primary text-center flex items-center justify-center gap-2 py-4"
              >
                <span>🌱</span>
                <span>{tNav('cropPlans')}</span>
              </Link>
              <Link
                href={`/${locale}/dashboard/farmer/where-my-crop-went`}
                className="btn-secondary text-center flex items-center justify-center gap-2 py-4"
              >
                <span>🏢</span>
                <span>{tNav('whereMyCropWent')}</span>
              </Link>
              <Link
                href={`/${locale}/dashboard/farmer/families-reached`}
                className="btn-secondary text-center flex items-center justify-center gap-2 py-4"
              >
                <span>🤝</span>
                <span>{tNav('familiesReached')}</span>
              </Link>
            </>
          )}

          {user.role === 'CONSUMER' && (
            <>
              <Link
                href={`/${locale}/dashboard/consumer/needs`}
                className="btn-primary text-center flex items-center justify-center gap-2 py-4"
              >
                <span>🛒</span>
                <span>{locale === 'te' ? 'కావలసిన పంటలు ఎంచుకోండి' : 'Pick Needed Crops'}</span>
              </Link>
              <Link
                href={`/${locale}/dashboard/consumer/harvest-this-week`}
                className="btn-secondary text-center flex items-center justify-center gap-2 py-4"
              >
                <span>🧺</span>
                <span>{tNav('harvestThisWeek')}</span>
              </Link>
              <Link
                href={`/${locale}/dashboard/consumer/crop-journey`}
                className="btn-secondary text-center flex items-center justify-center gap-2 py-4"
              >
                <span>🌱</span>
                <span>{tNav('cropJourney')}</span>
              </Link>
              <Link
                href={`/${locale}/dashboard/crop-awareness`}
                className="btn-secondary text-center flex items-center justify-center gap-2 py-4"
              >
                <span>💡</span>
                <span>{locale === 'te' ? 'వ్యవసాయ వాస్తవాలు' : 'Farming Facts'}</span>
              </Link>
            </>
          )}

          {(user.role === 'INTERN' || user.role === 'REVIEWER') && (
            <>
              <Link
                href={`/${locale}/dashboard/crop-suggestions`}
                className="btn-primary text-center flex items-center justify-center gap-2 py-4"
              >
                <span>💡</span>
                <span>{tNav('cropSuggestions')}</span>
              </Link>
              <Link
                href={`/${locale}/dashboard/crop-awareness`}
                className="btn-secondary text-center flex items-center justify-center gap-2 py-4"
              >
                <span>📖</span>
                <span>{tNav('cropAwareness')}</span>
              </Link>
            </>
          )}

          {user.role === 'GOVERNMENT_PARTNER' && (
            <>
              <Link
                href={`/${locale}/dashboard/admin/schemes`}
                className="btn-primary text-center flex items-center justify-center gap-2 py-4"
              >
                <span>📜</span>
                <span>{tNav('schemes')}</span>
              </Link>
              <Link
                href={`/${locale}/dashboard/pilot-report`}
                className="btn-secondary text-center flex items-center justify-center gap-2 py-4"
              >
                <span>📈</span>
                <span>{tNav('pilotReport')}</span>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* "Did you know" Farming Facts Card */}
      <div className="card bg-linear-to-r from-amber-50 to-orange-50 border-2 border-amber-300 p-6 space-y-3 shadow-sm">
        <div className="flex items-center justify-between border-b border-amber-200 pb-2.5">
          <div className="flex items-center gap-2.5 text-amber-900 font-extrabold text-xl">
            <span className="text-2xl">💡</span>
            <span>{locale === 'te' ? 'మీకు తెలుసా? (వ్యవసాయ వాస్తవాలు)' : 'Did You Know? Farming Facts'}</span>
          </div>
          <Link
            href={`/${locale}/dashboard/crop-awareness`}
            className="text-xs font-bold text-amber-900 hover:text-amber-950 underline"
          >
            {locale === 'te' ? 'అన్నీ చూడండి →' : 'Browse All Facts →'}
          </Link>
        </div>

        {approvedFact ? (
          <div className="space-y-2">
            <p className="text-xl sm:text-2xl font-bold text-gray-900 leading-snug">
              {(locale === 'te' && approvedFact.bodyTe) ? approvedFact.bodyTe : approvedFact.body}
            </p>
            {approvedFact.sourceName && (
              <p className="text-xs text-gray-500 font-medium pt-1">
                {locale === 'te' ? 'అధికారిక మూలం:' : 'Official Source:'} {approvedFact.sourceName}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-1 text-amber-900 text-sm">
            <p className="font-semibold text-base">
              {locale === 'te'
                ? 'వ్యవసాయ వాస్తవాలు ప్రస్తుతం నిపుణుల పరిశీలనలో ఉన్నాయి.'
                : 'Farming facts are derived strictly from official sources and are currently pending reviewer verification.'}
            </p>
            <p className="text-xs text-amber-800">
              {locale === 'te'
                ? 'తెలంగాణ సామాజిక-ఆర్థిక సర్వే మరియు ఆర్థిక శాఖ నివేదికల ఆధారంగా వాస్తవాలు ఆమోదించబడిన తర్వాత ఇక్కడ కనిపిస్తాయి.'
                : 'Verified facts from official Telangana government publications will appear here once approved by agricultural reviewers.'}
            </p>
          </div>
        )}
      </div>

      {/* Pilot Information Notice */}
      <div className="card bg-amber-50 border-2 border-amber-200">
        <div className="flex items-start gap-4">
          <span className="text-3xl">ℹ️</span>
          <div>
            <h3 className="text-xl font-bold text-amber-900 mb-1">
              {locale === 'te' ? 'ఆగ్రోబ్యాలన్స్ పైలట్ సమాచారం' : 'AgroBalance Pilot Information'}
            </h3>
            <p className="text-base text-amber-900 leading-relaxed">
              {locale === 'te'
                ? 'ఇది లాభాపేక్ష లేని పైలట్ ప్రాజెక్ట్. ఇది రైతులు మరియు గేటెడ్ కమ్యూనిటీల మధ్య డేటా, సమాచారం మరియు నోటిఫికేషన్లను సమన్వయం చేస్తుంది. ప్లాట్‌ఫారమ్ చెల్లింపులు లేదా రుసుములను నిర్వహించదు. రైతులు మరియు వినియోగదారులు నేరుగా సంప్రదించుకుంటారు.'
                : 'This is a non-profit coordination and information platform. In this pilot, it provides data, crop planning, notifications, and direct connections only. It does not handle payments, prices, or subscriptions. Farmers and consumers deal with each other directly.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

