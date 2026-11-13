import prisma from './prisma'

/**
 * Checks system setting and sends optional weekly farming fact notification.
 * Note: By specification, this setting defaults to OFF ('false') and must not be enabled
 * without explicit user permission. It uses NotificationType 'CROP_INFO' on an isolated
 * channel so it cannot crowd out harvest and delivery arrival alerts.
 */
export async function sendWeeklyFarmingFactNotification(): Promise<{
  sent: boolean
  reason?: string
  recipientsCount?: number
}> {
  // Check system setting
  const setting = await prisma.systemSetting.findUnique({
    where: { key: 'weekly_farming_facts_notification' },
  })

  if (!setting || setting.value !== 'true') {
    return {
      sent: false,
      reason: 'Weekly farming fact notifications are disabled in admin settings (Default: OFF).',
    }
  }

  // Fetch one approved fact
  const approvedFact = await prisma.cropInfo.findFirst({
    where: { reviewStatus: 'APPROVED' },
    orderBy: { createdAt: 'desc' },
  })

  if (!approvedFact) {
    return {
      sent: false,
      reason: 'No approved farming facts found to notify.',
    }
  }

  // Fetch consumers
  const consumers = await prisma.consumer.findMany({
    include: { user: true },
  })

  if (consumers.length === 0) {
    return { sent: false, reason: 'No consumers registered.' }
  }

  let sentCount = 0

  for (const c of consumers) {
    await prisma.notification.create({
      data: {
        recipientId: c.userId,
        type: 'CROP_INFO', // Isolated channel separate from HARVEST_ALERT & DELIVERY_SCHEDULE
        title: approvedFact.title || 'Did you know? Farming Fact',
        titleTe: approvedFact.titleTe || 'మీకు తెలుసా? వ్యవసాయ వాస్తవం',
        message: approvedFact.body || 'New farming awareness fact published.',
        messageTe: approvedFact.bodyTe || 'కొత్త వ్యవసాయ అవగాహన వాస్తవం ప్రచురించబడింది.',
        metadata: {
          factId: approvedFact.id,
          openUrl: '/dashboard/crop-awareness',
          channel: 'did_you_know_facts',
        },
      },
    })
    sentCount++
  }

  return { sent: true, recipientsCount: sentCount }
}

