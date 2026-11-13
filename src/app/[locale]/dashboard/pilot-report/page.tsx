import React from 'react'
import prisma from '@/lib/prisma'
import PilotReportClient from './PilotReportClient'

export default async function PilotReportPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  // 1. Farmers who followed suggestions (count FarmerCropPlans where followedSuggestion = true / total with wasSuggested = true)
  const [followedCount, totalSuggestedCount] = await Promise.all([
    prisma.farmerCropPlan.count({ where: { followedSuggestion: true } }),
    prisma.farmerCropPlan.count({ where: { wasSuggested: true } }),
  ])

  // 2. Notified demand compared with actual purchases
  const [needs, receipts] = await Promise.all([
    prisma.consumerNeed.findMany({ where: { isActive: true } }),
    prisma.consumerReceipt.findMany(),
  ])

  const totalNotifiedDemandKg = needs.reduce((sum, n) => {
    return sum + (n.quantityKgPerWeek || 2) * 16
  }, 0)

  const totalActualReceivedKg = receipts.reduce((sum, r) => sum + r.quantityKg, 0)

  // 3. Active consumers
  const activeConsumersCount = await prisma.consumer.count({
    where: { user: { isActive: true } },
  })

  // 4. Scheme alerts delivered
  const schemeAlertsCount = await prisma.notification.count({
    where: { type: 'SCHEME_ALERT' },
  })

  // Fetch targets from system settings
  const [targetSuggestion, targetDemand, targetConsumers, targetSchemes] = await Promise.all([
    prisma.systemSetting.findUnique({ where: { key: 'pilot_target_suggestion_pct' } }),
    prisma.systemSetting.findUnique({ where: { key: 'pilot_target_demand_ratio_pct' } }),
    prisma.systemSetting.findUnique({ where: { key: 'pilot_target_active_consumers' } }),
    prisma.systemSetting.findUnique({ where: { key: 'pilot_target_scheme_alert_pct' } }),
  ])

  return (
    <PilotReportClient
      data={{
        followedCount,
        totalSuggestedCount,
        totalNotifiedDemandKg,
        totalActualReceivedKg,
        activeConsumersCount,
        schemeAlertsCount,
      }}
      initialTargets={{
        targetSuggestion: targetSuggestion?.value || '',
        targetDemand: targetDemand?.value || '',
        targetConsumers: targetConsumers?.value || '',
        targetSchemes: targetSchemes?.value || '',
      }}
      locale={locale}
    />
  )
}

